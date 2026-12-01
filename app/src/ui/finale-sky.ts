/** Zênite cloud composition: supplied six transparent WebP sprites; original
 * offscreen-to-offscreen drift and depth units adapted to the SET77 footer.
 * No third-party runtime, no WebGL, no animation loop while outside the footer. */
import { cinemaPointerAt } from "../experience/industrial-cinema.ts";
type Cloud=[number,number,number,number,number?,number?]; // sprite, x, y, width, flip, opacity
const dims:Record<number,[number,number]>={1:[1110,240],2:[350,211],3:[705,369],4:[434,255],6:[1208,246],7:[279,210]};
const desktop:Record<string,Cloud[]>={distance:[[2,.03,.36,11,1,.8],[7,.77,.22,9,0,.75],[4,.89,.4,12,0,.8],[1,.6,.33,18,0,.55],[7,.16,.19,6,1,.5]],horizon:[[3,-.05,.53,33],[6,.16,.67,74],[1,.6,.61,52,1],[4,.86,.53,19,1]],foreground:[[6,.3,.83,72,1],[1,-.2,.88,80],[3,.72,.79,36,1],[7,.06,.74,13],[2,.5,.97,30]]};
const mobile:Record<string,Cloud[]>={distance:[[2,-.12,.22,34,1,.85],[7,.66,.17,22,0,.7],[4,.78,.44,26,0,.8]],horizon:[[3,-.36,.47,78],[6,.04,.56,150],[1,.52,.5,110,1]],foreground:[[6,-.3,.62,160,1],[3,.56,.6,82,1],[1,.2,.74,170],[4,-.2,.86,80],[7,.7,.94,50]]};
// The FAQ clouds occupy the upper part of the same sky, with long,
 // offscreen drift and a soft depth mask rather than section boundaries.
