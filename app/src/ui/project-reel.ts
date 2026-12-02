import { reelGeometry,reelScroll,reelHoverSelection } from '../experience/project-reel.ts';
export function initProjectReel(reduced:boolean){
 const root=document.querySelector<HTMLElement>('[data-project-reel]');if(!root)return;
 const gallery=root.querySelector<HTMLElement>('[data-pr-gallery]')!;
 const caption=root.querySelector<HTMLElement>('[data-pr-caption]')!;
 const more=root.querySelector<HTMLAnchorElement>('[data-pr-more]')!;
 const cards=[...gallery.querySelectorAll<HTMLButtonElement>('[data-pr-index]')];
 if(!cards.length)return;
 let open=-1,hover:number|null=null,raf=0,lastCaption=-2,visible=false;
 let gesture:{id:number;x:number;y:number;index:number;drag:boolean}|null=null;
 let suppressClickUntil=0;
 const clampIndex=(i:number)=>Math.max(0,Math.min(cards.length-1,i));
 let near=true;
 const queue=()=>{if(!raf&&near&&!document.hidden)raf=requestAnimationFrame(paint);};
 function paint(){
   raf=0;
   const r=root!.getBoundingClientRect(),vh=Math.max(1,innerHeight);
   if(r.bottom<=0||r.top>=vh){if(visible){visible=false;resetSelection();root!.dataset.prVisible='false';}return;}
   visible=true;root!.dataset.prVisible='true';
   const f=reelScroll(r.top,r.height,vh,cards.length),focus=hover??(reduced?NaN:f.focus);
   const reveal=reduced?1:f.reveal;
   root!.style.setProperty('--pr-reveal',reveal.toFixed(4));
   root!.style.setProperty('--pr-rise',((1-reveal)*44).toFixed(2)+'px');
   const geometry=reelGeometry(cards.length,gallery.clientWidth,gallery.clientHeight,focus,open);
   for(let i=0;i<cards.length;i++){
     const card=cards[i],g=geometry[i];
     card.style.setProperty('--pr-w',g.width.toFixed(2)+'px');
     card.style.setProperty('--pr-h',g.height.toFixed(2)+'px');
     card.style.setProperty('--pr-dim',String(g.dim));
     card.style.setProperty('--pr-blur',g.blur+'px');
     const entered=Math.max(0,Math.min(1,(reveal-i*.065)/.60));
     card.style.setProperty('--pr-in',entered.toFixed(3));
     card.style.setProperty('--pr-y',((1-entered)*28).toFixed(2)+'px');
     card.setAttribute('aria-pressed',String(g.selected));
   }
   const index=open>=0?open:Number.isFinite(focus)?clampIndex(Math.round(focus)):-1;
   if(index!==lastCaption){lastCaption=index;caption.textContent=index<0?'':cards[index].dataset.prTitle??'';}
   more.hidden=open<0;
   if(open>=0){more.href=cards[open].dataset.prLink??'#configurar';more.setAttribute('aria-label','Saiba mais: '+(cards[open].dataset.prTitle??''));}
 }
 function setOpen(index:number){open=index;queue();}
 function resetSelection(){
   const g=gesture;gesture=null;open=-1;hover=null;
   if(g&&gallery.hasPointerCapture(g.id))gallery.releasePointerCapture(g.id);
   queue();
 }
 function followCard(index:number){open=reelHoverSelection(open,index);hover=index>=0?index:null;queue();}
 function targetIndex(target:EventTarget|null){
   const el=(target as HTMLElement|null)?.closest?.<HTMLButtonElement>('[data-pr-index]');
   return el&&gallery.contains(el)?Number(el.dataset.prIndex):-1;
 }
 gallery.addEventListener('pointermove',e=>{
   const g=gesture;
   if(g&&e.pointerId===g.id){
     const dx=e.clientX-g.x,dy=e.clientY-g.y;
     if(!g.drag&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.3){
       g.drag=true;gallery.setPointerCapture(e.pointerId);
     }
     if(g.drag){open=-1;hover=clampIndex(g.index+Math.round(dx/(gallery.clientWidth/cards.length*.55)));queue();}
     return;
   }
   if(e.pointerType==='mouse'||e.pointerType==='pen'){
     const i=targetIndex(e.target);followCard(i);
   }
 },{passive:true});
 gallery.addEventListener('pointerleave',()=>{if(!gesture){hover=null;queue();}});
 gallery.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const i=targetIndex(e.target);if(i<0)return;
   followCard(i);
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,index:i,drag:false};
 },{passive:true});
 function endGesture(e:PointerEvent,cancelled:boolean){
   const g=gesture;if(!g||g.id!==e.pointerId)return;
   gesture=null;
   if(g.drag){
     suppressClickUntil=performance.now()+350;

   }
   if(gallery.hasPointerCapture(e.pointerId))gallery.releasePointerCapture(e.pointerId);
   if(e.pointerType!=='mouse'||cancelled)hover=null;
   queue();
 }
 // Finish gestures even when released outside before pointer capture.
 window.addEventListener('pointerup',e=>endGesture(e,false),{passive:true});
 window.addEventListener('pointercancel',e=>endGesture(e,true),{passive:true});
 // Do not steal outside interactions or cancel normal navigation.
 document.addEventListener('click',e=>{
   if(open<0&&!gesture)return;
   if(targetIndex(e.target)>=0||more.contains(e.target as Node|null))return;
   resetSelection();
 },{capture:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open>=0)resetSelection();});
 gallery.addEventListener('lostpointercapture',e=>endGesture(e,true));
 gallery.addEventListener('click',e=>{
   if(performance.now()<suppressClickUntil){e.preventDefault();return;}
   const i=targetIndex(e.target);if(i>=0)setOpen(open===i?-1:i);
 });
 gallery.addEventListener('keydown',e=>{
   const i=targetIndex(e.target);if(i<0)return;
   if(e.key==='Escape'){resetSelection();return;}
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();const next=clampIndex(i+(e.key==='ArrowLeft'?-1:1));
   cards[next].focus({preventScroll:true});followCard(next);
 });
 gallery.addEventListener('focusin',e=>{const i=targetIndex(e.target);if(i>=0){followCard(i);}});
 gallery.addEventListener('focusout',e=>{if(!gallery.contains(e.relatedTarget as Node|null)){hover=null;queue();}});
 const viewObserver=new IntersectionObserver(entries=>{near=!!entries[0]?.isIntersecting;if(near)queue();else if(visible){visible=false;root!.dataset.prVisible='false';resetSelection();}},{rootMargin:'20% 0px'});viewObserver.observe(root);
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
 const resize=new ResizeObserver(queue);resize.observe(root);resize.observe(gallery);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else queue();});
 queue();
}
