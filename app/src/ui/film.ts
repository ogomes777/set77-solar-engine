/**
 * Controlador do filme: um mundo fixo, uma fonte de progresso (FilmDirector), um dono por propriedade.
 * - Câmera/luz/fluxo/módulos: FilmDirector → camera rig → stage (WebGL, chunk lazy).
 * - Legendas: uma variável CSS por ato vizinho (--vis); véu: --veil. Nada de re-render por quadro.
 * - Modo explorar: pausa o filme, controles sob demanda, retorno exato à pose do filme.
 * - Sem WebGL: posters renderizados da MESMA cena por ato + ilustração 2.5D no modo explorar.
 */
import type { Store } from '../core/store.ts';
import {quoteModeFor} from '../experience/night-lighting-plan.ts';
import {projectZone,isDimensionable,operationKind} from '../experience/project-live.ts';
import {selectedSector} from '../experience/project-catalog.ts';
import {componentKind} from '../experience/operation-model.ts';
import {createOperationConsole} from './operation-console.ts';
import { industrialCinemaAt, cinemaCopyAt, cinemaPointerAt, cinemaOverdriveAt } from '../experience/industrial-cinema.ts';
import '../styles/cinematic-v2.css';
import { ENERGY_FLOW, MODES, estimateSolar, formatNumber, powerFromRange, rangeFromPower } from '../core/solar-engine.ts';
import { computeRooftopLayout, modulesShownFor } from '../core/industrial-layout.ts';
import { TIME_PRESETS, formatHour } from '../core/time.ts';
import { ACTS, flowAt, hourAt, modulesFollowStateAt, ramp, veilAt } from '../experience/shots.ts';
import { createFilmDirector, type FilmFrame } from '../experience/film-director.ts';
import { createGoldenEarth } from './golden-earth.ts';
import { createFinaleGate } from './finale-gate.ts';
import { finaleAt } from '../experience/golden-earth-finale.ts';
import { explodeAt, LAYERS } from '../experience/exploded.ts';
import { HOTSPOTS, hotspotById, hotspotsForZone } from '../scene/hotspots.ts';
import { LIGHT_BEACONS, discoveredThrough, layoutBeacons } from '../scene/light-beacons.ts';
import { ZONES, cityWaveAt, cityBurstAt, zoneForT, type ZoneId } from '../experience/territory-plan.ts';
import { drawIso } from './iso25d.ts';
import { cameraBreath } from '../experience/network-effects.ts';
import { heroFrameAt, heroPanelFloatAt, letteringPose, heroBlocksIndustrialBeacon } from '../experience/hero-editorial.ts';
import { SERVICE_FRAMES, GALLERY_ROUTE, galleryBackgroundTime, serviceGalleryAt, serviceGalleryClock, serviceFrameOpacity } from '../experience/service-gallery.ts';
import type { MiniatureController, MiniatureKind } from '../scene/service-miniatures.ts';
import type { Stage, ProjectedHotspot, ProjectedBeacon } from '../scene/stage.ts';
import type { CameraRig, FilmPose } from '../scene/camera-rig.ts';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];

