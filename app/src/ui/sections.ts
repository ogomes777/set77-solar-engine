/**
 * Capítulos de conteúdo do filme: navegação, aplicações (índice editorial), portfólio, configurador e briefing.
 * Todos ligados ao mesmo estado (store) e ao mesmo mundo (o filme dirige a câmera pelo scroll).
 */
import type { Store } from '../core/store.ts';
import { ASSUMPTIONS, MODES, MODE_IDS, estimateSolar, formatNumber, kWpForMonthlyConsumption, powerFromRange, rangeFromPower, snapPower, type ModeId } from '../core/solar-engine.ts';
import { CONCEPT_CASES, SERVICE_CATEGORIES, caseById, servicesForCategory, type ServiceCategory, type ConceptCase } from '../core/catalog.ts';
import { computeRooftopLayout, modulesShownFor } from '../core/industrial-layout.ts';
import type { Film } from './film.ts';
import { drawIso } from './iso25d.ts';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { dataset?: Record<string, string> } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag); const { dataset, ...rest } = props; Object.assign(n, rest);
  if (dataset) Object.assign(n.dataset, dataset); n.append(...kids); return n;
};
const scrollToId = (id: string, reduced: boolean) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
const layout = computeRooftopLayout();

// ───────────────────────── NAV + capítulos
export function initNav() {
  const toggle = $('.nav-toggle'); const menu = $('#chapters');
  const close = () => { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') === 'true'; toggle.setAttribute('aria-expanded', String(!open)); menu.hidden = open; if (!open) (menu.querySelector('a') as HTMLElement | null)?.focus(); });
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { close(); toggle.focus(); } });
}

// ───────────────────────── APLICAÇÕES — índice editorial, sem grade de cards
export function initServices(store: Store, film: Film, reduced: boolean) {
  const filters = $('[data-filters]'); const list = $('[data-services]');
  for (const f of [{ id: 'all', label: 'Todas' }, ...SERVICE_CATEGORIES]) {
    const b = el('button', { type: 'button', textContent: f.label, dataset: { filter: f.id } }); b.setAttribute('aria-pressed', String(f.id === 'all'));
    b.addEventListener('click', () => render(f.id as ServiceCategory | 'all')); filters.append(b);
  }
  function render(cat: ServiceCategory | 'all') {
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    list.replaceChildren(...servicesForCategory(cat).map((s) => {
      const status = s.has3d ? 'cena 3D' : s.status === 'expansão' ? 'possibilidade futura' : 'módulo demonstrativo';
      const end = el('div', { className: 'end' }, el('span', { className: 'status', textContent: status }));
      if (s.has3d) { const b = el('button', { type: 'button', className: 'service-action', textContent: 'Explorar em 3D' }); b.addEventListener('click', () => film.focus()); end.append(b); }
      else if (s.scene) { const b = el('button', { type: 'button', className: 'service-action', textContent: 'Configurar' }); b.addEventListener('click', () => { store.set({ mode: s.scene as ModeId, configStep: 2, origin: `service:${s.id}` }); scrollToId('configurar', reduced); }); end.append(b); }
      return el('li', { className: 'service', dataset: { has3d: String(!!s.has3d), category: s.category } }, el('span', { className: 'n', textContent: s.number }), el('h3', { textContent: s.title }), el('p', { textContent: s.description }), end);
    }));
  }
  render('all');
}

