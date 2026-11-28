/**
 * Seções da jornada: navegação, hero, soluções, portfólio, configurador e briefing — todas ligadas ao mesmo estado.
 */
import type { Store } from '../core/store.ts';
import { ASSUMPTIONS, MODES, MODE_IDS, estimateSolar, formatNumber, kWpForMonthlyConsumption, powerFromRange, rangeFromPower, snapPower, type ModeId } from '../core/solar-engine.ts';
import { CONCEPT_CASES, SERVICE_CATEGORIES, caseById, servicesForCategory, type ServiceCategory, type ConceptCase } from '../core/catalog.ts';
import type { Explorer } from './explorer.ts';
import { drawIso } from './iso25d.ts';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { dataset?: Record<string, string> } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag); const { dataset, ...rest } = props; Object.assign(n, rest);
  if (dataset) Object.assign(n.dataset, dataset); n.append(...kids); return n;
};
const scrollToId = (id: string, reduced: boolean) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

// ───────────────────────── NAV
export function initNav() {
  const nav = $('[data-nav]'); const toggle = $('.nav-toggle'); const menu = $('#mobile-nav');
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const close = () => { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') === 'true'; toggle.setAttribute('aria-expanded', String(!open)); menu.hidden = open; });
  $$('#mobile-nav a').forEach((a) => a.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus(); } });
  // seção atual
  const links = $$<HTMLAnchorElement>('.nav-links a');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) links.forEach((l) => l.classList.toggle('is-current', l.hash === `#${e.target.id}`));
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['explorar', 'solucoes', 'portfolio', 'configurar'].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

// ───────────────────────── HERO (ciclo dia → noite sobre o mesmo objeto)
export function initHero(reduced: boolean) {
  const frames = $$('.hero-frame');
  const dots = $$('.hero-phases li');
  const time = $('[data-hero-time]'), label = $('[data-hero-phase]');
  const META: Record<string, [string, string]> = { dusk: ['17:36', 'PÔR DO SOL'], night: ['19:36', 'NOITE'], day: ['12:00', 'MEIO-DIA'] };
  if (reduced || frames.length < 2) return;
  const PHASE_MS = 6500;
  document.documentElement.style.setProperty('--phase-ms', `${PHASE_MS}ms`);
  let i = 0, timer = 0, loaded = false;
  const hydrate = () => {
    if (loaded) return; loaded = true;
    for (const f of frames) if (f.hasAttribute('data-lazy')) {
      const img = f.querySelector('img')!; const src = f.querySelector('source');
      if (src?.dataset.srcset) src.srcset = src.dataset.srcset;
      if (img.dataset.src) img.src = img.dataset.src;
    }
  };
  const show = (n: number) => {
    i = n % frames.length;
    frames.forEach((f, k) => f.classList.toggle('is-on', k === i));
    dots.forEach((d, k) => { d.classList.remove('is-on'); if (k === i) { void (d as HTMLElement).offsetWidth; d.classList.add('is-on'); } });
    const [t, l] = META[frames[i].dataset.phase!]; time.textContent = t; label.textContent = l;
  };
  const tick = () => { show(i + 1); timer = window.setTimeout(tick, PHASE_MS); };
  const start = () => { hydrate(); clearTimeout(timer); timer = window.setTimeout(tick, PHASE_MS); };
  // só depois do load (não compete com o LCP) e só com o hero visível
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && document.readyState === 'complete') start(); else clearTimeout(timer); });
  addEventListener('load', () => { io.observe($('.hero')); });
  if (document.readyState === 'complete') io.observe($('.hero'));
}

