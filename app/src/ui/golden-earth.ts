/** Final cinematic handoff. Scroll is the only animation clock.
 * NASA Blue Marble and Black Marble satellite-derived equirectangular textures,
 * locally hosted. Gold illumination and energy trails are artistic, not live data. */
import type { EarthCinema } from '../scene/golden-earth-cinema.ts';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export function goldenEarthAt(progress:number,reduced=false){
  const p=reduced?1:clamp(Number.isFinite(progress)?progress:0);
  return {progress:p,longitude:-48+360*p,light:smooth((p-.24)/.70),scale:.64+.36*smooth((p-.06)/.52),
    background:smooth((p-.02)/.64),first:smooth((p-.38)/.22),second:smooth((p-.52)/.22),
    sweep:150-200*smooth((p-.68)/.30),art:smooth((p-.10)/.37),
    transfer:smooth(p/.12)*(1-smooth((p-.57)/.32)),reveal:smooth((p-.07)/.46)};
}
export type EarthFrame=ReturnType<typeof goldenEarthAt>;
export function createGoldenEarth(root:HTMLElement,reduced:boolean){
  const canvas=root.querySelector<HTMLCanvasElement>('[data-ge-canvas]')!;
  const stage=root.querySelector<HTMLElement>('.golden-earth-stage')!;
  let cinema:EarthCinema|null=null,loading=false,visible=false,lastProgress=0;
  function load(){
    if(loading||cinema)return;loading=true;
    import('../scene/golden-earth-cinema.ts').then(async ({createEarthCinema})=>{
      const next=await createEarthCinema(canvas);
      cinema=next;
      if(visible)draw(lastProgress);
    }).catch(err=>{root.dataset.earthFallback='true';console.warn('[SET77] Golden Earth WebGL fallback:',err);});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.dataset.earthFallback='true';cinema=null;},{once:true});
  }
  function draw(progress:number){
    lastProgress=progress;const f=goldenEarthAt(progress,reduced);
    root.style.setProperty('--earth-bg',String(f.background));
    root.style.setProperty('--earth-first',String(f.first));
    root.style.setProperty('--earth-second',String(f.second));
    root.style.setProperty('--earth-sweep',f.sweep.toFixed(1)+'%');
    root.style.setProperty('--earth-scale',String(f.scale));
    root.style.setProperty('--earth-art',String(f.art));
    cinema?.paint(f);
  }
  function paint(enabled:boolean){
    if(!enabled){visible=false;root.dataset.earthPin='start';return false;}
    const r=root.getBoundingClientRect(),h=stage.offsetHeight||window.innerHeight;
    if(r.top<window.innerHeight*1.8&&r.bottom>0)load();
    const pinned=r.top<=1&&r.bottom>=h-1;
    const pin=pinned?'fixed':r.top>0?'start':'end';
    if(root.dataset.earthPin!==pin)root.dataset.earthPin=pin;
    visible=r.bottom>0&&r.top<window.innerHeight;
    if(!visible)return false;
    const p=clamp(-r.top/Math.max(1,r.height-h));draw(p);
    return pinned&&goldenEarthAt(p,reduced).background>=.999;
  }
  return {paint,get visible(){return visible;}};
}
