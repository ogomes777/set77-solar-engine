/**
 * Navegação, estação de decisão (configurador + briefing) — epílogo do filme, sobre o mesmo mundo.
 * Cada cenário do configurador tem um lugar explorável na cena (indústria, casa, usina em solo, carport).
 */
import { localText } from './language.ts';
import type { Store } from '../core/store.ts';
import { ASSUMPTIONS, MODES, MODE_IDS, estimateSolar, formatNumber, kWpForMonthlyConsumption, powerFromRange, rangeFromPower, snapPower, type ModeId } from '../core/solar-engine.ts';
import { computeRooftopLayout, modulesShownFor } from '../core/industrial-layout.ts';
import type { Film } from './film.ts';
import { ZONES, type ZoneId } from '../experience/territory-plan.ts';
import {PROJECT_SECTORS,selectedSector,type ProjectSector} from '../experience/project-catalog.ts';
import {projectZone} from '../experience/project-live.ts';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { dataset?: Record<string, string> } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag); const { dataset, ...rest } = props; Object.assign(n, rest);
  if (dataset) Object.assign(n.dataset, dataset); n.append(...kids); return n;
};
const layout = computeRooftopLayout();

// ───────────────────────── NAV + capítulos
type NavItem={title:string;description:string;href:string;image?:string};
const NAV_GROUPS:Record<string,{title:string;items:NavItem[]}>={
  sectors:{title:'Segmentos',items:[
    {title:'Indústria e comércio',description:'Grandes coberturas e geração distribuída',href:'#superficie',image:'act-1-1600.webp'},
    {title:'Cidades',description:'Energia residencial e infraestrutura urbana',href:'#cidade',image:'act-5-1600.webp'},
    {title:'Campo',description:'Soluções solares para o território rural',href:'#campo',image:'act-6-1600.webp'},
    {title:'Aeroportos e portos',description:'Aviação executiva e logística marítima',href:'#campo',image:'act-6-1600.webp'}]},
  solutions:{title:'Soluções',items:[
    {title:'Energia fotovoltaica',description:'Da superfície ao módulo',href:'#superficie',image:'act-1-1600.webp'},
    {title:'Tecnologia solar',description:'Precisão em cada componente',href:'#celula',image:'act-2-1600.webp'},
    {title:'Distribuição de energia',description:'Conexão da geração à rede',href:'#rede',image:'act-4-1600.webp'},
    {title:'Energia no campo',description:'Geração em diferentes escalas',href:'#campo',image:'act-6-1600.webp'}]},
  products:{title:'Produtos e serviços',items:[
    {title:'Módulos solares',description:'Conheça a arquitetura fotovoltaica',href:'#celula',image:'act-2-1600.webp'},
    {title:'Sistemas integrados',description:'Da luz ao uso',href:'#caminho',image:'act-3-1600.webp'},
    {title:'Dimensionamento',description:'Configure um cenário solar',href:'#configurar',image:'act-7-1600.webp'},
    {title:'Fale com a SET77',description:'Envie seu briefing',href:'#briefing'}]},
  experience:{title:'Experiência',items:[
    {title:'O início',description:'A energia tem uma arquitetura',href:'#lugar',image:'act-0-1600.webp'},
    {title:'Da luz ao uso',description:'A jornada da energia',href:'#caminho',image:'act-3-1600.webp'},
    {title:'A rede',description:'A energia segue seu caminho',href:'#rede',image:'act-4-1600.webp'},
    {title:'Seu cenário',description:'Explore e decida',href:'#decidir',image:'act-7-1600.webp'}]}
};
export function initNav() {
  const nav=$<HTMLElement>('[data-nav]'),toggle=$<HTMLButtonElement>('.nav-toggle'),menu=$<HTMLElement>('#chapters');
  const chapterPanel=$('[data-nav-chapters]'),searchCaption=$('[data-nav-search-caption]');
  const content=$('[data-nav-content]'),searchbox=$('[data-nav-searchbox]'),search=$<HTMLButtonElement>('[data-nav-search]'),query=$<HTMLInputElement>('#solar-nav-query'),results=$('[data-nav-results]');
  const groups=$$<HTMLButtonElement>('[data-nav-group]'),hover=matchMedia('(hover:hover) and (pointer:fine)');
  let active='',scrollQueued=false;
  const link=(item:NavItem,card=false)=>{
    const a=el('a',{href:item.href,className:card?'solar-nav-card':'solar-nav-result'});
    if(card&&item.image)a.append(el('img',{src:import.meta.env.BASE_URL+(item.image.includes('/')?item.image:'renders/'+item.image),alt:'',loading:'lazy',decoding:'async'}));
    a.append(el('span',{className:'solar-nav-card-body'},el('strong',{textContent:item.title}),el('small',{textContent:item.description}),el('span',{className:'solar-nav-arrow',textContent:'↗'})));return a;
  };
  const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const renderSearch=()=>{
    const term=normalize(query.value.trim());
    const chapters:NavItem[]=[...document.querySelectorAll<HTMLAnchorElement>('[data-chapter-list] a')].map((a,i)=>({title:a.textContent||'',description:'Capítulo da experiência',href:a.hash,image:'act-'+i+'-1600.webp'}));
    const featured:NavItem[]=[
      {title:'Indústria solar',description:'Coberturas e geração fotovoltaica',href:'#superficie',image:'media/services/industria.jpg'},
      {title:'Energia em casa',description:'Soluções residenciais',href:'#cidade',image:'media/services/residencia.jpg'},
      {title:'Aeroporto solar',description:'Aviação executiva e operações aeroportuárias',href:'#campo',image:'media/services/aeroporto.jpg'},
      {title:'Porto solar',description:'Exportação, navios e logística marítima',href:'#campo',image:'media/services/porto.jpg'},
      {title:'Usina solar',description:'Geração em solo e energia no campo',href:'#campo',image:'media/services/usina.jpg'},
      {title:'Recarga elétrica',description:'Estações de carregamento de veículos',href:'#cidade',image:'media/services/recarga.jpg'},
      {title:'Baterias BESS',description:'Armazenamento de energia',href:'#campo',image:'media/services/bess.jpg'}
    ];
    const all=[...featured,...Object.values(NAV_GROUPS).flatMap(g=>g.items).map(item=>({...item,image:item.image??'act-7-1600.webp'})),...chapters];
    // Filter first: related sectors share a destination but remain individually searchable.
    const matching=all.filter(item=>normalize(item.title+' '+item.description+' '+localText(item.title)+' '+localText(item.description)).includes(term));
    const matches=matching.filter((item,i)=>matching.findIndex(x=>x.title===item.title&&x.href===item.href)===i);
    const shown=term?matches:featured.slice(0,4);
    searchCaption.textContent=term?(shown.length+' '+(shown.length===1?'resultado':'resultados')):'Explore nossas soluções';
    results.replaceChildren(...(shown.length?shown.map(x=>link(x,true)):[el('p',{className:'solar-search-empty',textContent:'Nenhum resultado encontrado. Experimente outro termo.'})]));
  };
  function selectGroup(key:string,focus=false){
    if(active===key){if(key==='search'&&focus)query.focus();return;}
    active=key;
    groups.forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.navGroup===key)));search.setAttribute('aria-expanded',String(key==='search'));
    content.hidden=key==='search';searchbox.hidden=key!=='search';chapterPanel.hidden=key==='search';
    if(key==='search'){renderSearch();if(focus)query.focus();return;}
    const group=NAV_GROUPS[key];if(!group)return;
    content.replaceChildren(el('div',{className:'solar-nav-explore'},el('span',{className:'solar-nav-kicker',textContent:'SET77 SOLAR ENGINE'}),el('strong',{textContent:group.title}),el('a',{href:group.items[0].href,textContent:'Explorar ↗'})),...group.items.map(x=>link(x,true)));
  }
  const setOpen=(open:boolean)=>{
    if((nav.dataset.open==='true')===open)return;
    menu.inert=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.dataset.open=String(open);
    if(open){if(!active)selectGroup('sectors');if(active==='search')renderSearch();}
  };
  groups.forEach(b=>{const key=b.dataset.navGroup!;b.addEventListener('pointerenter',()=>{if(hover.matches&&nav.dataset.open==='true'&&active!=='search')selectGroup(key);});b.addEventListener('click',()=>selectGroup(key));b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();selectGroup(key);content.querySelector<HTMLElement>('a')?.focus();}});});
  search.addEventListener('click',()=>selectGroup('search',true));query.addEventListener('input',renderSearch);document.addEventListener('solar-language-change',()=>{if(active==='search')renderSearch();});
  toggle.addEventListener('click',e=>{const open=nav.dataset.open!=='true';setOpen(open);if(open&&e.detail===0)groups.find(b=>b.dataset.navGroup===active)?.focus();});
  nav.addEventListener('click',e=>{if((e.target as Element).closest('a'))setOpen(false);});
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target as Node))setOpen(false);});
  nav.addEventListener('focusout',()=>{setTimeout(()=>{if(!nav.contains(document.activeElement))setOpen(false);},0);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.dataset.open==='true'){setOpen(false);toggle.focus();}});
  const syncScroll=()=>{scrollQueued=false;nav.dataset.scrolled=String(scrollY>24);if(document.documentElement.dataset.mode==='inspect')setOpen(false);};
  addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(syncScroll);}},{passive:true});syncScroll();
  new MutationObserver(()=>{if(document.documentElement.dataset.mode==='inspect')setOpen(false);}).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
}