// ───────────────────────── SOLUÇÕES
export function initServices(store: Store, explorer: Explorer, reduced: boolean) {
  const filters = $('[data-filters]'); const grid = $('[data-services]');
  const all = [{ id: 'all', label: 'Todas' }, ...SERVICE_CATEGORIES];
  for (const f of all) {
    const b = el('button', { type: 'button', textContent: f.label, dataset: { filter: f.id } }); b.setAttribute('aria-pressed', String(f.id === 'all'));
    b.addEventListener('click', () => render(f.id as ServiceCategory | 'all')); filters.append(b);
  }
  function render(cat: ServiceCategory | 'all') {
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    grid.replaceChildren(...servicesForCategory(cat).map((s) => {
      const label = s.has3d ? 'CENA 3D' : s.status === 'expansão' ? 'POSSIBILIDADE FUTURA' : 'DEMONSTRAÇÃO';
      const art = el('article', { className: 'service', dataset: { has3d: String(!!s.has3d), category: s.category } },
        el('div', { className: 'service-top' }, el('span', { textContent: `${s.number} / ${SERVICE_CATEGORIES.find((c) => c.id === s.category)!.label.toUpperCase()}` }), el('small', { textContent: label })),
        el('h3', { textContent: s.title }), el('p', { textContent: s.description }));
      if (s.has3d) {
        const b = el('button', { type: 'button', className: 'service-action', textContent: 'Explorar em 3D ↗' });
        b.addEventListener('click', () => { scrollToId('explorar', reduced); explorer.focus(); }); art.append(b);
      } else if (s.scene) {
        const b = el('button', { type: 'button', className: 'service-action', textContent: 'Configurar cenário ↗' });
        b.addEventListener('click', () => { store.set({ mode: s.scene as ModeId, configStep: 2, origin: `service:${s.id}` }); scrollToId('configurar', reduced); }); art.append(b);
      } else art.append(el('span', { className: 'service-note', textContent: 'Módulo conceitual previsto na arquitetura' }));
      return art;
    }));
  }
  render('all');
}

// ───────────────────────── PORTFÓLIO
function caseMedia(c: ConceptCase, big = false): HTMLElement {
  if (c.image) return el('img', { src: `./${c.image.src}`, alt: c.image.alt, loading: 'lazy', decoding: 'async', width: 1200, height: 900 });
  const cv = el('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Ilustração 2.5D conceitual: ${c.kind}`);
  requestAnimationFrame(() => drawIso(cv, { mode: c.scene, hour: big ? 16 : c.scene === 'usina' ? 10 : 17 }));
  return cv;
}
export function initPortfolio(store: Store, explorer: Explorer, reduced: boolean) {
  const wrap = $('[data-cases]'); const dlg = $<HTMLDialogElement>('[data-case-dialog]');
  let current: ConceptCase | null = null; let opener: HTMLElement | null = null;
  for (const c of CONCEPT_CASES) {
    const b = el('button', { type: 'button', className: 'case', dataset: { case: c.id } },
      el('span', { className: 'case-media' }, caseMedia(c)),
      el('span', { className: 'case-tag', textContent: `CONCEITO SET77 / ${c.index}` }),
      el('small', { textContent: c.kind }), el('strong', { textContent: c.title }),
      el('span', { className: 'case-cta', textContent: 'Abrir estudo demonstrativo ↗' }));
    b.setAttribute('aria-label', `Abrir estudo demonstrativo: ${c.kind} — ${c.title}`);
    b.addEventListener('click', () => open(c.id, b)); wrap.append(b);
  }
  // redesenha canvases 2.5D ao redimensionar
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => $$<HTMLCanvasElement>('.case-media canvas').forEach((cv) => { const id = (cv.closest('[data-case]') as HTMLElement).dataset.case!; const c = caseById(id)!; drawIso(cv, { mode: c.scene, hour: c.scene === 'usina' ? 10 : 17 }); }), 200); }, { passive: true });
  function open(id: string, from: HTMLElement) {
    const c = caseById(id); if (!c) return; current = c; opener = from;
    $('[data-case-media]').replaceChildren(caseMedia(c, true));
    $('[data-case-kind]').textContent = c.kind; $('[data-case-title]').textContent = c.title; $('[data-case-summary]').textContent = c.summary;
    $('[data-case-topology]').replaceChildren(...c.topology.map((t) => el('li', { textContent: t })));
    $('[data-case-audience]').textContent = c.audience;
    $('[data-case-explore]').innerHTML = c.scene === 'industrial' ? 'Explorar em 3D <span aria-hidden="true">↗</span>' : 'Configurar cenário <span aria-hidden="true">↗</span>';
    ($('[data-case-configure]') as HTMLElement).hidden = c.scene !== 'industrial';
    dlg.showModal();
  }
  const close = () => { dlg.close(); };
  dlg.addEventListener('close', () => opener?.focus());
  $('[data-case-close]').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  $('[data-case-explore]').addEventListener('click', () => {
    if (!current) return; const c = current; opener = null; close();
    if (c.scene === 'industrial') { scrollToId('explorar', reduced); explorer.focus(); }
    else { store.set({ mode: c.scene, configStep: 2, origin: `case:${c.id}` }); scrollToId('configurar', reduced); }
  });
  $('[data-case-configure]').addEventListener('click', () => { if (!current) return; const c = current; opener = null; close(); store.set({ mode: c.scene, configStep: 2, origin: `case:${c.id}` }); scrollToId('configurar', reduced); });
}

