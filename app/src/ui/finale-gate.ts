/** Optional epilogue. Its hidden state removes every pixel from the scroll range.
 * The user explicitly opens it; returning to the globe closes it again. */
import { EARTH_CUT_END } from '../experience/earth-cutscene.ts';
export function createFinaleGate(reduced:boolean){
 const earth=document.querySelector<HTMLElement>('[data-golden-earth]')!;
 const stage=earth.querySelector<HTMLElement>('.golden-earth-stage')!;
 const button=earth.querySelector<HTMLButtonElement>('[data-final-gate]')!;
 const extra=document.querySelector<HTMLElement>('[data-final-extra]')!;
 const faq=extra.querySelector<HTMLElement>('[data-final-faq]')!;
 let opened=false,entering=false,visible=false,covered=false,ready=false;
 let sky:Promise<unknown>|null=null;
 function prewarm(){
   if(!sky)sky=import('./finale-sky.ts').then(m=>m.createFinaleSky(extra,reduced)).catch(err=>{sky=null;console.warn('[SET77] finale sky:',err);});
 }
 function close(){
   opened=false;entering=false;extra.hidden=true;button.setAttribute('aria-expanded','false');
   document.documentElement.dataset.finaleExtra='false';
 }
 button.addEventListener('click',()=>{
   if(!ready||entering)return;
   opened=true;entering=true;extra.hidden=false;button.setAttribute('aria-expanded','true');
   // The opening scroll moves through the continuous black-to-blue sky,
   // never a separate full-screen overlay or a hard section edge.
   prewarm();
   requestAnimationFrame(()=>{
     faq.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
     // Set focus without moving the scroll a second time.
     faq.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
   });
   // The crossing is a normal native scroll. A timeout only clears the
   // re-close guard if the smooth movement was interrupted.
   window.setTimeout(()=>{entering=false;},1200);
 });
 function update(progress:number,earthVisible:boolean,locked:boolean,film:boolean){
   const bottom=earth.getBoundingClientRect().bottom,h=stage.offsetHeight||innerHeight;
   if(opened&&entering&&extra.getBoundingClientRect().top<=2)entering=false;
   if(opened&&!entering&&bottom>=h-1&&!locked)close();
   const r=extra.getBoundingClientRect();
   visible=film&&opened&&r.top<innerHeight&&r.bottom>0;
   covered=visible&&bottom<=h+1;
   ready=film&&!locked&&earthVisible&&(reduced||progress>=EARTH_CUT_END-.008);
   button.hidden=!ready;button.disabled=!ready;button.setAttribute('aria-expanded',String(opened));
   document.documentElement.dataset.finaleExtra=String(visible);
   if(ready)prewarm();
 }
 return {update,get visible(){return visible;},get covered(){return covered;}};
}
