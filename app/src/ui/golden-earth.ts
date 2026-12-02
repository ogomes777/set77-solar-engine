/** Final cinematic handoff. Scroll controls the story; idle rotation and drag are additive.
 * NASA Blue Marble and Black Marble satellite-derived equirectangular textures,
 * locally hosted. Gold illumination and energy trails are artistic, not live data. */
import type { EarthCinema } from '../scene/golden-earth-cinema.ts';
import { cinemaPointerAt } from '../experience/industrial-cinema.ts';
import { EARTH_GOLD } from '../experience/golden-earth-palette.ts';
import { finaleAt } from '../experience/golden-earth-finale.ts';
import { EARTH_CUT_START, EARTH_CUT_END, EARTH_CUT_DURATION, earthCutAt, earthCutDirection, type EarthCutDirection } from '../experience/earth-cutscene.ts';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
// Fast emergence, smooth deceleration; no second camera move after the release.
const settle=(v:number)=>{const t=clamp(v);return 1-Math.pow(1-t,3);};
export function goldenEarthAt(progress:number,reduced=false){
  const p=reduced?1:clamp(Number.isFinite(progress)?progress:0);
  return {progress:p,longitude:-48+360*settle((p-.43)/.57),light:smooth((p-.44)/.35),scale:.13+.87*settle((p-.42)/.22),
    background:smooth((p-.38)/.21),first:smooth((p-.42)/.12),second:smooth((p-.445)/.13),
    sweep:150-200*smooth((p-.54)/.12),art:smooth((p-.40)/.23),
    transfer:smooth((p-.37)/.06)*(1-smooth((p-.68)/.20)),reveal:smooth((p-.42)/.21),...finaleAt(p)};
}
export type EarthFrame=ReturnType<typeof goldenEarthAt>;
export function createGoldenEarth(root:HTMLElement,reduced:boolean){
  root.style.setProperty('--earth-gold',EARTH_GOLD.gold);
  root.style.setProperty('--earth-deep',EARTH_GOLD.deep);
  root.style.setProperty('--earth-hot',EARTH_GOLD.hot);
  root.style.setProperty('--earth-white',EARTH_GOLD.white);
  const canvas=root.querySelector<HTMLCanvasElement>('[data-ge-canvas]')!;
  const stage=root.querySelector<HTMLElement>('.golden-earth-stage')!;
  const drag=root.querySelector<HTMLElement>('[data-ge-drag]')!;
  const title=root.querySelector<HTMLElement>('[data-cinema-reactive-title]')!;
  let cinema:EarthCinema|null=null,loading=false,visible=false,lastProgress=0;
  let offset=0,tilt=0,velocity=0,clock=0,raf=0,lastTick=0,lastScroll=0,activePointer:number|null=null,px=0,py=0,pt=0;
  let origin={x:0,y:0},renderRaf=0,lastRendered=false;
  let cut: {direction:EarthCutDirection;start:number;progress:number;anchor:number;last:number}|null=null,cutRaf=0,previousRaw:number|null=null;
  let onCutFrame:()=>void=()=>{};
  const html=document.documentElement;
  const scrollFor=(p:number)=>{const r=root.getBoundingClientRect();return scrollY+r.top+p*Math.max(1,r.height-(stage.offsetHeight||innerHeight));};
  function moveScroll(p:number){window.scrollTo({top:scrollFor(p),behavior:'auto'});}
  // The native document stays at the entry while the virtual timeline plays.
  // Inertial touch/trackpad or a scrollbar drag cannot move the underlying page.
  addEventListener('scroll',()=>{if(cut&&Math.abs(scrollY-cut.anchor)>2)window.scrollTo({top:cut.anchor,behavior:'auto'});},{passive:true});
  const prevent=(e:Event)=>{if(cut&&e.cancelable)e.preventDefault();};
  const scrollKeys=new Set(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','PageDown','PageUp','Home','End',' ']);
  // Non-passive handlers exist only during the intentional cutscene lock.
  function lockInput(){addEventListener('wheel',prevent,{capture:true,passive:false});addEventListener('touchmove',prevent,{capture:true,passive:false});}
  function unlockInput(){removeEventListener('wheel',prevent,true);removeEventListener('touchmove',prevent,true);}
  addEventListener('keydown',e=>{if(!cut)return;if(e.key==='Escape'){e.preventDefault();finishCut(true);return;}if(scrollKeys.has(e.key))e.preventDefault();},{capture:true});
  function finishCut(complete:boolean){
    if(!cut)return;
    const p=complete?(cut.direction===1?EARTH_CUT_END:EARTH_CUT_START):cut.progress;
    cut=null;unlockInput();if(cutRaf)cancelAnimationFrame(cutRaf);cutRaf=0;
    delete html.dataset.earthCutscene;delete root.dataset.earthCutscene;
    previousRaw=p;moveScroll(p);previousRaw=-root.getBoundingClientRect().top/Math.max(1,root.getBoundingClientRect().height-(stage.offsetHeight||innerHeight));onCutFrame();
  }
  function runCut(now:number){
    cutRaf=0;if(!cut)return;
    try{
      const elapsed=Math.max(0,(now-cut.start)/1000);
      if(elapsed>=EARTH_CUT_DURATION){finishCut(true);return;}
      clock+=Math.min(.06,Math.max(0,(now-cut.last)/1000));cut.last=now;
      cut.progress=earthCutAt(elapsed,cut.direction);
      onCutFrame();
      if(cut)cutRaf=requestAnimationFrame(runCut);
    }catch(err){console.warn('[SET77] cutscene released after error',err);finishCut(false);}
  }
  function startCut(direction:EarthCutDirection){
    if(cut||reduced||!cinema||document.hidden)return;
    const now=performance.now(),progress=direction===1?EARTH_CUT_START:EARTH_CUT_END;
    cut={direction,start:now,last:now,progress,anchor:scrollFor(progress)};
    lockInput();html.dataset.earthCutscene='true';root.dataset.earthCutscene='true';
    if(activePointer!==null){const id=activePointer;activePointer=null;if(drag.hasPointerCapture(id))drag.releasePointerCapture(id);}
    velocity=0;stop();moveScroll(cut.progress);cut.anchor=scrollY;cutRaf=requestAnimationFrame(runCut);
  }
  addEventListener('pagehide',()=>finishCut(false));
  const low=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  function render(){if(renderRaf||!cinema||!visible||document.hidden)return;renderRaf=requestAnimationFrame(()=>{renderRaf=0;if(!visible||!cinema||document.hidden)return;const f=goldenEarthAt(lastProgress,reduced);if(f.progress<.372&&!lastRendered)return;cinema.paint(f,offset,tilt,clock,origin);lastRendered=f.progress>=.372;});}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;if(renderRaf)cancelAnimationFrame(renderRaf);renderRaf=0;}
  function tick(now:number){
    raf=0;if(cut||!visible||document.hidden||reduced||!cinema)return;
    const dt=lastTick?Math.min(.06,(now-lastTick)/1000):0;
    if(!low||!lastTick||now-lastTick>=29){
      lastTick=now;clock+=dt;
      if(activePointer===null){
        if(Math.abs(velocity)>.2){offset+=velocity*dt;velocity*=Math.exp(-dt*3.4);}
        if(!cut&&now-lastScroll>180&&lastProgress>.50)offset+=dt*7;
      }
      offset=((offset%360)+360)%360;render();
    }
    raf=requestAnimationFrame(tick);
  }
  function wake(){if(!cut&&!raf&&visible&&!reduced&&cinema&&!document.hidden)raf=requestAnimationFrame(tick);}
  drag.addEventListener('pointerdown',e=>{
    if(cut||reduced||!visible||lastProgress<.52||activePointer!==null||e.button!==0)return;
    activePointer=e.pointerId;px=e.clientX;py=e.clientY;pt=performance.now();velocity=0;drag.setPointerCapture(e.pointerId);wake();
  });
  drag.addEventListener('pointermove',e=>{
    if(e.pointerId!==activePointer)return;
    const now=performance.now(),dx=e.clientX-px,dy=e.clientY-py,step=dx*.45;
    offset+=step;velocity=Math.max(-170,Math.min(170,step/Math.max(.016,(now-pt)/1000)));
    if(e.pointerType==='mouse')tilt=Math.max(-30,Math.min(30,tilt+dy*.20));
    px=e.clientX;py=e.clientY;pt=now;render();
  });
  function endDrag(e:PointerEvent){if(e.pointerId===activePointer){activePointer=null;if(e.type==='pointercancel'||performance.now()-pt>100)velocity=0;}}
  drag.addEventListener('pointerup',endDrag);drag.addEventListener('pointercancel',endDrag);drag.addEventListener('lostpointercapture',endDrag);
  drag.addEventListener('keydown',e=>{if(cut||reduced||!visible||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')offset+=e.key==='ArrowLeft'?-15:15;else tilt=Math.max(-30,Math.min(30,tilt+(e.key==='ArrowUp'?-10:10)));render();});
  const clearTitle=()=>{title.dataset.lit='false';};
  const moveTitle=(x:number,y:number)=>{if(reduced||title.dataset.active!=='true')return;const rect=title.getBoundingClientRect();const p=cinemaPointerAt(x-rect.left,y-rect.top,rect.width,rect.height);title.style.setProperty('--title-x',p.x.toFixed(2)+'%');title.style.setProperty('--title-y',p.y.toFixed(2)+'%');title.dataset.lit='true';};
  title.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moveTitle(e.clientX,e.clientY);},{passive:true});
  const touchTitle=(e:TouchEvent)=>{const t=e.touches[0];if(t)moveTitle(t.clientX,t.clientY);};
  title.addEventListener('touchstart',touchTitle,{passive:true});title.addEventListener('touchmove',touchTitle,{passive:true});title.addEventListener('pointerleave',clearTitle);title.addEventListener('touchend',clearTitle);title.addEventListener('touchcancel',clearTitle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(cut)finishCut(true);stop();}else wake();});
  function load(){
    if(loading||cinema)return;loading=true;
    import('../scene/golden-earth-cinema.ts').then(async ({createEarthCinema})=>{
      const next=await createEarthCinema(canvas);
      cinema=next;
      if(visible){draw(lastProgress);wake();onCutFrame();}
    }).catch(err=>{root.dataset.earthFallback='true';console.warn('[SET77] Golden Earth WebGL fallback:',err);});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.dataset.earthFallback='true';cinema=null;if(cut)finishCut(false);stop();},{once:true});
  }
  function draw(progress:number){
    if(Math.abs(lastProgress-progress)>.0001)lastScroll=performance.now();
    lastProgress=progress;const f=goldenEarthAt(progress,reduced);
    root.style.setProperty('--earth-bg',String(f.background));
    root.style.setProperty('--earth-first',String(f.first));
    root.style.setProperty('--earth-second',String(f.second));
    root.style.setProperty('--earth-sweep',f.sweep.toFixed(1)+'%');
    root.dataset.earthGlow=String(!cut&&f.progress>=.68&&f.second>.99&&visible&&!reduced);
    root.style.setProperty('--earth-scale',String(f.scale));
    root.style.setProperty('--earth-art',String(f.art));
    title.dataset.active=String(!cut&&!reduced&&f.second>.25&&visible);
    if(title.dataset.active!=='true')clearTitle();
    root.dataset.earthInteractive=String(!cut&&!reduced&&f.reveal>.18&&visible);
    // While locked, the film callback sets the pole projection first, then draws once.
    render();wake();
  }
  function paint(enabled:boolean,allowAuto=false){
    if(!enabled){if(cut)finishCut(false);visible=false;previousRaw=null;stop();root.dataset.earthPin='start';root.dataset.earthInteractive='false';title.dataset.active='false';clearTitle();return false;}
    let r=root.getBoundingClientRect();const h=stage.offsetHeight||window.innerHeight;
    if(r.top<window.innerHeight*5&&r.bottom>0)load();
    const raw=-r.top/Math.max(1,r.height-h);
    if(allowAuto&&!reduced&&cinema&&!cut){
      const direction=earthCutDirection(previousRaw,raw);
      previousRaw=raw;
      if(direction&&raw>=-.01&&raw<=1.01){startCut(direction);r=root.getBoundingClientRect();}
    }else if(!allowAuto){previousRaw=null;}
    const pinned=cut!==null||(r.top<=1&&r.bottom>=h-1);
    const pin=pinned?'fixed':r.top>0?'start':'end';
    if(root.dataset.earthPin!==pin)root.dataset.earthPin=pin;
    visible=cut!==null||(r.bottom>0&&r.top<window.innerHeight);
    if(!visible){stop();root.dataset.earthInteractive='false';title.dataset.active='false';clearTitle();return false;}
    const p=cut?cut.progress:clamp(-r.top/Math.max(1,r.height-h));draw(p);
    return pinned&&goldenEarthAt(p,reduced).background>=.999;
  }
  return {paint,prewarm:load,setCutFrame(fn:()=>void){onCutFrame=fn;},setOrigin(p:{x:number;y:number}){origin=p;if(visible)render();},get visible(){return visible;},get locked(){return cut!==null;},get progress(){return visible?lastProgress:0;}};
}