export function webglAvailable(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
export function detectQuality(): 'high' | 'low' {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4;
  return coarse || weak || innerWidth < 900 ? 'low' : 'high';
}

export function initFilm(store: Store, opts: { reducedMotion: boolean }) {
  const params = new URLSearchParams(location.search);
  const html = document.documentElement;
  const world = $('[data-world]');
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const lite = $<HTMLCanvasElement>('[data-lite-canvas]');
  const veil = $('[data-veil]');
  const posterImg = $<HTMLImageElement>('[data-poster-img]');
  const posterSrc = $<HTMLSourceElement>('[data-poster-source]');
  const hsLayer = $('[data-hotspots]');
  const panel = $('[data-inspect]');
  const viewport = $('[data-viewport]');
  const status = $('[data-stage-status]');
  const inspector = $('[data-inspector]');
  const operationConsole=createOperationConsole($('[data-operation-console]'),()=>renderOperation(),h=>setHour(h,false));
  const hourInput = $<HTMLInputElement>('[data-hour]');
  const hourOut = $('[data-hour-out]');
  const capInput = $<HTMLInputElement>('[data-cap]');
  const layout = computeRooftopLayout();
  const director = createFilmDirector({ reducedMotion: opts.reducedMotion });
  const goldenEarth=createGoldenEarth($<HTMLElement>('[data-golden-earth]'),opts.reducedMotion);
  const finaleGate=createFinaleGate(opts.reducedMotion);
  let earthCovered=false,earthWorldPaused=false,portfolioOpen=false;
  let stage: Stage | null = null, rig: CameraRig | null = null, loading: Promise<void> | null = null;
  let liteMode = false, inspecting = false, flowOn = false, userHour: number | null = null;
  let zone: ZoneId = 'industrial'; let lastEnter: HTMLElement | null = null;
  let industrialKWp = store.get().mode === 'industrial' ? store.get().capacityKWp : MODES.industrial.default;
  const inspected = new Set<string>();
  let pose: FilmPose = { eye: null as never, target: null as never, lens: 35 };

  // ───────── legendas, véu, capítulos (DOM leve, só o que muda)
  const cues = ACTS.map((a) => $(`[data-act="${a.index}"] .cue`));
  const stages = ACTS.map((a) => $(`[data-act="${a.index}"] .act-stage`));
  // Lift the same single overlay out of the field's fixed act-stage, so it
  // cannot be clipped/hidden while the camera is at another chapter.
  const serviceCinema=$<HTMLElement>('[data-service-cinema]');
  document.body.append(serviceCinema);
  const serviceDeck=$<HTMLElement>('[data-service-deck]');
  const serviceCount=$<HTMLElement>('[data-service-count]');
  const serviceProgress=$<HTMLElement>('[data-service-progress]');
  // Single transparent 3D canvas is moved between floating service illustrations.
  // Never allocate eight WebGL contexts or a background GPU animation.
  const miniatureHost=document.createElement('div');
  miniatureHost.className='service-mini-host';
  miniatureHost.setAttribute('role','group');
  miniatureHost.setAttribute('aria-label','Miniatura 3D interativa. Arraste para girar o sistema.');
  miniatureHost.tabIndex=0;
  let miniature:MiniatureController|null=null,miniatureLoading:Promise<void>|null=null,miniatureIndex=-1,miniatureFailed=false;
  const ensureMiniature=()=>{
    if(miniature||miniatureLoading||miniatureFailed||!webglAvailable()||params.has('nowebgl'))return;
    miniatureLoading=import('../scene/service-miniatures.ts').then(({createServiceMiniature})=>{
      miniature=createServiceMiniature(miniatureHost,opts.reducedMotion);
      miniatureIndex=-1;
      miniature.prepare(SERVICE_FRAMES[0].id as MiniatureKind);
      // Bootstrap while scroll is stationary: no need to wait for another scroll event.
      const frame=serviceGalleryAt(serviceGalleryClock(director.frame.T,director.frame.ts,opts.reducedMotion),opts.reducedMotion);
      if(frame.active&&!portfolioOpen&&!inspecting&&!document.hidden){
        miniatureIndex=frame.index;
        serviceCards[frame.index].querySelector('.service-mini-slot')!.append(miniatureHost);
        miniature.show(SERVICE_FRAMES[frame.index].id as MiniatureKind);
        miniature.setBuild(Math.min(1,Math.max(0,(frame.panelPosition-.05)/.48)));
        miniature.setVisible(true);
      }
    }).catch((error)=>{miniatureFailed=true;console.warn('[SET77] miniaturas WebGL:',error);})
      .finally(()=>{miniatureLoading=null;});
  };
  document.addEventListener('visibilitychange',()=>miniature?.setVisible(!portfolioOpen&&!document.hidden&&html.dataset.serviceGallery==='true'));
  const serviceCards=SERVICE_FRAMES.map((frame)=>{
    const card=document.createElement('article');
    card.className='service-frame';
    card.setAttribute('aria-label',frame.title);
    // A single independent image. No background atlas or second layer: fixes
    // the neighboring photos bleeding through the edges of the previous cards.
    const media=document.createElement('div');
    media.className='service-frame-art';
    const photo=document.createElement('img');
    photo.className='service-frame-photo';
    photo.src=`/media/services/${frame.id}.jpg`;
    photo.alt=`Conceito ilustrativo de ${frame.title.toLowerCase()}`;
    photo.width=1600; photo.height=900;
    photo.decoding='async';
    photo.loading='lazy';
    media.append(photo);
    const copy=document.createElement('div');copy.className='service-frame-copy';
    const eyebrow=document.createElement('span');eyebrow.textContent=frame.eyebrow;
    const title=document.createElement('h3');title.textContent=frame.title;
    const description=document.createElement('p');description.textContent=frame.description;
    const slot=document.createElement('div');slot.className='service-mini-slot';
    copy.append(eyebrow,title,description);card.append(media,copy,slot);serviceDeck.append(card);
    return card;
  });
  // Decode before the gallery comes into view; do not create a WebGL renderer on the first visible frame.
  let photoWarm=false,miniWarm=false,lastPrepared=-1;
  const idle=(fn:()=>void)=>{if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(fn,{timeout:900});else setTimeout(fn,80);};
  const warmPhotos=()=>{
    if(photoWarm)return;photoWarm=true;
    const photos=serviceCards.map(c=>c.querySelector<HTMLImageElement>('.service-frame-photo')!);
    let i=0;const next=()=>{const photo=photos[i++];if(!photo)return;photo.loading='eager';void photo.decode().catch(()=>{}).finally(()=>idle(next));};idle(next);
  };
  let serviceWasActive:boolean|null=null;
  function paintServices(f:FilmFrame){
    if(f.T>.25)warmPhotos();
    if(f.T>.72&&!miniWarm){miniWarm=true;idle(ensureMiniature);}
    const s=serviceGalleryAt(serviceGalleryClock(f.T,f.ts,opts.reducedMotion),opts.reducedMotion);
    const active=s.active&&!inspecting&&f.mode==='film';
    if(!active&&serviceWasActive===false)return;
    serviceWasActive=active;
    serviceCinema.dataset.active=String(active);
    serviceCinema.setAttribute('aria-hidden',String(!active));
    html.dataset.serviceGallery=String(active);
    serviceCinema.style.setProperty('--service-show',active?'1':'0');
    serviceCinema.style.setProperty('--service-progress',active?s.progress.toFixed(4):'0');
    serviceProgress.style.transform=`scaleX(${active?s.progress.toFixed(4):0})`;
    const total=String(s.count).padStart(2,'0');serviceCount.textContent=active?`${String(s.index+1).padStart(2,'0')} / ${total}`:`01 / ${total}`;
    if(active){
      ensureMiniature();
      if(miniatureIndex!==s.index){
        miniatureIndex=s.index;
        serviceCards[s.index].querySelector('.service-mini-slot')!.append(miniatureHost);
        miniature?.show(SERVICE_FRAMES[s.index].id as MiniatureKind);
      }
      if(miniature){
        if(lastPrepared!==s.index){lastPrepared=s.index;const rank=GALLERY_ROUTE.indexOf(s.index);for(const neighbor of [GALLERY_ROUTE[rank+1],GALLERY_ROUTE[rank-1]]){const next=SERVICE_FRAMES[neighbor];if(next)idle(()=>{if(!portfolioOpen&&html.dataset.serviceGallery==='true')miniature?.prepare(next.id as MiniatureKind);});}}
        miniature.setBuild(Math.min(1,Math.max(0,(s.panelPosition-.05)/.48)));
        miniature.setVisible(!document.hidden);
      }
    } else miniature?.setVisible(false);
    for(let i=0;i<serviceCards.length;i++){
      const card=serviceCards[i];
      // Only one photograph can be on-screen. The outgoing image fades fully
      // into the original live 3D world before the next arrives on the other side.
      const opacity=active?serviceFrameOpacity(s,i):0;
      const current=active&&s.index===i;
      card.style.visibility=current?'visible':'hidden';
      card.style.opacity=opacity.toFixed(3);
      const inAmt=s.enter;
      const outAmt=s.leave;
      const y=opts.reducedMotion?0:((1-inAmt)*3.2-(1-outAmt)*2.4);
      const drift=opts.reducedMotion?0:(i%2===0?1:-1)*1.4*Math.sin(Math.PI*s.panelPosition);
      const scale=opts.reducedMotion?1:.985+.015*Math.min(inAmt,outAmt);
      card.style.setProperty('--gallery-reveal',String(opts.reducedMotion?1:inAmt));
      card.style.transform=`translate3d(${drift.toFixed(2)}vw,${y.toFixed(2)}svh,0) scale(${scale.toFixed(4)})`;
      card.setAttribute('aria-hidden',String(opacity<.3));
      card.style.pointerEvents='none';
    }
  }
  const heroCopy = $('[data-hero-copy]');
  // Região transparente segue a projeção do módulo 3D; o restante da página mantém o scroll.
  const panelHit=document.createElement('div');
  panelHit.className='hero-panel-hit'; panelHit.hidden=true; panelHit.dataset.heroPanelHit='';
  panelHit.setAttribute('role','button');panelHit.tabIndex=0;
  panelHit.setAttribute('aria-label','Placa solar interativa: arraste para inclinar; solte para flutuar.');
  document.body.append(panelHit);
  let dragId:number|null=null,dragStartX=0,dragStartY=0;
  const updatePanelHit=(p:{x:number;y:number;width:number;height:number;visible:boolean})=>{
    const show=p.visible&&!inspecting&&!liteMode&&!opts.reducedMotion;
    panelHit.hidden=!show;
    if(!show){stage?.setHeroPanelPointer(0,0,false);return;}
    panelHit.style.left=p.x.toFixed(1)+'px';panelHit.style.top=p.y.toFixed(1)+'px';
    panelHit.style.width=p.width.toFixed(1)+'px';panelHit.style.height=p.height.toFixed(1)+'px';
  };
  const movePanel=(e:PointerEvent)=>{
    if(!stage||panelHit.hidden)return;
    const r=panelHit.getBoundingClientRect();
    const dragging=dragId===e.pointerId;
    const x=dragging?(e.clientX-dragStartX)/Math.max(90,r.width*.6):((e.clientX-r.left)/r.width-.5)*2;
    const y=dragging?(e.clientY-dragStartY)/Math.max(90,r.height*.6):((e.clientY-r.top)/r.height-.5)*2;
    stage.setHeroPanelPointer(x,y,true);
  };
  panelHit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')movePanel(e);});
  panelHit.addEventListener('pointermove',e=>{
    if(dragId===e.pointerId||e.pointerType==='mouse')movePanel(e);
    if(dragId===e.pointerId&&e.cancelable)e.preventDefault();
  });
  panelHit.addEventListener('pointerdown',e=>{
    if(!stage||panelHit.hidden||!e.isPrimary)return;
    dragId=e.pointerId;dragStartX=e.clientX;dragStartY=e.clientY;
    panelHit.setPointerCapture(e.pointerId);movePanel(e);e.preventDefault();e.stopPropagation();
  });
  const releasePanel=(e:PointerEvent)=>{
    if(dragId!==e.pointerId)return;
    dragId=null;
    if(panelHit.hasPointerCapture(e.pointerId))panelHit.releasePointerCapture(e.pointerId);
    stage?.setHeroPanelPointer(0,0,false);e.stopPropagation();
  };
  panelHit.addEventListener('pointerup',releasePanel);
  panelHit.addEventListener('pointercancel',releasePanel);
  panelHit.addEventListener('lostpointercapture',()=>{dragId=null;stage?.setHeroPanelPointer(0,0,false);});
  panelHit.addEventListener('pointerleave',()=>{if(dragId===null)stage?.setHeroPanelPointer(0,0,false);});
  panelHit.addEventListener('click',e=>e.stopPropagation());
  panelHit.addEventListener('keydown',e=>{
    if(!stage||panelHit.hidden)return;
    const x=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    const y=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
    if(!x&&!y)return;
    stage.setHeroPanelPointer(x,y,true);e.preventDefault();
  });
  panelHit.addEventListener('keyup',()=>stage?.setHeroPanelPointer(0,0,false));
  // Uma única varredura branca atravessa a headline inteira no ato 0.
  // Nos atos seguintes percorre só a palavra/frase-chave amarela.
  const glowNodes=$$<HTMLElement>('[data-glow]');
  const glows=glowNodes.map(el=>({el,act:Number(el.closest<HTMLElement>('[data-act]')?.dataset.act ?? -1),index:Number(el.dataset.glowIndex??0)}));
  const glowCounts=new Map<number,number>();
  for(const g of glows)glowCounts.set(g.act,Math.max(glowCounts.get(g.act)??0,g.index+1));
  function paintStoryGlows(f:FilmFrame){
    for(const g of glows){
      const n=glowCounts.get(g.act)??1;
      const local=g.act===0?f.T:f.ts-g.act;
      const from=g.act===0?.785:.30;
      const to=g.act===0?.969:.84;
      const sweep=ramp(local,from,to);
      const phase=sweep*n-g.index;
      const valid=f.act===g.act&&!opts.reducedMotion&&phase>0&&phase<1;
      const p=Math.max(0,Math.min(1,phase));
      g.el.style.setProperty('--story-glow-x',(100-200*p).toFixed(1)+'%');
      g.el.style.setProperty('--story-glow-alpha',valid?(Math.sin(Math.PI*p)*.92).toFixed(3):'0');
    }
  }
  const pathSteps = $$('[data-path-step]');
  const pathOrder = ['modulo', 'cc', 'inversor', 'consumo'] as const;
  const pathInfo: Record<string, { title: string; description: string; type: string; phase: 'dc' | 'ac' }> = {
    modulo: { title: 'Captação solar', description: 'Os módulos convertem luz em corrente contínua.', type: 'GERAÇÃO · CC', phase: 'dc' },
    cc: { title: 'Proteção e condução', description: 'As strings seguem pela eletrocalha até a proteção.', type: 'TRANSPORTE · CC', phase: 'dc' },
    inversor: { title: 'Conversão elétrica', description: 'Os inversores convertem CC em corrente alternada.', type: 'CONVERSÃO · CA', phase: 'ac' },
    consumo: { title: 'Uso e medição', description: 'Quadro, cargas internas e medição na entrada.', type: 'DISTRIBUIÇÃO · CA', phase: 'ac' },
  };
  const flowCount = $('[data-flow-count]');
  const flowType = $('[data-flow-type]');
  const flowTitle = $('[data-flow-title]');
  const flowDescription = $('[data-flow-description]');
  // Ordem de leitura do filme, não a ordem do cadastro técnico das peças.
  const layerOrder = ['glass', 'eva_top', 'cells', 'eva_bottom', 'backsheet', 'frame', 'junction'];
  const layerCount = $('[data-layer-count]');
  const layerTitle = $('[data-layer-title]');
  const layerDescription = $('[data-layer-description]');
  const layerProgress = $$('[data-layer-step]');
  const callout = $('[data-layer-callout]');
  let lastFocus: string | null | undefined;
  const lastVis: number[] = ACTS.map(() => -1);
  let lastVeil = -1, lastAct = -1, lastPathStep: string | null | undefined;
  const chapterLinks: HTMLAnchorElement[] = [];
  const navLinks = $$<HTMLAnchorElement>('.nav-links a');
  { const list = $('[data-chapter-list]');
    for (const a of ACTS) { const li = document.createElement('li'); const link = document.createElement('a'); link.href = `#${a.id}`; link.textContent = a.title; li.append(link); list.append(li); chapterLinks.push(link); } }

  function visFor(i: number, T: number): number {
    if (i >= 7) return 1;
    const local = T - i;
    // O quadro com a copy PT + SOLAR ENERGY precisa permanecer inteiro até o clímax.
    if (i === 0) return 1 - ramp(local, .977, .999);
    if (local < -0.05 || local > 1.05) return 0;
    return ramp(local, 0.04, 0.2) * (1 - ramp(local, 0.8, 0.97));
  }
  const cinemaFlash=$<HTMLElement>('[data-cinema-flash]');
  const cinemaRoom=$<HTMLElement>('[data-cinema-room]');
  const analytics=$<HTMLElement>('[data-cinema-analytics]');
  const reactiveTitle=$<HTMLElement>('[data-cinema-reactive-title],.cinema-data-grid article',analytics);
  const reactiveCards=$$<HTMLElement>('.cinema-data-grid article',analytics);
  let titleActive=false,titleRaf=0,titleX=0,titleY=0;
  let titleRect:DOMRect|null=null;
  const clearTitleLight=()=>{
    if(titleRaf){cancelAnimationFrame(titleRaf);titleRaf=0;}
    reactiveTitle.dataset.lit='false';
  };
  const moveTitleLight=(x:number,y:number)=>{
    if(!titleActive||opts.reducedMotion)return;
    titleX=x;titleY=y;
    if(titleRaf)return;
    titleRaf=requestAnimationFrame(()=>{
      titleRaf=0;if(!titleActive)return;
      const rect=titleRect??(titleRect=reactiveTitle.getBoundingClientRect());
      const p=cinemaPointerAt(titleX-rect.left,titleY-rect.top,rect.width,rect.height);
      reactiveTitle.style.setProperty('--title-x',p.x.toFixed(2)+'%');
      reactiveTitle.style.setProperty('--title-y',p.y.toFixed(2)+'%');
      reactiveTitle.dataset.lit='true';
    });
  };
  reactiveTitle.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moveTitleLight(e.clientX,e.clientY);},{passive:true});
  const touchTitleLight=(e:TouchEvent)=>{const touch=e.touches[0];if(touch)moveTitleLight(touch.clientX,touch.clientY);};
  reactiveTitle.addEventListener('touchstart',touchTitleLight,{passive:true});
  reactiveTitle.addEventListener('touchmove',touchTitleLight,{passive:true});
  reactiveTitle.addEventListener('pointerleave',clearTitleLight,{passive:true});
  reactiveTitle.addEventListener('touchend',clearTitleLight,{passive:true});
  reactiveTitle.addEventListener('touchcancel',clearTitleLight,{passive:true});
  addEventListener('resize',()=>{titleRect=null;},{passive:true});
  const clearCard=(card:HTMLElement)=>{
    card.dataset.lit='false';
    card.style.setProperty('--card-rx','0deg');card.style.setProperty('--card-ry','0deg');
    card.style.setProperty('--card-dx','0px');card.style.setProperty('--card-dy','0px');
  };
  for(const card of reactiveCards){
    let raf=0,x=0,y=0,rect:DOMRect|null=null;
    const reset=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}rect=null;clearCard(card);};
    const move=(clientX:number,clientY:number)=>{
      if(!titleActive||opts.reducedMotion)return;
      x=clientX;y=clientY;if(raf)return;
      raf=requestAnimationFrame(()=>{
        raf=0;if(!titleActive)return;
        rect??=card.getBoundingClientRect();
        const p=cinemaPointerAt(x-rect.left,y-rect.top,rect.width,rect.height);
        card.style.setProperty('--card-x',p.x.toFixed(2)+'%');card.style.setProperty('--card-y',p.y.toFixed(2)+'%');
        card.style.setProperty('--card-rx',(-p.dy*1.8).toFixed(2)+'deg');card.style.setProperty('--card-ry',(p.dx*1.8).toFixed(2)+'deg');
        card.style.setProperty('--card-dx',(p.dx*.8).toFixed(2)+'px');card.style.setProperty('--card-dy',(p.dy*.8).toFixed(2)+'px');
        card.dataset.lit='true';
      });
    };
    const touch=(e:TouchEvent)=>{const q=e.touches[0];if(q)move(q.clientX,q.clientY);};
    card.addEventListener('pointerenter',e=>{rect=null;if(e.pointerType!=='touch')move(e.clientX,e.clientY);},{passive:true});
    card.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e.clientX,e.clientY);},{passive:true});
    card.addEventListener('pointerleave',reset,{passive:true});
    card.addEventListener('touchstart',touch,{passive:true});card.addEventListener('touchmove',touch,{passive:true});
    card.addEventListener('touchend',reset,{passive:true});card.addEventListener('touchcancel',reset,{passive:true});
    addEventListener('resize',()=>{rect=null;},{passive:true});
  }
  let lastStoryFrame='';
  function paintDom(f: FilmFrame) {
    if(portfolioOpen)return;
    paintServices(f);
    earthCovered=goldenEarth.paint(f.mode==='film',!!stage&&!liteMode&&!inspecting&&world.dataset.state==='live');
    finaleGate.update(goldenEarth.progress,goldenEarth.visible,goldenEarth.locked,f.mode==='film');
    earthCovered=earthCovered||finaleGate.covered;
    html.dataset.goldenEarthActive=String(goldenEarth.visible||finaleGate.visible);
    const storyKey=[f.T,f.ts,f.jump,f.mode,inspecting,liteMode].join(':');
    if(goldenEarth.locked&&storyKey===lastStoryFrame){const vv=Math.min(.9,Math.round((veilAt(f.ts)+f.jump*.55)*100)/100)*(1-finaleAt(goldenEarth.progress).approach);if(vv!==lastVeil){lastVeil=vv;veil.style.setProperty('--veil',String(vv));}return;}
    lastStoryFrame=storyKey;
    const ci=industrialCinemaAt(f.ts,opts.reducedMotion);
    const enabled=!inspecting&&f.mode==='film'&&!liteMode&&world.dataset.state==='live'&&!opts.reducedMotion;
    html.dataset.industrialCinema=String(enabled&&ci.active);
    html.dataset.cinemaAnalytics=String(enabled&&ci.analytics>.01);
    const copy=cinemaCopyAt(f.ts,!enabled);
    cinemaFlash.style.opacity=copy.flash.toFixed(3);
    cinemaFlash.style.setProperty('--flight',String(ci.progress));
    cinemaFlash.style.setProperty('--copy-y',copy.flashY.toFixed(2)+'px');
    cinemaFlash.style.setProperty('--copy-x',copy.flashX.toFixed(2)+'px');
    cinemaFlash.style.setProperty('--integrated-glint',(130-160*copy.glint).toFixed(2)+'%');
    cinemaFlash.dataset.second=String(ci.progress>=.77);
    cinemaFlash.setAttribute('aria-hidden',String(copy.flash<.1));
    cinemaFlash.dataset.glowActive=String(copy.flash>.28&&!opts.reducedMotion);
    cinemaRoom.style.opacity=copy.room.toFixed(3);
    cinemaRoom.style.setProperty('--room-flight',String(ci.progress));
    cinemaRoom.style.setProperty('--copy-y',copy.roomY.toFixed(2)+'px');
    cinemaRoom.style.setProperty('--copy-x',copy.roomX.toFixed(2)+'px');
    cinemaRoom.setAttribute('aria-hidden',String(copy.room<.1));
    cinemaRoom.dataset.glowActive=String(copy.room>.28&&!opts.reducedMotion);
    analytics.style.opacity=copy.analytics.toFixed(3);
    analytics.setAttribute('aria-hidden',String(copy.analytics<.1));
    html.dataset.cinemaAnalytics=String(copy.analytics>.001);
    const nextTitleActive=copy.analytics>.3;
    if(nextTitleActive!==titleActive){
      titleActive=nextTitleActive;titleRect=null;
      reactiveTitle.dataset.active=String(titleActive);
      if(!titleActive){clearTitleLight();reactiveCards.forEach(clearCard);}
    }
    paintStoryGlows(f);
    const h = heroFrameAt(f.T, opts.reducedMotion);
    html.dataset.heroBeaconBlocked=String(heroBlocksIndustrialBeacon(f.T,opts.reducedMotion?f.T:f.ts));
    const props = {
      '--hero-first': h.first, '--hero-second': h.second,
      '--hero-note': h.note, '--hero-outline': h.outline,
      '--hero-exit': h.exit,
      '--hero-mobile-hide': opts.reducedMotion ? 0 : ramp(f.T, .928, .998),
    };
    for (const [key, value] of Object.entries(props)) {
      heroCopy.style.setProperty(key, value.toFixed(3));
    }
    // Facho branco real percorre a palavra energia ao avançar o scroll.
    // Sem brilho estático sobre o resto da frase.
    const glowT = ramp(f.T, .59, .905);
    const glowAlpha = opts.reducedMotion ? 0
      : ramp(f.T, .60, .69) * (1 - ramp(f.T, .904, .958));
    heroCopy.style.setProperty('--energy-glow-x', `${(100 * (1 - glowT)).toFixed(2)}%`);
    heroCopy.style.setProperty('--energy-glow-visible', glowAlpha.toFixed(3));
    for (let i = 0; i < 7; i++) {
      if (Math.abs(i - f.T) > 2.2 && lastVis[i] === 0) continue;
      const v = Math.round(visFor(i, opts.reducedMotion ? f.T : f.ts) * 100) / 100;
      if (v !== lastVis[i]) {
        lastVis[i] = v; cues[i]?.style.setProperty('--vis', String(v));
        const stageEl = stages[i]; if (stageEl) stageEl.dataset.off = String(v <= 0.01);
      }
    }
    const vv = Math.min(0.9, Math.round((veilAt(f.ts) + f.jump * 0.55) * 100) / 100)*(1-finaleAt(goldenEarth.progress).approach);
    if (vv !== lastVeil) { lastVeil = vv; veil.style.setProperty('--veil', String(vv)); }
    const step = flowAt(f.ts).step ?? (f.ts >= 4.25 && f.ts < 5 ? 'consumo' : null);
    const ex = explodeAt(Math.min(1, Math.max(0, (opts.reducedMotion ? f.T : f.ts) - 2)));
    if (ex.focus !== lastFocus) {
      lastFocus = ex.focus;
      const idx = ex.focus ? layerOrder.indexOf(ex.focus) : -1;
      const info = ex.focus ? (LAYERS.find((l) => l.key === ex.focus) ?? null) : null;
      layerCount.textContent = info ? `${String(idx + 1).padStart(2, '0')} / 07` : '07 CAMADAS';
      layerTitle.textContent = info ? info.title : 'Uma camada de cada vez.';
      layerDescription.textContent = info ? info.purpose : 'Acompanhe a abertura do módulo.';
      // Os sete traços acompanham a ordem física revelada pela desmontagem 3D.
      layerProgress.forEach((step) => {
        const index = layerOrder.indexOf(step.dataset.layerStep ?? '');
        step.dataset.active = String(info !== null && index === idx);
        step.dataset.past = String(info !== null && index < idx);
      });
      if (callout) { callout.hidden = true; callout.dataset.anchored = 'false'; }
    }
    if (callout && !callout.hidden) {
      const pt = stage && !liteMode && !inspecting && ex.focus ? stage.heroLabel(ex.focus) : null;
      // caixa à esquerda da camada, seta até a borda; limitada à margem (nunca sobre o texto do ato, que fica à direita)
      if (pt && pt.visible && pt.x > 150) { callout.style.maxWidth = `${Math.min(240, pt.x - 56)}px`; callout.style.transform = `translate3d(${pt.x.toFixed(0)}px, ${pt.y.toFixed(0)}px, 0) translateX(calc(-100% - 40px))`; callout.dataset.anchored = 'true'; } else callout.dataset.anchored = 'false';
    }
    if (step !== lastPathStep) {
      lastPathStep = step;
      const index = pathOrder.indexOf(step as typeof pathOrder[number]);
      const info = step ? pathInfo[step] : undefined;
      flowCount.textContent = info ? `${String(index + 1).padStart(2, '0')} / 04` : '04 ETAPAS';
      flowType.textContent = info ? info.type : 'GERAÇÃO · CC';
      flowType.dataset.phase = info?.phase ?? 'dc';
      flowTitle.textContent = info ? info.title : 'Da geração ao consumo.';
      flowDescription.textContent = info ? info.description : 'O percurso da energia, etapa por etapa.';
      pathSteps.forEach((li) => {
        const tick = pathOrder.indexOf(li.dataset.pathStep as typeof pathOrder[number]);
        li.dataset.active = String(info !== undefined && tick === index);
        li.dataset.past = String(info !== undefined && tick < index);
      });
    }
    if (f.act !== lastAct) {
      lastAct = f.act; html.dataset.filmAct = String(f.act);
      chapterLinks.forEach((l, i) => l.setAttribute('aria-current', String(i === f.act)));
      const navFor: Record<number, string> = { 4: '#rede', 5: '#cidade', 6: '#campo', 7: '#decidir' };
      navLinks.forEach((l) => l.setAttribute('aria-current', String(l.hash === navFor[f.act])));
      if (liteMode) swapPoster(f.act);
    }
  }

  // ───────── câmera/luz/fluxo/módulos do filme
  let lastFlowVis: boolean | undefined, lastShown = -1;
  let operationOn=true,previewActive=false;
  const projectStation=$<HTMLElement>('.station');
  const projectCard=$<HTMLElement>('.live-project-preview');
  const projectCanvas=$<HTMLCanvasElement>('[data-project-canvas]');
  const projectFallback=$<HTMLImageElement>('[data-project-fallback]');
  const projectView=$<HTMLElement>('[data-project-display]');
  const photoButton=$<HTMLButtonElement>('[data-project-photo]'),liveButton=$<HTMLButtonElement>('[data-project-live]');
  let projectDisplay:'photo'|'live'='photo';
  let lastPreviewSector='';
  function setProjectDisplay(next:'photo'|'live'){
    projectDisplay=next;projectView.dataset.projectDisplay=next;
    photoButton.setAttribute('aria-pressed',String(next==='photo'));liveButton.setAttribute('aria-pressed',String(next==='live'));
    if(next==='photo'){projectCanvas.dataset.ready='false';stage?.setProjectPreview(null);}
    updateCardPreview();
  }
  photoButton.addEventListener('click',()=>setProjectDisplay('photo'));
  liveButton.addEventListener('click',()=>setProjectDisplay('live'));
  function updateCardPreview(){
    const z=activeProjectZone(),r=projectCanvas.getBoundingClientRect();
    const sector=selectedSector(store.get().mode,store.get().origin,z);
    if(lastPreviewSector!==sector.id){lastPreviewSector=sector.id;projectCanvas.dataset.ready='false';projectFallback.src='/media/services/'+sector.id+'.jpg';projectFallback.alt='Imagem conceitual · '+sector.label;$('[data-live-zone]').textContent=sector.label;}
    if(projectDisplay==='photo')$('[data-live-array]').textContent='Imagem conceitual · explore o modelo 3D';
    previewActive=!portfolioOpen&&!inspecting&&r.bottom>innerHeight*.02&&r.top<innerHeight*.98&&r.width>1&&r.height>1&&!goldenEarth.visible;
    liveButton.disabled=liteMode;
    if(!stage||liteMode||!previewActive||projectDisplay==='photo'){stage?.setProjectPreview(null);if(liteMode)projectCanvas.dataset.ready='false';return;}
    const n=estimateSolar(store.get().capacityKWp).panelCount;
    stage.setProjectPreview({canvas:projectCanvas,zone:z,count:n,variant:sector.id,dimensionable:isDimensionable(z),onResult:(shown,maximum)=>{$('[data-live-array]').textContent=maximum?formatNumber(shown)+' de '+formatNumber(maximum)+' módulos visíveis'+(n>maximum?' · limite da maquete':''):'Cenário de referência';}});
  }
  const projectResize=new ResizeObserver(()=>updateCardPreview());projectResize.observe(projectCard);
  const projectIntersection=new IntersectionObserver(()=>updateCardPreview());projectIntersection.observe(projectCard);
  const activeProjectZone=()=>projectZone(store.get().mode,store.get().origin);
  function updateProjectGeometry(z:ZoneId|null){
    if(!stage||liteMode)return;
    const estimate=estimateSolar(store.get().capacityKWp);
    const r=stage.setProjectCapacity(z&&isDimensionable(z)?z:null,estimate.panelCount);
    const text=r.maximum?formatNumber(r.shown)+' de '+formatNumber(r.maximum)+' módulos visíveis'+(estimate.panelCount>r.maximum?' · limite físico da maquete':''):'Cenário ilustrativo · dimensionamento de referência';
    $('[data-live-array]').textContent=text; $('[data-insp-array]').textContent=text;
  }
  function shownFromState(): number { return modulesShownFor(estimateSolar(industrialKWp).panelCount, layout).shown; }
  function applyFilm(f: FilmFrame) {
    if(portfolioOpen)return;
    if (!stage || !rig || inspecting || liteMode) {updateCardPreview();return;}
    const finale=goldenEarth.visible&&!opts.reducedMotion?goldenEarth.progress:0;
    const finaleFrame=finaleAt(finale);
    stage.setEarthFinale(finale);
    if(earthCovered&&world.dataset.state==='live'){earthWorldPaused=true;stage.setActive(false);return;}
    stage.setActive(!document.hidden);
    const sceneT=galleryBackgroundTime(f.ts);
    if(goldenEarth.visible)stage.setProjectPreview(null);else updateCardPreview();
    rig.sample(sceneT, stage.aspect, pose);
    const ci=industrialCinemaAt(sceneT,opts.reducedMotion);
    if(ci.camera>0){
      const portrait=stage.aspect<.9, p=ci.progress, k=ci.camera;
      // Keep advancing the camera through the cutaway, before the interior push.
      const entry=Math.max(0,Math.min(1,(p-.40)/.15)), t=entry*entry*(3-2*entry);
      const x=((portrait?72:79)-35*p)*(1-t)+(-13)*t;
      const y=((portrait?48:36)-14*p)*(1-t)+3.3*t;
      const z=((portrait?112:83)-52*p)*(1-t)+(-5)*t;
      const exit=Math.max(0,Math.min(1,(p-.92)/.08));
      const k2=k*(1-exit*exit);
      pose.eye.x+=(x-pose.eye.x)*k2;pose.eye.y+=(y-pose.eye.y)*k2;pose.eye.z+=(z-pose.eye.z)*k2;
      pose.target.x+=((-6+10*p+20*t)-pose.target.x)*k2;
      pose.target.y+=((4.7-2.5*t)-pose.target.y)*k2;
      pose.target.z+=((-8)-pose.target.z)*k2;
      pose.lens+=((portrait?26:34)-pose.lens)*k2;
      // Follow the warehouse's actual central conductor (world BZ=-8), not an unrelated shot.
      const dive=cinemaOverdriveAt(sceneT,opts.reducedMotion).dive*k2;
      pose.eye.x+=(10.2-pose.eye.x)*dive;pose.eye.y+=(1.08-pose.eye.y)*dive;pose.eye.z+=(-8-pose.eye.z)*dive;
      pose.target.x+=(25-pose.target.x)*dive;pose.target.y+=(1.08-pose.target.y)*dive;pose.target.z+=(-8-pose.target.z)*dive;
      pose.lens+=((portrait?42:52)-pose.lens)*dive;
    }
    if (!opts.reducedMotion) { const breath = cameraBreath(f.ts), calm=1-cinemaOverdriveAt(sceneT).dive; pose.eye.x += breath[0]*calm; pose.eye.y += breath[1]*calm; pose.eye.z += breath[2]*calm; }
    if(finaleFrame.approach>0)stage.sampleEarthFinale(pose,finale);
    stage.setFilmPose(pose.eye, pose.target, pose.lens, f.T);
    if(goldenEarth.visible)goldenEarth.setOrigin(stage.earthFinaleOrigin());
    stage.setCinematicProgress(sceneT);
    const hero = heroFrameAt(f.T, opts.reducedMotion);
    stage.setHeroLettering(letteringPose(hero));
    stage.setExplode(Math.min(1, Math.max(0, f.ts - 2)));
    stage.setHeroPreviewLift(heroPanelFloatAt(f.T, opts.reducedMotion));
    const baseHour=hourAt(sceneT);
    stage.setHourFast(baseHour+(21.1-baseHour)*finaleFrame.night);
    stage.setHeroSunAccent(f.act === 0 && !opts.reducedMotion ? hero.warmth : 0);
    stage.setCityWave(cityWaveAt(f.ts)); stage.setCityBurst(opts.reducedMotion ? 0 : cityBurstAt(f.ts));
    const fl = flowAt(f.ts);
    if (fl.visible !== lastFlowVis) { lastFlowVis = fl.visible; stage.setFlow(fl.visible); }
    // O diretor mantém os cabos acesos com pesos contínuos (CC → inversor → CA).
    // A troca instantânea de setFlowStep causava o 'pisca' na fachada dos prints.
    stage.setNarrativeFlow(f.ts);
    const shown = modulesFollowStateAt(f.ts) && store.get().mode === 'industrial' ? shownFromState() : layout.modules.length;
    if (shown !== lastShown) { lastShown = shown; stage.setModulesShown(shown); }
    // Restore the world to the current reverse-scroll pose before uncovering it.
    if(earthWorldPaused){earthWorldPaused=false;stage.renderNow();}
  }
  document.addEventListener('solar-portfolio-visibility',e=>{portfolioOpen=(e as CustomEvent<boolean>).detail;if(portfolioOpen){miniature?.setVisible(false);stage?.setProjectPreview(null);stage?.setActive(false);}else{paintDom(director.frame);applyFilm(director.frame);}});
  goldenEarth.setCutFrame(()=>{paintDom(director.frame);applyFilm(director.frame);});
  // The cutscene owns its own rAF. Native director scroll/resize events must not
  // submit a second frame while it is locked, even at the return boundary.
  director.subscribe((f) => { if(goldenEarth.locked)return;paintDom(f);applyFilm(f); });

  // ───────── posters por ato (sem WebGL) — mesma cena, mesmos planos
  function swapPoster(act: number) {
    const next = `./renders/act-${act}-1600.webp`, nextP = `./renders/act-${act}-portrait.webp`;
    if (posterImg.getAttribute('src') === next) return;
    posterImg.style.opacity = '0';
    const img = new Image(); img.src = matchMedia('(max-aspect-ratio: 9/10)').matches ? nextP : next;
    img.decode().catch(() => {}).finally(() => { posterSrc.srcset = nextP; posterImg.src = next; posterImg.style.opacity = '1'; });
  }


  // Lâmpadas de descoberta: presas a âncoras WebGL existentes, clicáveis no filme.
  const beaconLayer = document.createElement('div');
  beaconLayer.className = 'light-beacons';
  beaconLayer.setAttribute('role', 'group');
  beaconLayer.setAttribute('aria-label', 'Locais com sistemas solares interativos');
  hsLayer.insertAdjacentElement('afterend', beaconLayer);
  const beaconButtons = new Map<string, HTMLButtonElement>();
  // Original glass bulb: warm internal filament, transparent shell and a machined brass screw base.
  const bulbSvg = (id: string) => `<svg viewBox="0 0 56 72" focusable="false" aria-hidden="true">
    <defs>
      <radialGradient id="glass-${id}" cx=".36" cy=".27" r=".76"><stop stop-color="#fffdf0" stop-opacity=".95"/><stop offset=".36" stop-color="#ffe4a0" stop-opacity=".94"/><stop offset=".76" stop-color="#ffbf39" stop-opacity=".73"/><stop offset="1" stop-color="#b96a13" stop-opacity=".88"/></radialGradient>
      <radialGradient id="core-${id}"><stop stop-color="#fffce1" stop-opacity=".95"/><stop offset=".4" stop-color="#ffcc46" stop-opacity=".6"/><stop offset="1" stop-color="#ffad22" stop-opacity="0"/></radialGradient>
      <linearGradient id="metal-${id}"><stop stop-color="#473b2a"/><stop offset=".2" stop-color="#e4c58a"/><stop offset=".42" stop-color="#fff2c8"/><stop offset=".64" stop-color="#a68c5b"/><stop offset=".86" stop-color="#e1ba69"/><stop offset="1" stop-color="#584322"/></linearGradient>
      <linearGradient id="shine-${id}" x2=".65" y2="1"><stop stop-color="#fff" stop-opacity=".86"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M28 4C15.2 4 5.5 13.9 5.5 26.2c0 9.2 4.9 14.4 11.1 21.3 2.1 2.4 2.9 5 3.1 8.5h16.6c.2-3.5 1-6.1 3.1-8.5 6.2-6.9 11.1-12.1 11.1-21.3C50.5 13.9 40.8 4 28 4Z" fill="url(#glass-${id})" stroke="#fff2c4" stroke-width="1.15"/>
    <ellipse cx="28" cy="29" rx="20" ry="24" fill="url(#core-${id})"/>
    <path d="M22 55V36l-5-7 5-3 5 6 5-6 6 3-5 7v19" fill="none" stroke="#9e5c1a" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="M17 29l5-3 5 6 5-6 6 3" fill="none" stroke="#ffffe8" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M13 22c1.3-6.4 5.8-10.6 11.8-12.1" fill="none" stroke="url(#shine-${id})" stroke-width="3.7" stroke-linecap="round"/>
    <rect x="18.8" y="55" width="18.4" height="11" rx="2.2" fill="url(#metal-${id})" stroke="#7c6239" stroke-width=".7"/>
    <path d="M19.5 58.6l17-1.5M19.5 62.1l17-1.5M20.8 65l14.5-1.3" stroke="#72562e" stroke-width="1.05" stroke-linecap="round"/>
    <path d="M23 66h10l-2.3 4h-5.4Z" fill="#8d7548" stroke="#f2d69a" stroke-width=".5"/>
  </svg>`;
  for (const beacon of LIGHT_BEACONS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'light-beacon'; b.hidden = true; b.tabIndex = -1;
    b.dataset.beacon = beacon.id;
    b.setAttribute('aria-label', `Explorar: ${beacon.label}`);
    b.title = `Explorar ${beacon.label}`;
    const emblem = document.createElement('span'); emblem.className = 'beacon-emblem'; emblem.innerHTML = bulbSvg(beacon.id);
    const tip = document.createElement('span'); tip.className = 'beacon-label'; tip.textContent = beacon.label;
    b.append(emblem, tip);
    b.addEventListener('click', (event) => {
      event.preventDefault(); event.stopPropagation();
      lastEnter = b;
      void enterInspect(beacon.focus, beacon.zone);
    });
    beaconLayer.append(b); beaconButtons.set(beacon.id, b);
  }
  let revealedThrough = 0;
  function onBeaconProject(list: ProjectedBeacon[]) {
    revealedThrough = discoveredThrough(revealedThrough,director.frame.T);
    const candidates = !heroBlocksIndustrialBeacon(director.frame.T,opts.reducedMotion?director.frame.T:director.frame.ts) && !inspecting && !liteMode && !previewActive && html.dataset.industrialCinema!=='true' && html.dataset.cinemaAnalytics!=='true' ? list.filter(p => (p.id!=='empresa'||!heroBlocksIndustrialBeacon(director.frame.T,opts.reducedMotion?director.frame.T:director.frame.ts))&&(html.dataset.serviceGallery!=='true'||['curral','aeroporto','porto'].includes(p.id))&&LIGHT_BEACONS.some(b => b.id===p.id && revealedThrough>=b.from)) : [];
    const layout = layoutBeacons(candidates,canvas.clientWidth,canvas.clientHeight);
    for (const beacon of LIGHT_BEACONS) {
      const button = beaconButtons.get(beacon.id)!;
      const p = layout.find(v => v.id === beacon.id);
      const hidden = !p;
      if (button.hidden !== hidden) { button.hidden = hidden; button.tabIndex = hidden ? -1 : 0; }
      if (p) {
        const transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        if (button.style.transform !== transform) button.style.transform = transform;
        const opacity = p.opacity.toFixed(2), scale = (['curral','aeroporto','porto'].includes(beacon.id)?Math.max(1.03,Math.min(1.35,1.46-p.distance/2200)):Math.max(.72,Math.min(1.15,1.18-p.distance/850))).toFixed(2);
        if (button.style.getPropertyValue('--beacon-opacity') !== opacity) button.style.setProperty('--beacon-opacity',opacity);
        if (button.style.getPropertyValue('--distance-scale') !== scale) button.style.setProperty('--distance-scale',scale);
        const clickable = p.opacity >= .18;
        button.tabIndex = clickable ? 0 : -1;
        button.disabled = !clickable;
      }
    }
  }

  // ───────── hotspots e componentes (modo explorar)
  const hsButtons = new Map<string, HTMLButtonElement>();
  for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hotspot'; b.dataset.hidden = 'true'; b.tabIndex = -1;
    b.setAttribute('aria-label', `Inspecionar: ${h.name}`);
    b.innerHTML = `<span aria-hidden="true"></span><b>${h.name}</b>`; b.dataset.zone = h.zone;
    b.addEventListener('click', () => select(h.id));
    hsLayer.append(b); hsButtons.set(h.id, b);
  }
  function onProject(list: ProjectedHotspot[]) {
    if (!inspecting) return;
    for (const p of list) {
      const b = hsButtons.get(p.id)!;
      b.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      b.dataset.hidden = String(!p.visible || liteMode);
    }
    hsButtons.forEach((b) => { if (b.dataset.zone !== zone) b.dataset.hidden = 'true'; });
  }
  const comp = $('[data-components]');
  for (const h of HOTSPOTS) {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'chip'; c.dataset.hs = h.id; c.setAttribute('aria-pressed', 'false');
    c.textContent = h.name; c.dataset.zone = h.zone;
    c.addEventListener('click', () => (store.get().hotspot === h.id ? select(null) : select(h.id)));
    comp.append(c);
  }
  function select(id: string | null) {
    store.set({ hotspot: id });
    const h = id ? hotspotById(id) : null;
    $$('[data-hs]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.hs === id)));
    hsButtons.forEach((b, k) => b.classList.toggle('is-active', k === id));
    if (!h) { inspector.hidden = true; operationConsole.close(); stage?.setOperationBalance(null);stage?.setEquipmentOperation(null,false); stage?.focusHotspot(null); return; }
    inspected.add(h.id);
    $('[data-insp-index]').textContent = ZONES[h.zone].label;
    $('[data-insp-tag]').textContent = h.tag; $('[data-insp-name]').textContent = h.name;
    $('[data-insp-body]').textContent = h.body; $('[data-insp-safety]').textContent = h.safety ?? '';
    inspector.hidden = false;
    operationOn=true;setFlow(true);
    if (stage && !liteMode) stage.focusHotspot(h.id);
    if(operationKind(h.id,h.flow)==='solar'&&isDimensionable(h.zone)){const mode=quoteModeFor(h.zone);if(store.get().mode!==mode)store.set({mode,monthlyKWh:null,dimensionBy:'power'});updateProjectGeometry(h.zone);}
    renderOperation();
    $('[data-insp-operation]').textContent=h.id.endsWith('_iluminacao')?'Experimente o horário noturno para ver os postes acenderem.':h.flow?'Circuitos próximos destacados: acompanhe os pulsos de energia.':'Componente em foco. Explore o cenário e suas cargas.';
    $<HTMLButtonElement>('[data-insp-night]').hidden=false;
  }
  function renderOperation(){
    const id=store.get().hotspot,h=id?hotspotById(id):null;if(!h)return;
    const kind=operationKind(h.id,h.flow),hour=userHour??stage?.hour??hourAt(director.frame.ts);
    const mode=quoteModeFor(h.zone),state=store.get(),kw=state.mode===mode?state.capacityKWp:MODES[mode].default;
    const op=operationConsole.render(h,kw,hour,operationOn);
    stage?.setOperationBalance({zone:h.zone,id:h.id,kind:op.kind,enabled:operationOn,snapshot:op.snapshot});
    $('[data-insp-live-state]').textContent=operationOn?(op.kind==='solar'||op.kind==='conversion'?(op.snapshot.ac>.001?'Gerando energia · simulação':'Sem geração solar'):op.kind==='lighting'?'Iluminação de demonstração ativa':op.kind==='storage'?(op.snapshot.charge>.001?'Bateria carregando':op.snapshot.discharge>.001?'Bateria fornecendo energia':'Bateria em espera'):op.kind==='structure'||op.kind==='meter'?'Inspeção do componente':'Operação ilustrativa'):'Componente desativado na simulação';
    const button=$<HTMLButtonElement>('[data-insp-run]');button.textContent=operationOn?'Pausar demonstração':'Ativar demonstração';button.setAttribute('aria-pressed',String(operationOn));button.hidden=['structure','meter'].includes(componentKind(h));
    const dimension=$<HTMLElement>('[data-insp-dimension]');dimension.hidden=kind!=='solar';
    if(!dimension.hidden){const est=estimateSolar(kw);$<HTMLInputElement>('[data-insp-power]').value=String(rangeFromPower(mode,kw));$('[data-insp-power-out]').textContent=formatNumber(kw,1)+' kWp';$('[data-insp-yield]').textContent='~'+formatNumber(est.yearlyKWh)+' kWh/ano · '+formatNumber(est.panelCount)+' módulos estimados';}
    stage?.setEquipmentOperation(h.id,operationOn);
  }
  $('[data-insp-run]').addEventListener('click',()=>{operationOn=!operationOn;renderOperation();});
  $('[data-insp-power]').addEventListener('input',()=>{const h=hotspotById(store.get().hotspot??'');if(!h)return;const mode=quoteModeFor(h.zone);store.set({mode,capacityKWp:powerFromRange(mode,Number($<HTMLInputElement>('[data-insp-power]').value)),monthlyKWh:null,dimensionBy:'power',origin:'exploracao:'+h.id});updateProjectGeometry(h.zone);renderOperation();});
  $('[data-insp-night]').addEventListener('click',()=>setHour(20.5,true));
  $('[data-insp-day]').addEventListener('click',()=>setHour(12,true));
  $('[data-insp-quote]').addEventListener('click',()=>{
    const id=store.get().hotspot,h=id?hotspotById(id):null;if(!h)return;
    const mode=quoteModeFor(h.zone);
    store.set({mode,configStep:2,monthlyKWh:null,dimensionBy:'power',origin:'exploracao:'+h.id});
    exitInspect(()=>{projectStation.scrollIntoView({behavior:opts.reducedMotion?'instant':'smooth',block:'start'});});
  });
  $('[data-insp-close]').addEventListener('click', () => { select(null); viewport.focus(); });
  const stepHs = (d: number) => { const list = hotspotsForZone(zone); const i = list.findIndex((h) => h.id === store.get().hotspot); select(list[(i + d + list.length) % list.length].id); };
  $('[data-insp-prev]').addEventListener('click', () => stepHs(-1));
  $('[data-insp-next]').addEventListener('click', () => stepHs(1));

  // ───────── luz (explorar)
  const presets = $('[data-time-presets]');
  for (const p of TIME_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.preset = String(p.hour); b.setAttribute('aria-pressed', 'false');
    b.textContent = p.label; b.title = formatHour(p.hour);
    b.addEventListener('click', () => setHour(p.hour, true));
    presets.append(b);
  }
  function paintHour(h: number) {
    hourOut.textContent = formatHour(h); hourInput.value = String(h);
    hourInput.setAttribute('aria-valuetext', formatHour(h));
    hourInput.style.setProperty('--fill', `${(h / 24) * 100}%`);
    $$('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.preset) - h) < 0.01)));
  }
  function setHour(h: number, animate: boolean) {
    userHour = h; store.set({ hour: h }); paintHour(h);
    if (stage && !liteMode) stage.setHour(h, animate);
    if (liteMode) drawLite();
    renderOperation();
  }
  hourInput.addEventListener('input', () => setHour(Number(hourInput.value), false));
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => stage?.view(b.dataset.view as 'roof')));
  const flowToggle = $('[data-flow-toggle]');
  function setFlow(on: boolean) { flowOn = on; flowToggle.setAttribute('aria-pressed', String(on)); stage?.setFlow(on); if (!on) stage?.setFlowStep(null); }
  flowToggle.addEventListener('click', () => setFlow(!flowOn));

  // ───────── potência ilustrativa ligada à cena (explorar + configurar)
  function paintCapacity() {
    const est = estimateSolar(industrialKWp); const s = modulesShownFor(est.panelCount, layout);
    $('[data-cap-value]').textContent = `${formatNumber(industrialKWp, 0)} kWp`;
    $('[data-cap-modules]').textContent = `${s.shown} de ${layout.modules.length} módulos na cena`;
    const note = $('[data-cap-note]'); note.dataset.exceeds = String(s.exceeds);
    note.textContent = s.exceeds ? `exigiria ~${formatNumber(est.panelCount)} módulos — acima do que esta cobertura comporta (~${formatNumber(layout.modules.length * 0.58, 0)} kWp)` : `${formatNumber(s.occupancy * 100)}% da cobertura · água norte primeiro`;
    capInput.value = String(rangeFromPower('industrial', industrialKWp)); capInput.style.setProperty('--fill', `${capInput.value}%`);
    capInput.setAttribute('aria-valuetext', `${formatNumber(industrialKWp)} kWp, ${s.shown} módulos`);
    if (stage && (inspecting || modulesFollowStateAt(director.frame.ts))) { lastShown = s.shown; stage.setModulesShown(s.shown); }
    if (liteMode && inspecting) drawLite();
  }
  capInput.addEventListener('input', () => { industrialKWp = powerFromRange('industrial', Number(capInput.value)); store.set({ mode: 'industrial', capacityKWp: industrialKWp }); paintCapacity(); });
  store.subscribe((s, changed) => {
    if (s.mode === 'industrial' && (changed.includes('capacityKWp') || changed.includes('mode')) && s.capacityKWp !== industrialKWp) { industrialKWp = s.capacityKWp; paintCapacity(); }
    if(changed.includes('configStep')&&!inspecting){setProjectDisplay(s.configStep===2?'live':'photo');}
    if (changed.includes('mode') || changed.includes('capacityKWp') || changed.includes('origin')) {if(inspecting){updateProjectGeometry(zone);renderOperation();}else {updateCardPreview();applyFilm(director.frame);}}
  });

  // ───────── modo leve 2.5D (explorar sem WebGL)
  const liteToggle = $('[data-lite-toggle]');
  const liteModeFor: Partial<Record<ZoneId, 'industrial' | 'residencial' | 'usina' | 'carport'>> = { industrial: 'industrial', casa: 'residencial', usina: 'usina', carport: 'carport' };
  function drawLite() {
    const m = liteModeFor[zone]; lite.hidden = !m; if (!m) return; // estádio/curral: o poster do ato (mesma cena) permanece visível
    const s = modulesShownFor(estimateSolar(industrialKWp).panelCount, layout); drawIso(lite, { mode: m, hour: store.get().hour, fillRatio: m === 'industrial' ? s.occupancy : 0.7 });
  }
  function enterLite(reason: string) {
    liteMode = true; projectDisplay='photo';projectView.dataset.projectDisplay='photo';photoButton.setAttribute('aria-pressed','true');liveButton.setAttribute('aria-pressed','false');liveButton.disabled=true;stage?.setProjectPreview(null); projectCanvas.dataset.ready='false'; stage?.setActive(false); world.dataset.state = 'lite'; status.textContent = reason;
    onBeaconProject([]);
    liteToggle.setAttribute('aria-pressed', 'true'); hsButtons.forEach((b) => (b.dataset.hidden = 'true'));
    swapPoster(director.frame.act);
    if (inspecting) drawLite();
  }
  function exitLite() {
    if (!webglAvailable() || params.has('nowebgl')) return;
    liteMode = false; lite.hidden = true; liteToggle.setAttribute('aria-pressed', 'false');
    if (stage) { world.dataset.state = 'live'; stage.setActive(true); status.textContent = statusReady(); if (!inspecting) { lastShown = -1; lastFlowVis = undefined; applyFilm(director.frame); } }
    else void ensureLoaded();
  }
  liteToggle.addEventListener('click', () => (liteMode ? exitLite() : enterLite('modo leve 2.5D')));
  addEventListener('resize', () => { if (liteMode && inspecting) drawLite(); }, { passive: true });
  const statusReady = () => (stage?.stats().quality === 'low' ? 'qualidade econômica · arraste para girar' : 'arraste para girar · Esc volta ao filme');

  // ───────── entrar/sair do modo explorar
  function applyZone(z: ZoneId) {
    zone = z; html.dataset.zone = z;
    $('[data-zone-label]').textContent = ZONES[z].label;
    $$('[data-industrial-only]').forEach((n) => (n.hidden = z !== 'industrial'));
    $$<HTMLButtonElement>('.chip[data-hs]').forEach((c) => (c.hidden = c.dataset.zone !== z));
    hsButtons.forEach((b) => { if (b.dataset.zone !== z) b.dataset.hidden = 'true'; });
  }
  async function enterInspect(focusId?: string, z?: ZoneId) {
    const target = z ?? (focusId ? hotspotById(focusId)?.zone : undefined) ?? zoneForT(director.frame.ts);
    if (inspecting) { if (target !== zone) { select(null); applyZone(target); stage?.setZone(target); stage?.setCityWave(1); if (liteMode) drawLite(); } select(focusId??hotspotsForZone(target)[0]?.id??null); return; }
    await ensureLoaded();
    inspecting = true; stage?.setProjectPreview(null); director.pause(); onBeaconProject([]);
    applyZone(target);
    html.dataset.mode = 'inspect'; panel.hidden = false;
    if (stage && !liteMode) { stage.setExplode(0); stage.setMode('inspect'); stage.setActive(true); stage.setCityPointer(null); stage.setCityWave(1); stage.setZone(target); }
    if (liteMode) drawLite();
    paintHour(userHour ?? hourAt(director.frame.ts)); paintCapacity();
    setFlow(true); // fluxo visível sem clique; o botão só desliga/religa
    stage?.setFlowStep(null); // áreas exploráveis começam com todos os circuitos legíveis, não herdam filtro do filme
    status.textContent = liteMode ? 'modo leve 2.5D' : statusReady();
    if(store.get().origin!=='direct'&&quoteModeFor(target)===store.get().mode)updateProjectGeometry(target);
    select(focusId??hotspotsForZone(target)[0]?.id??null);
    viewport.focus({ preventScroll: true });
  }
  function exitInspect(after?:()=>void) {
    if (!inspecting) return;
    select(null); setFlow(false);stage?.setProjectCapacity(null,0);
    const finish = () => {
      inspecting = false; userHour = null; panel.hidden = true; html.dataset.mode = 'film'; lite.hidden = true;
      hsButtons.forEach((b) => (b.dataset.hidden = 'true'));
      lastShown = -1; lastFlowVis = undefined;
      stage?.setMode('film'); director.resume(); applyFilm(director.frame);
      (lastEnter ?? $('[data-enter-zone]'))?.focus({ preventScroll: true });
      after?.();
    };
    if (stage && rig && !liteMode && !after) {
      rig.sample(director.frame.ts, stage.aspect, pose);
      stage.setHour(hourAt(director.frame.ts), true);
      stage.returnTo(pose.eye.clone(), pose.target.clone(), pose.lens, finish);
    } else finish();
  }
  $$('[data-enter-zone]').forEach((b) => b.addEventListener('click', () => { lastEnter = b; void enterInspect(undefined, b.dataset.enterZone as ZoneId); }));
  // cidade: ponteiro/toque antecipa a luz dos quarteirões próximos (só no filme, durante a cidade)
  let ptrT = 0;
  const cityPtr = (e: PointerEvent) => {
    if (!stage || inspecting || liteMode) return; const ts = director.frame.ts;
    if (ts < 4.75 || ts > 6.05) { stage.setCityPointer(null); return; }
    stage.setCityPointer(e.clientX, e.clientY); clearTimeout(ptrT);
    if (e.pointerType !== 'mouse') ptrT = window.setTimeout(() => stage?.setCityPointer(null), 1600);
  };
  addEventListener('pointermove', cityPtr, { passive: true }); addEventListener('pointerdown', cityPtr, { passive: true });
  // clique direto num lugar do filme (casa, estádio, carport, posto, usina, curral, galpão) → mesma exploração completa
  const interactive = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('a,button,input,textarea,select,label,summary,dialog,[data-inspect],[data-hero-panel-hit],[data-service-deck],[data-project-reel],.live-project-preview,.service-mini-host,[data-cinema-reactive-title],[data-ge-drag]');
  // Livre para orbitar no filme: mouse arrasta em qualquer direção, dedo desliza horizontalmente.
  // O eixo vertical do toque continua pertencendo ao scroll nativo; nenhum botão ou mudança de capítulo.
  let filmGesture: {id:number; x:number; y:number; startX:number; startY:number; dragging:boolean; touch:boolean} | null = null;
  let ignoreClickUntil = 0;
  addEventListener('pointerdown', (e) => {
    if (!stage || inspecting || liteMode || goldenEarth.visible || stage.returning || finaleGate.visible || !e.isPrimary || e.button!==0 || interactive(e.target)) return;
    filmGesture = {id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,dragging:false,touch:e.pointerType==='touch'};
  }, {passive:true});
  addEventListener('pointermove', (e) => {
    const g = filmGesture;
    if (!g || g.id!==e.pointerId || !stage || inspecting || liteMode) return;
    if(goldenEarth.visible||finaleGate.visible){endFilmOrbit();return;}
    const dx=e.clientX-g.x, dy=e.clientY-g.y;
    const totalX=e.clientX-g.startX, totalY=e.clientY-g.startY;
    if (!g.dragging) {
      if (Math.hypot(totalX,totalY)<7) return;
      if (g.touch && Math.abs(totalY)>Math.abs(totalX)*.8) { filmGesture=null; return; }
      g.dragging=true; stage.setFilmOrbitDragging(true); html.dataset.filmOrbitDragging='true';
    }
    if (e.cancelable) e.preventDefault();
    stage.orbitFilm(dx,dy); g.x=e.clientX; g.y=e.clientY;
  }, {passive:false});
  const endFilmOrbit = (e?: PointerEvent) => {
    if (!filmGesture || (e && filmGesture.id!==e.pointerId)) return;
    if (filmGesture.dragging) ignoreClickUntil=performance.now()+350;
    filmGesture=null; stage?.setFilmOrbitDragging(false); delete html.dataset.filmOrbitDragging;
  };
  addEventListener('pointerup',endFilmOrbit,{passive:true});
  addEventListener('pointercancel',endFilmOrbit,{passive:true});
  addEventListener('blur',()=>endFilmOrbit());
  addEventListener('click',(e)=>{if(performance.now()<ignoreClickUntil && !interactive(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);

  let hoverT = 0;
  addEventListener('pointermove', (e) => {
    if (!stage || inspecting || liteMode || filmGesture?.dragging || e.pointerType !== 'mouse' || performance.now() - hoverT < 120) return; hoverT = performance.now();
    const z = interactive(e.target) ? null : stage.pickZone(e.clientX, e.clientY); html.dataset.hoverZone = z ?? '';
  }, { passive: true });
  addEventListener('click', (e) => {
    if (!stage || inspecting || liteMode || goldenEarth.visible || finaleGate.visible || performance.now()<ignoreClickUntil || interactive(e.target) || (e as PointerEvent).pointerType === 'touch') return; // no toque, os botões do texto (evita entrar sem querer ao rolar)
    const z = stage.pickZone(e.clientX, e.clientY); if (z) { lastEnter = null; void enterInspect(undefined, z); }
  });
  document.documentElement.addEventListener('pointerleave', () => stage?.setCityPointer(null));
  $('[data-exit-inspect]').addEventListener('click',()=>exitInspect());
  document.addEventListener('keydown', (e) => {
    if (!inspecting || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { if (!inspector.hidden) select(null); else exitInspect(); e.preventDefault(); return; }
    if (!stage || liteMode || document.activeElement?.tagName === 'INPUT') return;
    const a = 0.12, k = e.key;
    if (k === 'ArrowLeft') stage.orbitBy(a, 0); else if (k === 'ArrowRight') stage.orbitBy(-a, 0);
    else if (k === 'ArrowUp') stage.orbitBy(0, a * 0.6); else if (k === 'ArrowDown') stage.orbitBy(0, -a * 0.6);
    else if (k === '+' || k === '=') stage.zoomBy(0.85); else if (k === '-' || k === '_') stage.zoomBy(1.18);
    else if (k === 'r' || k === 'R') { select(null); stage.setZone(zone); }
    else return;
    e.preventDefault();
  });

  // ───────── carregamento do mundo WebGL (após o LCP; nunca bloqueia a primeira pintura)
  function ensureLoaded(): Promise<void> {
    if (stage || liteMode) return Promise.resolve();
    if (loading) return loading;
    if (!webglAvailable() || params.has('nowebgl')) { enterLite('sem WebGL · imagens da mesma cena'); return Promise.resolve(); }
    loading = Promise.all([import('../scene/stage.ts'), import('../scene/camera-rig.ts')]).then(([{ createStage }, { createCameraRig, createPose }]) => new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        try {
          pose = createPose();
          rig = createCameraRig();
          stage = createStage({
            canvas, quality: (params.get('q') as 'high' | 'low') || detectQuality(), reducedMotion: opts.reducedMotion, hour: hourAt(director.frame.ts),
            onProject, onBeaconProject, onHeroPanelProject: updatePanelHit, onPick: (id) => { if (inspecting) select(id); },
            onContextLost: () => enterLite('contexto WebGL perdido · imagens da mesma cena'),
            onFirstFrame: () => {
              world.dataset.state = 'live';
              (window as unknown as { __set77: unknown }).__set77 = { stats: () => stage?.stats(), inspected: () => [...inspected], frame: () => ({ ...director.frame }), mode: () => html.dataset.mode, zone: () => zone, lettering: () => stage?.letteringInfo(), camera: () => stage?.camera.position.toArray().map((v) => +v.toFixed(3)) };
              resolve();
            },
          });
          stage.setMode('film');
          lastShown = -1; applyFilm(director.frame);
          document.addEventListener('visibilitychange', () => stage?.setActive(!document.hidden && !liteMode && !portfolioOpen && (!earthCovered || inspecting)));
        } catch (err) { console.warn('[SET77] WebGL indisponível:', err); enterLite('falha no WebGL · imagens da mesma cena'); resolve(); }
      });
    })).catch((err) => { console.warn('[SET77] falha ao carregar a cena 3D:', err); enterLite('falha ao carregar · imagens da mesma cena'); });
    return loading;
  }
  const arm = () => { const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback; if (ric) ric(() => void ensureLoaded(), { timeout: 2200 }); else setTimeout(() => void ensureLoaded(), 900); };
  if (document.readyState === 'complete') arm(); else addEventListener('load', arm, { once: true });
  addEventListener('scroll', () => void ensureLoaded(), { once: true, passive: true });
  $$('[data-load-scene]').forEach((a) => a.addEventListener('click', () => void ensureLoaded()));
  if (params.has('lite')) enterLite('modo leve');

  paintHour(hourAt(0)); paintCapacity();
  void ENERGY_FLOW;
  return {
    director,
    ensureLoaded,
    focus(id?: string) { void enterInspect(id); },
    focusZone(z: ZoneId) { void enterInspect(undefined, z); },
    focusProject(){if(store.get().origin==='direct')store.set({origin:'configurator'});void enterInspect(undefined,activeProjectZone());},
    inspected: () => [...inspected],
  };
}
export type Film = ReturnType<typeof initFilm>;
