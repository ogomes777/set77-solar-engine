/** Final cinematic handoff. Scroll controls the story; idle rotation and drag are additive.
 * NASA Blue Marble and Black Marble satellite-derived equirectangular textures,
 * locally hosted. Gold illumination and energy trails are artistic, not live data. */
import type { EarthCinema } from '../scene/golden-earth-cinema.ts';
import { cinemaPointerAt } from '../experience/industrial-cinema.ts';
import { EARTH_GOLD } from '../experience/golden-earth-palette.ts';
import { finaleAt } from '../experience/golden-earth-finale.ts';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export function goldenEarthAt(progress:number,reduced=false){
  const p=reduced?1:clamp(Number.isFinite(progress)?progress:0);
  return {progress:p,longitude:-48+360*smooth((p-.43)/.57),light:smooth((p-.44)/.35),scale:.13+.87*smooth((p-.40)/.25),
    background:smooth((p-.38)/.21),first:smooth((p-.65)/.15),second:smooth((p-.75)/.15),
    sweep:150-200*smooth((p-.85)/.14),art:smooth((p-.40)/.23),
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
  let origin={x:0,y:0};
  const low=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
  function render(){cinema?.paint(goldenEarthAt(lastProgress,reduced),offset,tilt,clock,origin);}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;lastTick=0;}
  function tick(now:number){
    raf=0;if(!visible||document.hidden||reduced||!cinema)return;
    const dt=lastTick?Math.min(.06,(now-lastTick)/1000):0;
    if(!low||!lastTick||now-lastTick>=29){
      lastTick=now;clock+=dt;
      if(activePointer===null){
        if(Math.abs(velocity)>.2){offset+=velocity*dt;velocity*=Math.exp(-dt*3.4);}
        if(now-lastScroll>180&&lastProgress>.50)offset+=dt*7;
      }
      offset=((offset%360)+360)%360;render();
    }
    raf=requestAnimationFrame(tick);
  }
  function wake(){if(!raf&&visible&&!reduced&&cinema&&!document.hidden)raf=requestAnimationFrame(tick);}
  drag.addEventListener('pointerdown',e=>{
    if(reduced||!visible||lastProgress<.52||activePointer!==null||e.button!==0)return;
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
  drag.addEventListener('keydown',e=>{if(reduced||!visible||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')offset+=e.key==='ArrowLeft'?-15:15;else tilt=Math.max(-30,Math.min(30,tilt+(e.key==='ArrowUp'?-10:10)));render();});
  const clearTitle=()=>{title.dataset.lit='false';};
  const moveTitle=(x:number,y:number)=>{if(reduced||title.dataset.active!=='true')return;const rect=title.getBoundingClientRect();const p=cinemaPointerAt(x-rect.left,y-rect.top,rect.width,rect.height);title.style.setProperty('--title-x',p.x.toFixed(2)+'%');title.style.setProperty('--title-y',p.y.toFixed(2)+'%');title.dataset.lit='true';};
  title.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moveTitle(e.clientX,e.clientY);},{passive:true});
  const touchTitle=(e:TouchEvent)=>{const t=e.touches[0];if(t)moveTitle(t.clientX,t.clientY);};
  title.addEventListener('touchstart',touchTitle,{passive:true});title.addEventListener('touchmove',touchTitle,{passive:true});title.addEventListener('pointerleave',clearTitle);title.addEventListener('touchend',clearTitle);title.addEventListener('touchcancel',clearTitle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else wake();});
  function load(){
    if(loading||cinema)return;loading=true;
    import('../scene/golden-earth-cinema.ts').then(async ({createEarthCinema})=>{
      const next=await createEarthCinema(canvas);
      cinema=next;
      if(visible){draw(lastProgress);wake();}
    }).catch(err=>{root.dataset.earthFallback='true';console.warn('[SET77] Golden Earth WebGL fallback:',err);});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.dataset.earthFallback='true';cinema=null;stop();},{once:true});
  }
  function draw(progress:number){
    if(Math.abs(lastProgress-progress)>.0001)lastScroll=performance.now();
    lastProgress=progress;const f=goldenEarthAt(progress,reduced);
    root.style.setProperty('--earth-bg',String(f.background));
    root.style.setProperty('--earth-first',String(f.first));
    root.style.setProperty('--earth-second',String(f.second));
    root.style.setProperty('--earth-sweep',f.sweep.toFixed(1)+'%');
    root.dataset.earthGlow=String(f.second>.99&&visible&&!reduced);
    root.style.setProperty('--earth-scale',String(f.scale));
    root.style.setProperty('--earth-art',String(f.art));
    title.dataset.active=String(!reduced&&f.second>.25&&visible);
    if(title.dataset.active!=='true')clearTitle();
    root.dataset.earthInteractive=String(!reduced&&f.reveal>.18&&visible);
    render();wake();
  }
  function paint(enabled:boolean){
    if(!enabled){visible=false;stop();root.dataset.earthPin='start';root.dataset.earthInteractive='false';title.dataset.active='false';clearTitle();return false;}
    const r=root.getBoundingClientRect(),h=stage.offsetHeight||window.innerHeight;
    if(r.top<window.innerHeight*1.8&&r.bottom>0)load();
    const pinned=r.top<=1&&r.bottom>=h-1;
    const pin=pinned?'fixed':r.top>0?'start':'end';
    if(root.dataset.earthPin!==pin)root.dataset.earthPin=pin;
    visible=r.bottom>0&&r.top<window.innerHeight;
    if(!visible){stop();root.dataset.earthInteractive='false';title.dataset.active='false';clearTitle();return false;}
    const p=clamp(-r.top/Math.max(1,r.height-h));draw(p);
    return pinned&&goldenEarthAt(p,reduced).background>=.999;
  }
  return {paint,setOrigin(p:{x:number;y:number}){origin=p;if(visible)render();},get visible(){return visible;},get progress(){return visible?lastProgress:0;}};
}