desktop["faq-distance"]=[[2,.05,-.08,18,1,.45],[7,.76,.12,13,0,.58],[4,.49,.42,20,1,.55],[1,.83,.54,35,0,.55]];
desktop["faq-near"]=[[6,-.32,.72,76,1,.52],[3,.77,.88,41,0,.58],[1,.17,1.04,69,0,.55],[4,-.07,.38,26,1,.35]];
mobile["faq-distance"]=[[2,-.12,-.035,46,1,.45],[7,.73,.38,36,0,.5],[4,.48,.65,42,1,.45]];
mobile["faq-near"]=[[6,-.3,.42,145,1,.42],[1,.2,.78,130,0,.52],[3,.61,1.02,80,1,.5]];
const speed:Record<string,number>={distance:.32,horizon:.55,foreground:.95,"faq-distance":.28,"faq-near":.46};
export function cloudDrift(width:number,height:number,mobile:boolean,spec:Cloud,layer:string){
 const unit=(mobile?Math.max(width,height*.62):Math.min(width,height*1.9))/100;
 const [id,x,y,size]=spec,w=size*unit,h=w*dims[id][1]/dims[id][0],from=-w-90,travel=width+w+180;
 const duration=travel/(speed[layer]*unit),phase=((((x*width-from)/travel)%1)+1)%1;
 return {w,h,from,to:from+travel,top:y*height-h/2,duration,delay:-phase*duration,x:x*width};
}
export function createFinaleSky(root:HTMLElement,reduced:boolean){
 const scene=root.querySelector<HTMLElement>('[data-sf-scene]')!;
 const faq=root.querySelector<HTMLElement>('[data-final-faq]')!;
 const atmosphere=root.querySelector<HTMLElement>('[data-sf-atmosphere]')!;
 const layers=[...root.querySelectorAll<HTMLElement>('[data-sf-depth]')];
 const property=scene.querySelector<HTMLElement>('[data-sf-property]')!;
 const night=scene.querySelector<HTMLImageElement>('[data-sf-night]')!;
 const day=scene.querySelector<HTMLImageElement>('[data-sf-day]')!;
 const buttons=[...scene.querySelectorAll<HTMLButtonElement>('[data-sf-theme]')];
 const pending=new Map<string,HTMLImageElement>();
 // Prewarm the exact same local images used by the responsive cloud layers.
 for(const path of ['/media/finale/mansion-day.webp','/media/finale/mansion-night.webp',...[1,2,3,4,6,7].map(n=>'/media/finale/nuvem-'+n+'.webp')]){
   const img=new Image();img.decoding='async';img.src=path;pending.set(path,img);
 }
 let active=false,raf=0,x=0,y=0,tx=0,ty=0,themeRequest=0;
 const layoutKeys=new WeakMap<HTMLElement,string>();
 function position(){
   if(!root.clientWidth||!atmosphere.clientHeight)return;
   const origin=atmosphere.getBoundingClientRect().top;
   const sceneY=scene.getBoundingClientRect().top-origin,faqY=faq.getBoundingClientRect().top-origin;
   atmosphere.style.setProperty('--sf-faq-center',(faqY+faq.clientHeight*.42)+'px');
   atmosphere.style.setProperty('--sf-scene-center',(sceneY+scene.clientHeight*.55)+'px');
   atmosphere.style.setProperty('--sf-sun-y',(sceneY+scene.clientHeight*.16)+'px');
   for(const container of atmosphere.querySelectorAll<HTMLElement>('[data-sf-clouds]')){
     const kind=container.dataset.sfClouds!,inFaq=kind.startsWith('faq-'),host=inFaq?faq:scene;
     const w=host.clientWidth,h=host.clientHeight,small=w<=760;
     if(!w||!h)continue;
     // One global coordinate space: clouds can cross either content boundary
     // without clipping, and an open FAQ only repositions the existing sprites.
     const y0=inFaq?faqY:sceneY;
     const layoutH=inFaq?Math.max(600,innerHeight):h,key=w+'x'+layoutH;
     const specs=(small?mobile:desktop)[kind];
     if(layoutKeys.get(container)===key){
       container.querySelectorAll<HTMLElement>('.sf-cloud').forEach(el=>{el.style.top=(y0+Number(el.dataset.cy)*h-Number(el.dataset.ch)/2)+'px';});
       continue;
     }
     layoutKeys.set(container,key);container.querySelectorAll('.sf-cloud').forEach(el=>el.remove());
     for(const spec of specs){
       const [id,,cy,,flip,opacity]=spec,c=cloudDrift(w,layoutH,small,spec,kind);
       const el=document.createElement('div');el.className='sf-cloud'+(flip?' sf-cloud-flip':'');el.style.opacity=String(opacity??1);
       el.dataset.cy=String(cy);el.dataset.ch=String(c.h);
       const img=document.createElement('img');img.src='/media/finale/nuvem-'+id+'.webp';img.alt='';img.decoding='async';img.draggable=false;el.append(img);
       el.style.cssText+=';width:'+c.w+'px;height:'+c.h+'px;top:'+(y0+cy*h-c.h/2)+'px;--from:'+c.from+'px;--to:'+c.to+'px;--duration:'+c.duration+'s;--delay:'+c.delay+'s;--initial:'+c.x+'px;';
       container.append(el);
     }
   }
 }
 function tick(){
   raf=0;if(!active||reduced)return;
   x+=(tx-x)*.09;y+=(ty-y)*.09;
   for(const layer of layers){const depth=Number(layer.dataset.sfDepth);if(layer===property){layer.style.transform='translate3d('+(x*64).toFixed(2)+'px,'+(y*38).toFixed(2)+'px,0)';layer.style.setProperty('--sf-tilt-x',(-y*3.2).toFixed(2)+'deg');layer.style.setProperty('--sf-tilt-y',(x*4.8).toFixed(2)+'deg');}else layer.style.transform='translate3d('+(-x*26*depth).toFixed(2)+'px,'+(-y*14*depth).toFixed(2)+'px,0)';}
   if(Math.abs(tx-x)+Math.abs(ty-y)>.001)raf=requestAnimationFrame(tick);
 }
 function wake(){if(!raf&&active&&!reduced)raf=requestAnimationFrame(tick);}
 for(const host of [faq,scene]){
   host.addEventListener('pointermove',e=>{if(reduced)return;const r=host.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));ty=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));wake();},{passive:true});
   host.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
   host.addEventListener('pointercancel',()=>{tx=ty=0;wake();});
   host.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){tx=ty=0;wake();}},{passive:true});
 }
 // The same local refraction lens used by Golden Earth, with passive
 // touch tracking so vertical gestures remain native scrolling.
 const title=faq.querySelector<HTMLElement>('[data-cinema-reactive-title]')!;
 const clearTitle=()=>{title.dataset.lit='false';};
 const moveTitle=(px:number,py:number)=>{if(reduced)return;const r=title.getBoundingClientRect(),p=cinemaPointerAt(px-r.left,py-r.top,r.width,r.height);title.style.setProperty('--title-x',p.x.toFixed(2)+'%');title.style.setProperty('--title-y',p.y.toFixed(2)+'%');title.dataset.lit='true';};
 title.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moveTitle(e.clientX,e.clientY);},{passive:true});
 title.addEventListener('pointerleave',clearTitle);
 for(const type of ['touchstart','touchmove'] as const)title.addEventListener(type,e=>{const t=e.touches[0];if(t)moveTitle(t.clientX,t.clientY);},{passive:true});
 title.addEventListener('touchend',clearTitle);title.addEventListener('touchcancel',clearTitle);
 // Real mouse movement opens the hovered question. Do not respond to
 // synthetic pointerenter from layout changes; touch/keyboard retain the
 // native details toggle, so a swipe never accidentally opens a question.
 const questions=faq.querySelector<HTMLElement>('.sf-questions')!;
 let lastX=NaN,lastY=NaN;
 questions.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||!matchMedia('(hover: hover)').matches)return;
   if(e.clientX===lastX&&e.clientY===lastY)return;lastX=e.clientX;lastY=e.clientY;
   const row=(e.target as Element).closest<HTMLDetailsElement>('details');
   if(row&&questions.contains(row)&&!row.open)row.open=true;
 },{passive:true});
 questions.addEventListener('pointerleave',()=>{lastX=lastY=NaN;});
 async function setTheme(theme:'day'|'night'){
   const seq=++themeRequest;
   try{await (theme==='night'?night:day).decode();}catch{return;}
   if(seq!==themeRequest)return;
   root.dataset.theme=theme;scene.dataset.theme=theme;
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.sfTheme===theme));
 }
 for(const b of buttons)b.addEventListener('click',()=>{void setTheme(b.dataset.sfTheme==='night'?'night':'day');});
 const visibility=new Map<Element,boolean>();
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){visibility.set(entry.target,entry.isIntersecting);(entry.target as HTMLElement).dataset.visible=String(entry.isIntersecting);}active=[...visibility.values()].some(Boolean);if(active){position();wake();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0.001});
 observer.observe(scene);observer.observe(faq);observer.observe(atmosphere);const footerBrand=root.querySelector<HTMLElement>('.sf-footer-brand');if(footerBrand)observer.observe(footerBrand);const resize=new ResizeObserver(position);resize.observe(scene);resize.observe(faq);resize.observe(root);
 const grain=atmosphere.querySelector<HTMLElement>('.sf-grain')!;const canvas=document.createElement('canvas');canvas.width=canvas.height=160;const ctx=canvas.getContext('2d');
 if(ctx){const pixels=ctx.createImageData(160,160);let seed=7;for(let i=0;i<pixels.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=(seed>>>24);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);grain.style.backgroundImage='url('+canvas.toDataURL('image/png')+')';}
 position();
}
