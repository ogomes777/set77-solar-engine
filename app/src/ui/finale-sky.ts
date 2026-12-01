/** Zênite cloud composition: supplied six transparent WebP sprites; original
 * offscreen-to-offscreen drift and depth units adapted to the SET77 footer.
 * No third-party runtime, no WebGL, no animation loop while outside the footer. */
type Cloud=[number,number,number,number,number?,number?]; // sprite, x, y, width, flip, opacity
const dims:Record<number,[number,number]>={1:[1110,240],2:[350,211],3:[705,369],4:[434,255],6:[1208,246],7:[279,210]};
const desktop:Record<string,Cloud[]>={distance:[[2,.03,.36,11,1,.8],[7,.77,.22,9,0,.75],[4,.89,.4,12,0,.8],[1,.6,.33,18,0,.55],[7,.16,.19,6,1,.5]],horizon:[[3,-.05,.53,33],[6,.16,.67,74],[1,.6,.61,52,1],[4,.86,.53,19,1]],foreground:[[6,.3,.83,72,1],[1,-.2,.88,80],[3,.72,.79,36,1],[7,.06,.74,13],[2,.5,.97,30]]};
const mobile:Record<string,Cloud[]>={distance:[[2,-.12,.22,34,1,.85],[7,.66,.17,22,0,.7],[4,.78,.44,26,0,.8]],horizon:[[3,-.36,.47,78],[6,.04,.56,150],[1,.52,.5,110,1]],foreground:[[6,-.3,.62,160,1],[3,.56,.6,82,1],[1,.2,.74,170],[4,-.2,.86,80],[7,.7,.94,50]]};
const speed:Record<string,number>={distance:.32,horizon:.55,foreground:.95};
export function cloudDrift(width:number,height:number,mobile:boolean,spec:Cloud,layer:string){
 const unit=(mobile?Math.max(width,height*.62):Math.min(width,height*1.9))/100;
 const [id,x,y,size]=spec,w=size*unit,h=w*dims[id][1]/dims[id][0],from=-w-90,travel=width+w+180;
 const duration=travel/(speed[layer]*unit),phase=((((x*width-from)/travel)%1)+1)%1;
 return {w,h,from,to:from+travel,top:y*height-h/2,duration,delay:-phase*duration,x:x*width};
}
export function createFinaleSky(root:HTMLElement,reduced:boolean){
 const scene=root.querySelector<HTMLElement>('[data-sf-scene]')!;
 const layers=[...scene.querySelectorAll<HTMLElement>('[data-sf-depth]')];
 const night=scene.querySelector<HTMLImageElement>('[data-sf-night]')!;
 const day=scene.querySelector<HTMLImageElement>('[data-sf-day]')!;
 const buttons=[...scene.querySelectorAll<HTMLButtonElement>('[data-sf-theme]')];
 const pending=new Map<string,HTMLImageElement>();
 // Prewarm the exact same local images used by the responsive cloud layers.
 for(const path of ['/media/finale/mansion-day.webp','/media/finale/mansion-night.webp',...[1,2,3,4,6,7].map(n=>'/media/finale/nuvem-'+n+'.webp')]){
   const img=new Image();img.decoding='async';img.src=path;pending.set(path,img);
 }
 let active=false,raf=0,x=0,y=0,tx=0,ty=0,themeRequest=0,layoutKey='';
 function position(){
   if(!scene.clientWidth||!scene.clientHeight)return;
   const w=scene.clientWidth,h=scene.clientHeight,small=w<=760,key=w+'x'+h;
   if(key===layoutKey)return;layoutKey=key;
   for(const container of scene.querySelectorAll<HTMLElement>('[data-sf-clouds]')){
     const kind=container.dataset.sfClouds!,specs=(small?mobile:desktop)[kind];
     container.querySelectorAll('.sf-cloud').forEach(el=>el.remove());
     for(const spec of specs){
       const [id,,,,flip,opacity]=spec,c=cloudDrift(w,h,small,spec,kind);
       const el=document.createElement('div');el.className='sf-cloud'+(flip?' sf-cloud-flip':'');el.style.opacity=String(opacity??1);
       const img=document.createElement('img');img.src='/media/finale/nuvem-'+id+'.webp';img.alt='';img.decoding='async';img.draggable=false;el.append(img);
       el.style.cssText+=';width:'+c.w+'px;height:'+c.h+'px;top:'+c.top+'px;--from:'+c.from+'px;--to:'+c.to+'px;--duration:'+c.duration+'s;--delay:'+c.delay+'s;--initial:'+c.x+'px;';
       container.append(el);
     }
   }
 }
 function tick(){
   raf=0;if(!active||reduced)return;
   x+=(tx-x)*.09;y+=(ty-y)*.09;
   for(const layer of layers){const depth=Number(layer.dataset.sfDepth);layer.style.transform='translate3d('+(-x*26*depth).toFixed(2)+'px,'+(-y*14*depth).toFixed(2)+'px,0)';}
   if(Math.abs(tx-x)+Math.abs(ty-y)>.001)raf=requestAnimationFrame(tick);
 }
 function wake(){if(!raf&&active&&!reduced)raf=requestAnimationFrame(tick);}
 scene.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced)return;const r=scene.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;wake();},{passive:true});
 scene.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
 async function setTheme(theme:'day'|'night'){
   const seq=++themeRequest;
   try{await (theme==='night'?night:day).decode();}catch{return;}
   if(seq!==themeRequest)return;
   scene.dataset.theme=theme;
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.sfTheme===theme));
 }
 for(const b of buttons)b.addEventListener('click',()=>{void setTheme(b.dataset.sfTheme==='night'?'night':'day');});
 const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;scene.dataset.visible=String(active);if(active){position();wake();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0.01});
 observer.observe(scene);new ResizeObserver(position).observe(scene);
 const grain=scene.querySelector<HTMLElement>('.sf-grain')!;const canvas=document.createElement('canvas');canvas.width=canvas.height=160;const ctx=canvas.getContext('2d');
 if(ctx){const pixels=ctx.createImageData(160,160);let seed=7;for(let i=0;i<pixels.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=(seed>>>24);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);grain.style.backgroundImage='url('+canvas.toDataURL('image/png')+')';}
 position();
}
