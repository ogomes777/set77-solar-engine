/**
 * Explorador 3D: carrega o chunk WebGL sob demanda, projeta hotspots como botões HTML,
 * sincroniza luz/fluxo/potência com o estado da jornada e cai para 2.5D quando necessário.
 */
import type { Store } from '../core/store.ts';
import { ENERGY_FLOW, FLOW_ORDER, MODES, estimateSolar, formatNumber, powerFromRange, rangeFromPower, type FlowStepId } from '../core/solar-engine.ts';
import { computeRooftopLayout, modulesShownFor } from '../core/industrial-layout.ts';
import { HOTSPOTS, hotspotById } from '../scene/hotspots.ts';
import { TIME_PRESETS, formatHour } from '../core/time.ts';
import { drawIso } from './iso25d.ts';
import type { Stage, ProjectedHotspot } from '../scene/stage.ts';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];

export function webglAvailable(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
export function detectQuality(): 'high' | 'low' {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4;
  return coarse || weak || innerWidth < 900 ? 'low' : 'high';
}

export function initExplorer(store: Store, opts: { reducedMotion: boolean }) {
  const params = new URLSearchParams(location.search);
  const root = $('[data-stage]');
  const viewport = $('[data-viewport]');
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const lite = $<HTMLCanvasElement>('[data-lite-canvas]');
  const hsLayer = $('[data-hotspots]');
  const status = $('[data-stage-status]');
  const loaderText = $('[data-loader-text]');
  const inspector = $('[data-inspector]');
  const hourInput = $<HTMLInputElement>('[data-hour]');
  const hourOut = $('[data-hour-out]');
  const capInput = $<HTMLInputElement>('[data-cap]');
  const layout = computeRooftopLayout();
  let stage: Stage | null = null;
  let loading: Promise<void> | null = null;
  let mode: 'idle' | 'loading' | 'ready' | 'lite' | 'error' = 'idle';
  let introDone = false, inView = false, flowOn = false;
  let industrialKWp = store.get().mode === 'industrial' ? store.get().capacityKWp : MODES.industrial.default;
  const inspected = new Set<string>();

  const setState = (s: typeof mode, text?: string) => { mode = s; root.dataset.state = s; if (text) status.textContent = text; };

  // ── hotspots HTML (sempre presentes; posicionados pela projeção 3D)
  const hsButtons = new Map<string, HTMLButtonElement>();
  for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hotspot'; b.dataset.hidden = 'true'; b.tabIndex = -1;
    b.setAttribute('aria-label', `Inspecionar: ${h.name}`);
    b.innerHTML = `<span>${h.index}</span><b>${h.name}</b>`;
    b.addEventListener('click', () => select(h.id));
    hsLayer.append(b); hsButtons.set(h.id, b);
  }
  function onProject(list: ProjectedHotspot[]) {
    for (const p of list) {
      const b = hsButtons.get(p.id)!;
      b.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      b.dataset.hidden = String(!p.visible || mode !== 'ready');
    }
  }

  // ── chips de componentes (alternativa acessível e mobile aos hotspots)
  const comp = $('[data-components]');
  for (const h of HOTSPOTS) {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'chip'; c.dataset.hs = h.id; c.setAttribute('aria-pressed', 'false');
    c.innerHTML = `<span>${h.index}</span>${h.name}`;
    c.addEventListener('click', () => (store.get().hotspot === h.id ? select(null) : select(h.id)));
    comp.append(c);
  }

  function select(id: string | null) {
    store.set({ hotspot: id });
    const h = id ? hotspotById(id) : null;
    $$('[data-hs]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.hs === id)));
    hsButtons.forEach((b, k) => b.classList.toggle('is-active', k === id));
    if (!h) { inspector.hidden = true; stage?.focusHotspot(null); return; }
    inspected.add(h.id);
    $('[data-insp-index]').textContent = `${h.index} / ${String(HOTSPOTS.length).padStart(2, '0')}`;
    $('[data-insp-tag]').textContent = h.tag;
    $('[data-insp-name]').textContent = h.name;
    $('[data-insp-body]').textContent = h.body;
    $('[data-insp-safety]').textContent = h.safety ?? '';
    inspector.hidden = false;
    if (stage) stage.focusHotspot(h.id); else void ensureLoaded();
  }
  $('[data-insp-close]').addEventListener('click', () => { select(null); viewport.focus(); });
  const step = (d: number) => { const i = HOTSPOTS.findIndex((h) => h.id === store.get().hotspot); select(HOTSPOTS[(i + d + HOTSPOTS.length) % HOTSPOTS.length].id); };
  $('[data-insp-prev]').addEventListener('click', () => step(-1));
  $('[data-insp-next]').addEventListener('click', () => step(1));

  // ── luz
  const presets = $('[data-time-presets]');
  for (const p of TIME_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.preset = String(p.hour); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `${p.label}<small>${formatHour(p.hour)}</small>`;
    b.addEventListener('click', () => setHour(p.hour, true));
    presets.append(b);
  }
  function paintHour(h: number) {
    hourOut.textContent = formatHour(h);
    hourInput.value = String(h);
    hourInput.setAttribute('aria-valuetext', formatHour(h));
    hourInput.style.setProperty('--fill', `${((h - 5.5) / 15) * 100}%`);
    $$('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.preset) - h) < 0.01)));
  }
  function setHour(h: number, animate: boolean) {
    store.set({ hour: h }); paintHour(h);
    if (stage) stage.setHour(h, animate);
    if (mode === 'lite') drawLite();
  }
  hourInput.addEventListener('input', () => setHour(Number(hourInput.value), false));

  // ── câmera / camadas
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => { void ensureLoaded().then(() => stage?.view(b.dataset.view as 'overview')); }));
  const flowToggle = $('[data-flow-toggle]');
  function setFlow(on: boolean) { flowOn = on; flowToggle.setAttribute('aria-pressed', String(on)); stage?.setFlow(on); if (!on) { stage?.setFlowStep(null); } }
  flowToggle.addEventListener('click', () => setFlow(!flowOn));

  // ── fluxo de energia (etapas)
  const steps = $('[data-flow-steps]');
  const camFor: Record<FlowStepId, string | null> = { sol: null, modulo: 'modulos', cc: 'cabeamento', inversor: 'inversores', consumo: 'quadro' };
  FLOW_ORDER.forEach((id, i) => {
    const li = document.createElement('li');
    const kind = id === 'consumo' ? 'ac' : id === 'sol' ? 'sun' : id === 'inversor' ? 'ac' : 'dc';
    li.innerHTML = `<button type="button" data-step="${id}" data-kind="${kind}" aria-pressed="false"><small>${String(i + 1).padStart(2, '0')}</small><strong>${ENERGY_FLOW[id].title}</strong><i aria-hidden="true"></i></button>`;
    li.querySelector('button')!.addEventListener('click', () => selectFlow(id));
    steps.append(li);
  });
  function paintFlow(id: FlowStepId) {
    const d = ENERGY_FLOW[id];
    $('[data-flow-tag]').textContent = d.tag; $('[data-flow-title]').textContent = d.title; $('[data-flow-desc]').textContent = d.description;
    $$('[data-step]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.step === id)));
  }
  function selectFlow(id: FlowStepId) {
    store.set({ flowStep: id }); paintFlow(id);
    void ensureLoaded().then(() => {
      if (!stage) return;
      setFlow(true);
      const cam = camFor[id];
      if (cam) stage.focusHotspot(cam); else stage.view('roof');
      stage.setFlowStep(id);
      if (id === 'sol' && store.get().hour > 18.5) setHour(12, true);
    });
  }
  paintFlow('sol');

  // ── potência ilustrativa ligada à cena
  function paintCapacity() {
    const est = estimateSolar(industrialKWp);
    const s = modulesShownFor(est.panelCount, layout);
    $('[data-cap-value]').textContent = `${formatNumber(industrialKWp, 0)} kWp`;
    $('[data-cap-modules]').textContent = `${s.shown} de ${layout.modules.length} módulos na cena`;
    const note = $('[data-cap-note]');
    note.dataset.exceeds = String(s.exceeds);
    note.textContent = s.exceeds
      ? `exigiria ~${formatNumber(est.panelCount)} módulos — acima do que esta cobertura comporta (~${formatNumber(layout.modules.length * 0.58, 0)} kWp)`
      : `${formatNumber(s.occupancy * 100)}% da cobertura · água norte primeiro`;
    capInput.value = String(rangeFromPower('industrial', industrialKWp));
    capInput.style.setProperty('--fill', `${capInput.value}%`);
    capInput.setAttribute('aria-valuetext', `${formatNumber(industrialKWp)} kWp, ${s.shown} módulos`);
    stage?.setModulesShown(s.shown);
    if (mode === 'lite') drawLite();
  }
  capInput.addEventListener('input', () => {
    industrialKWp = powerFromRange('industrial', Number(capInput.value));
    store.set({ mode: 'industrial', capacityKWp: industrialKWp });
    paintCapacity();
  });
  store.subscribe((s, changed) => {
    if (s.mode === 'industrial' && (changed.includes('capacityKWp') || changed.includes('mode')) && s.capacityKWp !== industrialKWp) { industrialKWp = s.capacityKWp; paintCapacity(); }
  });

  // ── teclado na viewport
  viewport.addEventListener('keydown', (e) => {
    if (!stage) { if (e.key === 'Enter') void ensureLoaded(); return; }
    const k = e.key; const a = 0.12;
    if (k === 'ArrowLeft') stage.orbitBy(a, 0); else if (k === 'ArrowRight') stage.orbitBy(-a, 0);
    else if (k === 'ArrowUp') stage.orbitBy(0, a * 0.6); else if (k === 'ArrowDown') stage.orbitBy(0, -a * 0.6);
    else if (k === '+' || k === '=') stage.zoomBy(0.85); else if (k === '-' || k === '_') stage.zoomBy(1.18);
    else if (k === 'r' || k === 'R') { select(null); stage.view('overview'); }
    else if (k === 'Escape') select(null);
    else return;
    e.preventDefault();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !inspector.hidden && !document.querySelector('dialog[open]')) select(null); });

  // ── modo leve 2.5D
  const liteToggle = $('[data-lite-toggle]');
  function drawLite() {
    const s = modulesShownFor(estimateSolar(industrialKWp).panelCount, layout);
    drawIso(lite, { mode: 'industrial', hour: store.get().hour, fillRatio: s.occupancy });
  }
  function enterLite(reason: string) {
    stage?.setActive(false);
    lite.hidden = false; setState('lite', reason);
    liteToggle.setAttribute('aria-pressed', 'true');
    hsButtons.forEach((b) => (b.dataset.hidden = 'true'));
    drawLite();
  }
  function exitLite() {
    if (!webglAvailable()) return;
    lite.hidden = true; liteToggle.setAttribute('aria-pressed', 'false');
    if (stage) { setState('ready', statusReady()); stage.setActive(inView); } else { setState('idle'); void ensureLoaded(); }
  }
  liteToggle.addEventListener('click', () => (mode === 'lite' ? exitLite() : enterLite('MODO LEVE 2.5D · SEM WEBGL')));
  addEventListener('resize', () => { if (mode === 'lite') drawLite(); }, { passive: true });

  const statusReady = () => `CENA 3D · ${stage?.stats().quality === 'low' ? 'QUALIDADE ECONÔMICA' : 'ALTA QUALIDADE'} · ARRASTE PARA GIRAR`;

  // ── carregamento sob demanda
  function ensureLoaded(): Promise<void> {
    if (stage || mode === 'lite') return Promise.resolve();
    if (loading) return loading;
    if (!webglAvailable() || params.has('nowebgl')) { enterLite('SEM WEBGL · VISUALIZAÇÃO 2.5D'); return Promise.resolve(); }
    setState('loading'); loaderText.textContent = 'Carregando motor 3D…';
    loading = import('../scene/stage.ts').then(({ createStage }) => {
      loaderText.textContent = 'Montando a cena…';
      return new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          try {
            stage = createStage({
              canvas, quality: (params.get('q') as 'high' | 'low') || detectQuality(), reducedMotion: opts.reducedMotion, hour: store.get().hour,
              onProject, onPick: (id) => select(id),
              onContextLost: () => enterLite('CONTEXTO WEBGL PERDIDO · MODO 2.5D'),
              onFirstFrame: () => {
                setState('ready', statusReady());
                (window as unknown as { __set77: unknown }).__set77 = { stats: () => stage?.stats(), inspected: () => [...inspected] };
                if (inView) runIntro();
                resolve();
              },
            });
            paintCapacity();
            stage.setActive(true);
          } catch (err) {
            console.warn('[SET77] WebGL indisponível, usando 2.5D:', err);
            enterLite('FALHA NO WEBGL · VISUALIZAÇÃO 2.5D'); resolve();
          }
        });
      });
    }).catch((err) => { console.warn('[SET77] Falha ao carregar o chunk 3D:', err); enterLite('FALHA AO CARREGAR · VISUALIZAÇÃO 2.5D'); });
    return loading;
  }
  function runIntro() { if (introDone || !stage) return; introDone = true; stage.intro(); }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === root) {
        inView = e.isIntersecting;
        if (stage && mode === 'ready') stage.setActive(inView);
        if (inView && stage) runIntro();
      } else if (e.isIntersecting) void ensureLoaded();
    }
  }, { rootMargin: '0px' });
  io.observe(root);
  // Pré-carga só depois do load + ocioso (nunca compete com o LCP/INP do hero), e só quando o explorador se aproxima.
  const pre = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { void ensureLoaded(); pre.disconnect(); } }, { rootMargin: '250px 0px' });
  const armPreload = () => { const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback; if (ric) ric(() => pre.observe(root), { timeout: 2500 }); else setTimeout(() => pre.observe(root), 1200); };
  if (document.readyState === 'complete') armPreload(); else addEventListener('load', armPreload, { once: true });
  document.addEventListener('visibilitychange', () => { if (stage && mode === 'ready') stage.setActive(!document.hidden && inView); });
  $$('[data-load-scene]').forEach((a) => a.addEventListener('click', () => void ensureLoaded()));

  // estado inicial
  paintHour(store.get().hour); paintCapacity();
  if (params.has('lite')) enterLite('MODO LEVE 2.5D');

  return {
    ensureLoaded,
    focus(id?: string) { void ensureLoaded().then(() => { if (id) select(id); else stage?.view('overview'); }); },
    inspected: () => [...inspected],
  };
}
export type Explorer = ReturnType<typeof initExplorer>;
