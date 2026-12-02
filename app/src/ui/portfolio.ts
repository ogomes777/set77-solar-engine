/** Lazy full-screen portfolio. The underlying film stays at the same scroll position. */
import type { mountInfinitePortfolio } from './infinite-portfolio.ts';
export function initPortfolio(reduced:boolean){
 const trigger=document.querySelector<HTMLButtonElement>('[data-ip-open]'),dialogNode=document.querySelector<HTMLDialogElement>('[data-ip-dialog]');
 if(!trigger||!dialogNode)return;
 const dialog:HTMLDialogElement=dialogNode;
 const canvas=dialog.querySelector<HTMLCanvasElement>('[data-ip-canvas]')!,loading=dialog.querySelector<HTMLElement>('[data-ip-loading]')!;
 let engine:ReturnType<typeof mountInfinitePortfolio>|undefined,epoch=0,closing=false,oldOverflow='',closeTimer=0;
 const restore=()=>{engine?.stop();document.documentElement.style.overflow=oldOverflow;dialog.dataset.active='false';closing=false;document.dispatchEvent(new CustomEvent('solar-portfolio-visibility',{detail:false}));trigger.focus({preventScroll:true});};
 async function open(){
   if(dialog.open)return;const ticket=++epoch;closing=false;oldOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
   loading.hidden=!!engine;loading.textContent='Carregando portfólio…';dialog.showModal();document.dispatchEvent(new CustomEvent('solar-portfolio-visibility',{detail:true}));canvas.focus({preventScroll:true});
   requestAnimationFrame(()=>{if(dialog.open&&ticket===epoch)dialog.dataset.active='true';});
   try{if(!engine){const mod=await import('./infinite-portfolio.ts');if(ticket!==epoch||!dialog.open)return;engine=mod.mountInfinitePortfolio(dialog,reduced);}
     if(ticket!==epoch||!dialog.open)return;engine.start();loading.hidden=true;
   }catch{if(ticket===epoch&&dialog.open){loading.hidden=false;loading.textContent='Não foi possível carregar o portfólio. Feche e tente novamente.';}}
 }
 function close(){
   if(!dialog.open||closing)return;closing=true;++epoch;dialog.dataset.active='false';
   closeTimer=window.setTimeout(()=>{if(dialog.open)dialog.close();},reduced?0:480);
 }
 trigger.addEventListener('click',()=>void open());dialog.querySelector('[data-ip-close]')!.addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!engine?.unfocus())close();});
 dialog.addEventListener('close',()=>{clearTimeout(closeTimer);++epoch;restore();});
}