// ───────────────────────── CONFIGURADOR
export function initConfigurator(store: Store, explorer: Explorer, reduced: boolean) {
  const cards = $('[data-mode-cards]');
  for (const id of MODE_IDS) {
    const m = MODES[id];
    const input = el('input', { type: 'radio', name: 'cfg-mode', value: id });
    const lab = el('label', { className: 'mode-card' }, input, el('small', { textContent: `${m.number} / ${formatNumber(m.min)}–${formatNumber(m.max)} kWp` }), el('strong', { textContent: m.short === 'Indústria' ? 'Comercial & industrial' : m.short === 'Usina' ? 'Usina em solo' : m.short === 'Carport' ? 'Carport & recarga' : 'Residencial' }), el('span', { textContent: m.description }));
    if (id === 'industrial') lab.append(el('i', { className: 'badge3d', textContent: 'CENA 3D' }));
    input.addEventListener('change', () => store.set({ mode: id, monthlyKWh: null, origin: store.get().origin === 'direct' ? 'configurator' : store.get().origin }));
    cards.append(lab);
  }
  const panes = $$<HTMLFieldSetElement>('[data-pane]');
  const stepBtns = $$<HTMLButtonElement>('[data-goto-step]');
  const power = $<HTMLInputElement>('[data-cfg-power]');
  const kwh = $<HTMLInputElement>('[data-cfg-kwh]');
  const kwhHelp = $('[data-cfg-kwh-help]');
  const canvas = $<HTMLCanvasElement>('[data-config-canvas]');
  stepBtns.forEach((b) => b.addEventListener('click', () => store.set({ configStep: Number(b.dataset.gotoStep) as 1 | 2 | 3 })));
  $$('[data-next]').forEach((b) => b.addEventListener('click', () => store.set({ configStep: Math.min(3, store.get().configStep + 1) as 1 | 2 | 3 })));
  $$('[data-prev]').forEach((b) => b.addEventListener('click', () => store.set({ configStep: Math.max(1, store.get().configStep - 1) as 1 | 2 | 3 })));
  $$<HTMLInputElement>('input[name="dimby"]').forEach((r) => r.addEventListener('change', () => store.set({ dimensionBy: r.value as 'power' | 'consumption' })));
  power.addEventListener('input', () => store.set({ capacityKWp: powerFromRange(store.get().mode, Number(power.value)), dimensionBy: 'power', monthlyKWh: null }));
  kwh.addEventListener('input', () => {
    const v = Number(kwh.value);
    if (!kwh.value || !Number.isFinite(v) || v <= 0) { kwhHelp.dataset.warn = 'false'; kwhHelp.textContent = 'Informe o consumo de uma conta típica. A potência resultante é limitada à faixa do cenário escolhido.'; store.set({ monthlyKWh: null }); return; }
    try {
      const raw = kWpForMonthlyConsumption(v); const m = MODES[store.get().mode]; const snapped = snapPower(store.get().mode, raw);
      const clamped = raw < m.min || raw > m.max;
      kwhHelp.dataset.warn = String(clamped);
      kwhHelp.textContent = clamped
        ? `A regra didática indicaria ~${formatNumber(raw, 1)} kWp, fora da faixa deste cenário (${formatNumber(m.min)}–${formatNumber(m.max)} kWp). Usando ${formatNumber(snapped, 1)} kWp. Considere outro tipo de instalação.`
        : `Pela regra didática, ~${formatNumber(raw, 1)} kWp gerariam em média o equivalente a ${formatNumber(v)} kWh/mês (arredondado para ${formatNumber(snapped, 1)} kWp).`;
      store.set({ monthlyKWh: v, capacityKWp: snapped, dimensionBy: 'consumption' });
    } catch { kwhHelp.dataset.warn = 'true'; kwhHelp.textContent = 'Valor fora do intervalo aceito.'; }
  });
  $('[data-see-3d]').addEventListener('click', () => { scrollToId('explorar', reduced); explorer.focus(); });
  $('[data-to-briefing]').addEventListener('click', () => store.set({ origin: store.get().origin }));

  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => paint(store.get().mode), 150); }, { passive: true });
  function paint(mode: ModeId) {
    const s = store.get(); const est = estimateSolar(s.capacityKWp); const m = MODES[mode];
    drawIso(canvas, { mode, hour: 15.5, fillRatio: 0.25 + 0.75 * (rangeFromPower(mode, s.capacityKWp) / 100) });
    $('[data-preview-mode]').textContent = `${m.number} / ${m.label}`;
    void est;
  }
  function render(changed?: ReadonlyArray<string>) {
    const s = store.get(); const m = MODES[s.mode]; const est = estimateSolar(s.capacityKWp);
    $$<HTMLInputElement>('input[name="cfg-mode"]').forEach((i) => (i.checked = i.value === s.mode));
    $$<HTMLInputElement>('input[name="dimby"]').forEach((i) => (i.checked = i.value === s.dimensionBy));
    $('[data-dim="power"]').hidden = s.dimensionBy !== 'power';
    $('[data-dim="consumption"]').hidden = s.dimensionBy !== 'consumption';
    if (!changed || changed.includes('mode') || changed.includes('capacityKWp')) {
      power.value = String(rangeFromPower(s.mode, s.capacityKWp)); power.style.setProperty('--fill', `${power.value}%`);
      power.setAttribute('aria-valuetext', `${formatNumber(s.capacityKWp, 1)} kWp`);
      $('[data-cfg-power-out]').textContent = `${formatNumber(s.capacityKWp, s.capacityKWp < 50 ? 1 : 0)} kWp`;
      $('[data-cfg-min]').textContent = `${formatNumber(m.min)} kWp`; $('[data-cfg-max]').textContent = `${formatNumber(m.max)} kWp`;
    }
    if (changed?.includes('mode') && s.monthlyKWh == null) kwh.value = '';
    panes.forEach((p) => (p.hidden = Number(p.dataset.pane) !== s.configStep));
    stepBtns.forEach((b) => { const n = Number(b.dataset.gotoStep); if (n === s.configStep) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('is-done', n < s.configStep); });
    const row = (k: string, v: string, wide = false) => { const d = el('div', wide ? { className: 'wide' } : {}); d.append(el('dt', { textContent: k })); const dd = el('dd'); dd.innerHTML = v; d.append(dd); return d; };
    $('[data-summary]').replaceChildren(
      row('CENÁRIO', `${m.label}`, true),
      row('POTÊNCIA ILUSTRATIVA', `${formatNumber(s.capacityKWp, s.capacityKWp < 50 ? 1 : 0)} <small>kWp CC</small>`),
      row('GERAÇÃO ANUAL (REGRA DIDÁTICA)', `${formatNumber(est.yearlyKWh)} <small>kWh/ano</small>`),
      row('MÉDIA MENSAL EQUIVALENTE', `${formatNumber(est.monthlyKWhAverage)} <small>kWh/mês</small>`),
      row('MÓDULOS HIPOTÉTICOS', `${formatNumber(est.panelCount)} <small>× ${ASSUMPTIONS.moduleWatts} Wp</small>`),
      row('ÁREA DE MÓDULOS', `${formatNumber(est.moduleAreaM2)} <small>m² · sem afastamentos</small>`),
      row('BASE', s.dimensionBy === 'consumption' && s.monthlyKWh ? `${formatNumber(s.monthlyKWh)} <small>kWh/mês informados</small>` : 'Potência <small>escolhida</small>'),
    );
    $('[data-assumptions]').innerHTML = `<ul><li>E<sub>ano</sub> = kWp × ${formatNumber(ASSUMPTIONS.peakSunHours, 1)} h de sol pleno/dia × 365 × PR ${formatNumber(ASSUMPTIONS.performanceRatio * 100)}% — regra didática arbitrária, sem dado climático do local.</li><li>Módulos de ${ASSUMPTIONS.moduleWatts} Wp e 2,278 × 1,134 m (premissa visual). Área não inclui corredores, recuos nem sombreamento.</li><li>Não considera tarifa, impostos, custo de disponibilidade, simultaneidade, regras de compensação (Lei 14.300/2022) ou degradação.</li><li>Não é proposta, projeto, orçamento nem previsão garantida. Exige levantamento e responsável técnico habilitado.</li></ul>`;
    ($('[data-see-3d]') as HTMLElement).hidden = s.mode !== 'industrial';
    paint(s.mode);
  }
  store.subscribe((_, changed) => { if (changed.some((k) => ['mode', 'capacityKWp', 'dimensionBy', 'monthlyKWh', 'configStep'].includes(k))) render(changed); });
  render();
}

