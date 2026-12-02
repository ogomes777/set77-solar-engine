/** Same Earth shader, textures and spherical geometry as the finale.
 * Compact editorial globe has no cutscene, no charge and no scroll ownership. */
import {goldenEarthAt} from './golden-earth.ts';
import type {EarthCinema} from '../scene/golden-earth-cinema.ts';
export const projectEarthLongitude=(seconds:number)=>((seconds*12)%360+360)%360;
export function initProjectEarth(reduced:boolean){
 const node=document.querySelector<HTMLCanvasElement>('[data-project-earth]');if(!node)return;
 const canvas:HTMLCanvasElement=node;
 const host=canvas.parentElement!;
 const params=new URLSearchParams(location.search);if(params.has('nowebgl')||params.has('lite'))return;
 let engine:EarthCinema|null=null,loading=false,failed=false,inView=false,raf=0,clock=0,last=0,lastPaint=-Infinity;
 const frame=goldenEarthAt(1);
 const active=()=>inView&&!document.hidden&&document.documentElement.dataset.mode!=='inspect'&&!failed;
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function draw(){if(!engine||!active())return;engine.paint(frame,reduced?0:projectEarthLongitude(clock),0,reduced?0:clock);host.dataset.earthReady='true';}
 function tick(now:number){raf=0;if(!active()||!engine)return;clock+=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;last=now;if(now-lastPaint>=32){draw();lastPaint=now;}if(!reduced)raf=requestAnimationFrame(tick);}
 function wake(){if(!active()){stop();return;}if(!engine){if(loading)return;loading=true;import('../scene/golden-earth-cinema.ts').then(({createEarthCinema})=>createEarthCinema(canvas,true)).then(next=>{engine=next;wake();}).catch(err=>{failed=true;console.warn('[SET77] compact Earth fallback',err);}).finally(()=>{loading=false;});return;}if(reduced){draw();return;}if(!raf){last=0;lastPaint=-Infinity;raf=requestAnimationFrame(tick);}}
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(inView){host.dataset.earthEntered='true';host.closest('.project-intro')?.setAttribute('data-project-entered','true');}wake();});observer.observe(host);
 new ResizeObserver(()=>{if(engine&&active())draw();}).observe(host);
 document.addEventListener('visibilitychange',wake);
 new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;engine=null;delete host.dataset.earthReady;stop();},{once:true});
}

// The title reveal is independent of WebGL availability and remains accessible.