const ZONE_FOR_MODE: Record<ModeId, ZoneId> = { residencial: 'casa', industrial: 'industrial', usina: 'usina', carport: 'carport' };

// ───────────────────────── CONFIGURADOR — cada cenário aponta para o seu lugar no mundo
export function initConfigurator(store: Store, film: Film) {
  const cards = $('[data-mode-cards]');
  const track=$<HTMLElement>('[data-sector-track]');
  const current=()=>selectedSector(store.get().mode,store.get().origin,projectZone(store.get().mode,store.get().origin));
  let hoverTimer=0,thumbStarted=false;
  const choose=(sector:ProjectSector)=>{if(current().id===sector.id&&store.get().origin==='catalogo:'+sector.id)return;store.set({mode:sector.mode,origin:'catalogo:'+sector.id,monthlyKWh:null,dimensionBy:'power'});};
  for(const sector of PROJECT_SECTORS){const button=el('button',{type:'button',className:'project-sector',dataset:{sector:sector.id}});button.setAttribute('aria-pressed','false');const img=el('img',{src:'/media/services/'+sector.id+'.jpg',alt:'',loading:'lazy',decoding:'async'});const media=el('span',{className:'project-sector-media'},img);button.append(media,el('span',{className:'project-sector-label',textContent:sector.label}));button.addEventListener('click',()=>{clearTimeout(hoverTimer);choose(sector);});button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(hoverTimer);hoverTimer=window.setTimeout(()=>choose(sector),90);}});button.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));track.append(button);}
  const move=(direction:number)=>track.scrollBy({left:direction*Math.max(120,track.clientWidth*.72),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  $('[data-sector-prev]').addEventListener('click',()=>move(-1));$('[data-sector-next]').addEventListener('click',()=>move(1));
  const thumbObserver=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting)||thumbStarted)return;thumbStarted=true;thumbObserver.disconnect();import('../scene/service-miniatures.ts').then(({renderProjectThumbnails})=>renderProjectThumbnails(PROJECT_SECTORS.map(sector=>({kind:sector.id,host:track.querySelector<HTMLElement>('[data-sector="'+sector.id+'"] .project-sector-media')!})))).catch(()=>{});},{rootMargin:'180px'});thumbObserver.observe(track);
  const briefing=$<HTMLElement>('#briefing');
  $$('[data-project-quote]').forEach(b=>b.addEventListener('click',()=>{briefing.hidden=false;briefing.scrollIntoView({behavior:'smooth',block:'nearest'});$<HTMLInputElement>('#b-name').focus({preventScroll:true});}));
  $('[data-project-close-quote]').addEventListener('click',()=>{briefing.hidden=true;$('[data-project-quote]').focus({preventScroll:true});});
  const names: Record<ModeId, string> = { residencial: 'Residencial', industrial: 'Comercial & industrial', usina: 'Usina em solo', carport: 'Carport & recarga' };
  for (const id of MODE_IDS) {
    const m = MODES[id];
    const input = el('input', { type: 'radio', name: 'cfg-mode', value: id });
    const lab = el('label', { className: 'mode-card' }, input, el('small', { textContent: `${formatNumber(m.min)}–${formatNumber(m.max)} kWp` }), el('strong', { textContent: names[id] }), el('span', { textContent: m.description }));
    const selectMode=()=>{clearTimeout(hoverTimer);if(store.get().mode!==id||store.get().origin!=='configurator')store.set({mode:id,monthlyKWh:null,origin:'configurator'});};
    input.addEventListener('change',selectMode);lab.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(hoverTimer);hoverTimer=window.setTimeout(selectMode,110);}});lab.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));
    cards.append(lab);
  }
  const panes = $$<HTMLFieldSetElement>('[data-pane]');
  const stepBtns = $$<HTMLButtonElement>('[data-goto-step]');
  const power = $<HTMLInputElement>('[data-cfg-power]');
  const kwh = $<HTMLInputElement>('[data-cfg-kwh]');
  const kwhHelp = $('[data-cfg-kwh-help]');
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
  $('[data-see-3d]').addEventListener('click', () => film.focusProject());
  $('[data-live-explore]').addEventListener('click',()=>film.focusProject());
  $('[data-live-system]').addEventListener('click',()=>film.focus(current().hotspot));
  function render(changed?: ReadonlyArray<string>) {
    const s = store.get(); const m = MODES[s.mode]; const est = estimateSolar(s.capacityKWp);
    const sector=current();$('[data-project-quote-title]').textContent=sector.label+' · '+formatNumber(s.capacityKWp,1)+' kWp';$('[data-project-quote-yield]').textContent='~'+formatNumber(est.yearlyKWh)+' kWh/ano de geração ilustrativa.';
    for(const b of $$<HTMLButtonElement>('[data-sector]')){const selected=b.dataset.sector===sector.id;b.setAttribute('aria-pressed',String(selected));}
    $('[data-live-kw]').textContent=formatNumber(s.capacityKWp,1)+' kWp';$('[data-live-yield]').textContent='~'+formatNumber(est.yearlyKWh)+' kWh/ano';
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
      : `Este tipo de instalação está na cena: ${ZONES[ZONE_FOR_MODE[s.mode]].label.toLowerCase()}. A quantidade de módulos visíveis acompanha a potência até o limite físico da maquete.`;
    $('[data-assumptions]').innerHTML = `<ul><li>E<sub>ano</sub> = kWp × ${formatNumber(ASSUMPTIONS.peakSunHours, 1)} h de sol pleno/dia × 365 × PR ${formatNumber(ASSUMPTIONS.performanceRatio * 100)}% — regra didática arbitrária, sem dado climático do local.</li><li>Módulos de ${ASSUMPTIONS.moduleWatts} Wp e 2,278 × 1,134 m (premissa visual). Área não inclui corredores, recuos nem sombreamento.</li><li>Não considera tarifa, impostos, custo de disponibilidade, simultaneidade, regras de compensação (Lei 14.300/2022) ou degradação.</li><li>Não é proposta, projeto, orçamento nem previsão garantida. Exige levantamento e responsável técnico habilitado.</li></ul>`;
  }
  store.subscribe((_, changed) => { if (changed.some((k) => ['mode', 'capacityKWp', 'dimensionBy', 'monthlyKWh', 'configStep','origin'].includes(k))) render(changed); });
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