// ───────────────────────── PORTFÓLIO — linhas monumentais, imagem própria
function caseMedia(c: ConceptCase): HTMLElement {
  if (c.image) return el('img', { src: `./${c.image.src}`, alt: c.image.alt, loading: 'lazy', decoding: 'async', width: 1200, height: 900 });
  const cv = el('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Ilustração 2.5D conceitual: ${c.kind}`);
  const draw = () => drawIso(cv, { mode: c.scene, hour: c.scene === 'usina' ? 10 : 17 });
  new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { draw(); io.disconnect(); } }).observe(cv);
  return cv;
}
export function initPortfolio(store: Store, film: Film, reduced: boolean) {
  const wrap = $('[data-cases]'); const dlg = $<HTMLDialogElement>('[data-case-dialog]');
  let current: ConceptCase | null = null; let opener: HTMLElement | null = null;
  for (const c of CONCEPT_CASES) {
    const b = el('button', { type: 'button', className: 'case', dataset: { case: c.id } },
      el('span', { className: 'n', textContent: c.index }),
      el('span', {}, el('small', { textContent: c.kind }), el('strong', { textContent: c.title }), el('span', { className: 'cta', textContent: 'Abrir estudo demonstrativo' })),
      el('span', { className: 'case-media' }, caseMedia(c)));
    b.setAttribute('aria-label', `Abrir estudo demonstrativo: ${c.kind} — ${c.title}`);
    b.addEventListener('click', () => open(c.id, b));
    wrap.append(el('li', {}, b));
  }
  function open(id: string, from: HTMLElement) {
    const c = caseById(id); if (!c) return; current = c; opener = from;
    const media = caseMedia(c); $('[data-case-media]').replaceChildren(media);
    if (media instanceof HTMLCanvasElement) requestAnimationFrame(() => drawIso(media, { mode: c.scene, hour: 16 }));
    $('[data-case-kind]').textContent = c.kind; $('[data-case-title]').textContent = c.title; $('[data-case-summary]').textContent = c.summary;
    $('[data-case-topology]').replaceChildren(...c.topology.map((t) => el('li', { textContent: t })));
    $('[data-case-audience]').textContent = c.audience;
    $('[data-case-explore]').textContent = c.scene === 'industrial' ? 'Explorar em 3D' : 'Configurar cenário';
    ($('[data-case-configure]') as HTMLElement).hidden = c.scene !== 'industrial';
    dlg.showModal();
  }
  dlg.addEventListener('close', () => opener?.focus());
  $('[data-case-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('[data-case-explore]').addEventListener('click', () => {
    if (!current) return; const c = current; opener = null; dlg.close();
    if (c.scene === 'industrial') film.focus();
    else { store.set({ mode: c.scene, configStep: 2, origin: `case:${c.id}` }); scrollToId('configurar', reduced); }
  });
  $('[data-case-configure]').addEventListener('click', () => { if (!current) return; const c = current; opener = null; dlg.close(); store.set({ mode: c.scene, configStep: 2, origin: `case:${c.id}` }); scrollToId('configurar', reduced); });
}

// ───────────────────────── CONFIGURADOR — o mundo ao fundo reflete o cenário industrial
export function initConfigurator(store: Store, film: Film) {
  const cards = $('[data-mode-cards]');
  const names: Record<ModeId, string> = { residencial: 'Residencial', industrial: 'Comercial & industrial', usina: 'Usina em solo', carport: 'Carport & recarga' };
  for (const id of MODE_IDS) {
    const m = MODES[id];
    const input = el('input', { type: 'radio', name: 'cfg-mode', value: id });
    const lab = el('label', { className: 'mode-card' }, input, el('small', { textContent: `${formatNumber(m.min)}–${formatNumber(m.max)} kWp` }), el('strong', { textContent: names[id] }), el('span', { textContent: m.description }));
    if (id === 'industrial') lab.append(el('i', { className: 'badge3d', textContent: 'NA CENA' }));
    input.addEventListener('change', () => store.set({ mode: id, monthlyKWh: null, origin: store.get().origin === 'direct' ? 'configurator' : store.get().origin }));
    cards.append(lab);
  }
  const panes = $$<HTMLFieldSetElement>('[data-pane]');
  const stepBtns = $$<HTMLButtonElement>('[data-goto-step]');
  const power = $<HTMLInputElement>('[data-cfg-power]');
  const kwh = $<HTMLInputElement>('[data-cfg-kwh]');
  const kwhHelp = $('[data-cfg-kwh-help]');
  const preview = $('[data-config-preview]'); const canvas = $<HTMLCanvasElement>('[data-config-canvas]');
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
  $('[data-see-3d]').addEventListener('click', () => film.focus());
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => paintPreview(), 150); }, { passive: true });
  function paintPreview() {
    const s = store.get(); const show = s.mode !== 'industrial';
    preview.hidden = !show; if (!show) return;
    $('[data-preview-mode]').textContent = MODES[s.mode].label;
    requestAnimationFrame(() => drawIso(canvas, { mode: s.mode, hour: 15.5, fillRatio: 0.25 + 0.75 * (rangeFromPower(s.mode, s.capacityKWp) / 100) }));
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
      row('Cenário', `${m.label}`, true),
      row('Potência ilustrativa', `${formatNumber(s.capacityKWp, s.capacityKWp < 50 ? 1 : 0)} <small>kWp CC</small>`),
      row('Geração anual (regra didática)', `${formatNumber(est.yearlyKWh)} <small>kWh/ano</small>`),
      row('Média mensal equivalente', `${formatNumber(est.monthlyKWhAverage)} <small>kWh/mês</small>`),
      row('Módulos hipotéticos', `${formatNumber(est.panelCount)} <small>× ${ASSUMPTIONS.moduleWatts} Wp</small>`),
      row('Área de módulos', `${formatNumber(est.moduleAreaM2)} <small>m² · sem afastamentos</small>`),
      row('Base', s.dimensionBy === 'consumption' && s.monthlyKWh ? `${formatNumber(s.monthlyKWh)} <small>kWh/mês informados</small>` : 'Potência <small>escolhida</small>'),
    );
    const sh = modulesShownFor(est.panelCount, layout);
    $('[data-world-link]').textContent = s.mode === 'industrial'
      ? (sh.exceeds ? `A cobertura ao fundo comporta ${layout.modules.length} módulos; este cenário exigiria ~${formatNumber(est.panelCount)}.` : `A cobertura ao fundo mostra ${sh.shown} de ${layout.modules.length} módulos para este cenário.`)
      : 'A cena 3D representa o cenário industrial; este tipo aparece em ilustração 2.5D.';
    $('[data-assumptions]').innerHTML = `<ul><li>E<sub>ano</sub> = kWp × ${formatNumber(ASSUMPTIONS.peakSunHours, 1)} h de sol pleno/dia × 365 × PR ${formatNumber(ASSUMPTIONS.performanceRatio * 100)}% — regra didática arbitrária, sem dado climático do local.</li><li>Módulos de ${ASSUMPTIONS.moduleWatts} Wp e 2,278 × 1,134 m (premissa visual). Área não inclui corredores, recuos nem sombreamento.</li><li>Não considera tarifa, impostos, custo de disponibilidade, simultaneidade, regras de compensação (Lei 14.300/2022) ou degradação.</li><li>Não é proposta, projeto, orçamento nem previsão garantida. Exige levantamento e responsável técnico habilitado.</li></ul>`;
    ($('[data-see-3d]') as HTMLElement).hidden = s.mode !== 'industrial';
    paintPreview();
  }
  store.subscribe((_, changed) => { if (changed.some((k) => ['mode', 'capacityKWp', 'dimensionBy', 'monthlyKWh', 'configStep'].includes(k))) render(changed); });
  render();
}