// ───────────────────────── BRIEFING (exportação local, sem transmissão)
export function initBriefing(store: Store, explorer: Explorer) {
  const box = $('[data-briefing-scenario]'); const form = $<HTMLFormElement>('[data-briefing-form]'); const fb = $('[data-form-feedback]');
  const summaryText = () => {
    const s = store.get(); const m = MODES[s.mode]; const est = estimateSolar(s.capacityKWp);
    return `Cenário: ${m.label} · ${formatNumber(s.capacityKWp, 1)} kWp ilustrativos · ~${formatNumber(est.yearlyKWh)} kWh/ano pela regra didática · ${formatNumber(est.panelCount)} módulos hipotéticos${s.monthlyKWh ? ` · base: ${formatNumber(s.monthlyKWh)} kWh/mês` : ''}. Valores demonstrativos, não constituem proposta.`;
  };
  const paint = () => {
    const s = store.get(); const insp = explorer.inspected();
    box.innerHTML = '';
    box.append(el('strong', { textContent: `${MODES[s.mode].label} · ${formatNumber(s.capacityKWp, s.capacityKWp < 50 ? 1 : 0)} kWp ilustrativos` }), summaryText().replace(/^Cenário: [^·]+· [^·]+· /, ''));
    if (insp.length) box.append(el('br'), `Componentes inspecionados na cena: ${insp.length}.`);
  };
  store.subscribe(paint); paint();
  document.getElementById('briefing') && new IntersectionObserver(([e]) => { if (e.isIntersecting) paint(); }).observe(document.getElementById('briefing')!);
  const email = $<HTMLInputElement>('#b-email');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (email.value && !email.checkValidity()) { fb.textContent = 'Verifique o e-mail informado (ou deixe em branco).'; email.focus(); return; }
    const s = store.get(); const fd = new FormData(form); const str = (k: string) => String(fd.get(k) ?? '').trim().slice(0, 800);
    const payload = {
      schema: 'set77.solar-briefing.v2', createdAt: new Date().toISOString(), origin: 'SET77 SOLAR ENGINE (demo local)', noServerTransmission: true,
      contact: { name: str('name'), company: str('company'), email: str('email'), city: str('city') }, message: str('message'),
      scenario: { mode: s.mode, label: MODES[s.mode].label, dimensionBy: s.dimensionBy, monthlyKWh: s.monthlyKWh, illustrativeCapacityKWp: s.capacityKWp, illustrativeEstimate: estimateSolar(s.capacityKWp) },
      engagement: { inspectedComponents: explorer.inspected(), entry: s.origin },
      notes: 'Não constitui orçamento, proposta comercial, previsão garantida ou projeto técnico. Dados ilustrativos.',
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = el('a', { href: url, download: 'set77-solar-briefing.json' }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    fb.textContent = 'Briefing gerado no seu dispositivo (set77-solar-briefing.json). Nada foi enviado.';
  });
  $('[data-copy-summary]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(summaryText()); fb.textContent = 'Resumo copiado para a área de transferência.'; }
    catch { fb.textContent = summaryText(); }
  });
}