// ───────────────────────── BRIEFING (exportação local, sem transmissão)
export function initBriefing(store: Store, film: Film) {
  const box = $('[data-briefing-scenario]'); const form = $<HTMLFormElement>('[data-briefing-form]'); const fb = $('[data-form-feedback]');
  const summaryText = () => {
    const s = store.get(); const m = MODES[s.mode]; const est = estimateSolar(s.capacityKWp);
    return `Cenário: ${m.label} · ${formatNumber(s.capacityKWp, 1)} kWp ilustrativos · ~${formatNumber(est.yearlyKWh)} kWh/ano pela regra didática · ${formatNumber(est.panelCount)} módulos hipotéticos${s.monthlyKWh ? ` · base: ${formatNumber(s.monthlyKWh)} kWh/mês` : ''}. Valores demonstrativos, não constituem proposta.`;
  };
  const paint = () => {
    const s = store.get(); const insp = film.inspected();
    box.replaceChildren(el('strong', { textContent: `${MODES[s.mode].label} · ${formatNumber(s.capacityKWp, s.capacityKWp < 50 ? 1 : 0)} kWp ilustrativos` }), summaryText().replace(/^Cenário: [^·]+· [^·]+· /, ''));
    if (insp.length) box.append(el('br'), `Componentes inspecionados na cena: ${insp.length}.`);
  };
  store.subscribe(paint); paint();
  new IntersectionObserver(([e]) => { if (e.isIntersecting) paint(); }).observe($('#briefing'));
  const email = $<HTMLInputElement>('#b-email');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (email.value && !email.checkValidity()) { fb.textContent = 'Verifique o e-mail informado (ou deixe em branco).'; email.focus(); return; }
    const s = store.get(); const fd = new FormData(form); const str = (k: string) => String(fd.get(k) ?? '').trim().slice(0, 800);
    const payload = {
      schema: 'set77.solar-briefing.v2', createdAt: new Date().toISOString(), origin: 'SET77 SOLAR ENGINE (demo local)', noServerTransmission: true,
      contact: { name: str('name'), company: str('company'), email: str('email'), city: str('city') }, message: str('message'),
      scenario: { mode: s.mode, label: MODES[s.mode].label, dimensionBy: s.dimensionBy, monthlyKWh: s.monthlyKWh, illustrativeCapacityKWp: s.capacityKWp, illustrativeEstimate: estimateSolar(s.capacityKWp) },
      engagement: { inspectedComponents: film.inspected(), entry: s.origin },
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
