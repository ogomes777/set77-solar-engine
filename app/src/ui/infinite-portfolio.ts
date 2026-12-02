/** Infinite Solar Field: original perspective projection, periodic spatial lattice and inertial camera.
 * Derived from the approved standalone SET77 study. No React or external component.
 */
import { localText } from './language.ts';
type Vec={x:number;y:number;z:number};
type Item={title:string;slug:string;image:HTMLCanvasElement};
type Card={id:number;x:number;y:number;z:number;size:number;item:Item};
type Projection={card:Card;x:number;y:number;w:number;h:number;z:number;opacity:number};
const catalog=[['Instalação industrial','industria'],['Carport','carport'],['Estádio','estadio'],['Energia no campo','agro'],['Energia em casa','residencia'],['Usina em solo','usina'],['Recarga de veículos','recarga'],['Armazenamento em baterias','bess'],['Aeroporto solar','aeroporto'],['Porto solar','porto'],['Sistemas integrados','operacao']];
const PERIOD={x:3900,y:2550,z:5700},NEAR=90,FAR=5400;
const axes=['x','y','z'] as const;
const zero=():Vec=>({x:0,y:0,z:0});
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const wrap=(x:number,p:number)=>((x+p/2)%p+p)%p-p/2;
const rand=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rounded=(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number)=>{g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));};
function thumbnail(i:number,source?:HTMLImageElement){
 const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d')!;
 if(source?.naturalWidth){const s=Math.max(640/source.naturalWidth,360/source.naturalHeight),w=source.naturalWidth*s,h=source.naturalHeight*s;g.drawImage(source,(640-w)/2,(360-h)/2,w,h);}
 else {const sky=g.createLinearGradient(0,0,0,360);sky.addColorStop(0,['#879cac','#b8a48a','#708d98','#9a9e98','#677a90'][i%5]);sky.addColorStop(1,'#243b4e');g.fillStyle=sky;g.fillRect(0,0,640,360);for(let row=0;row<4;row++)for(let col=0;col<8;col++){const x=col*85-35+row*10,y=155+row*45;g.fillStyle='#10263e';g.beginPath();g.moveTo(x,y);g.lineTo(x+72,y-12);g.lineTo(x+87,y+21);g.lineTo(x+14,y+32);g.closePath();g.fill();g.strokeStyle='#829cad';g.stroke();}}
 const shade=g.createLinearGradient(0,0,0,360);shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#00000066');g.fillStyle=shade;g.fillRect(0,0,640,360);
 // Familiar video-thumbnail language, not a functional YouTube player.
 g.fillStyle='#ff0033';rounded(g,280,153,80,54,15);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(313,164);g.lineTo(313,196);g.lineTo(337,180);g.closePath();g.fill();
 return c;
}
export function mountInfinitePortfolio(dialog:HTMLDialogElement, reduced:boolean){
 const canvas=dialog.querySelector<HTMLCanvasElement>('[data-ip-canvas]')!,ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Canvas unavailable');
 const g=ctx,label=dialog.querySelector<HTMLElement>('[data-ip-title]')!,motion=dialog.querySelector<HTMLButtonElement>('[data-ip-motion]')!,reset=dialog.querySelector<HTMLButtonElement>('[data-ip-reset]')!;
 const images:Item[]=catalog.map(([title,slug],i)=>{const item={title,slug,image:thumbnail(i)};const photo=new Image();photo.decoding='async';photo.onload=()=>{item.image=thumbnail(i,photo);};photo.src=import.meta.env.BASE_URL+'media/services/'+slug+(slug==='estadio'?'.svg':'.jpg');return item;});
 const cards:Card[]=Array.from({length:150},(_,i)=>({id:i,x:(i%6-2.5)*650+(rand(i+11)-.5)*340,y:(Math.floor(i/6)%5-2)*510+(rand(i+91)-.5)*240,z:Math.floor(i/30)*1140+rand(i+174)*1050,size:290+rand(i+221)*200,item:images[Math.floor(rand(i+93)*images.length)]}));
 let W=1,H=1,cam=zero(),velocity=zero(),goal:Vec|null=null,focused:Card|null=null,hover:Card|null=null,drawn:Projection[]=[],drift=!reduced,raf=0,last=0,running=false;
 let dragged=false,start:{x:number;y:number}|null=null,prev:{x:number;y:number}|null=null,pointers=new Map<number,{x:number;y:number}>(),pinch=0;
 let backdrop:HTMLCanvasElement|null=null;
 const relative=(c:Card)=>({x:wrap(c.x-cam.x,PERIOD.x),y:wrap(c.y-cam.y,PERIOD.y),z:((c.z-cam.z)%PERIOD.z+PERIOD.z)%PERIOD.z});
 const cancel=()=>{goal=null;focused=null;label.hidden=true;};
 const focus=(c:Card)=>{const r=relative(c),f=Math.min(W,H)*.85,targetDepth=Math.max(NEAR+130,c.size*f/(W*.65));goal={x:cam.x+r.x,y:cam.y+r.y,z:cam.z+r.z-targetDepth};velocity=zero();focused=c;label.textContent=localText(c.item.title);label.hidden=false;if(reduced&&goal)cam={...goal};};
 const pick=(x:number,y:number)=>{for(let i=drawn.length-1;i>=0;i--){const p=drawn[i];if(p.opacity>.38&&x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h)return p.card;}return null;};
 function resize(){const r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);const dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);
 // Cache the static energy atmosphere instead of rebuilding gradients per frame.
 backdrop=document.createElement('canvas');backdrop.width=Math.ceil(W);backdrop.height=Math.ceil(H);const b=backdrop.getContext('2d')!;b.fillStyle='#05090e';b.fillRect(0,0,W,H);
 for(const [x,y,r,col] of [[W*.19,H*.19,Math.max(W,H)*.55,'rgba(30,108,159,.18)'],[W*.78,H*.75,Math.max(W,H)*.4,'rgba(231,180,53,.13)']] as const){const grad=b.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');b.fillStyle=grad;b.fillRect(0,0,W,H);}
 b.strokeStyle='#64b5df0b';b.lineWidth=1;for(let i=-H;i<W+H;i+=68){b.beginPath();b.moveTo(i,0);b.lineTo(i+H*.55,H);b.stroke();}for(let y=0;y<H;y+=68){b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke();}
 }
 function frame(t:number){if(!running)return;const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
 if(goal){const a=1-Math.exp(-dt*4.6);for(const k of axes)cam[k]+=(goal[k]-cam[k])*a;}
 else {for(const k of axes){cam[k]+=velocity[k]*dt;velocity[k]*=Math.exp(-dt*3.5);}if(drift&&!pointers.size)cam.z+=dt*52;}
 g.globalAlpha=1;if(backdrop)g.drawImage(backdrop,0,0,W,H);else{g.fillStyle='#05090e';g.fillRect(0,0,W,H);}
 // Fine luminous energy filaments: restrained, autonomous and behind all thumbnails.
 if(!reduced){for(let i=0;i<18;i++){const phase=((t*.000045+rand(i+381))%1+1)%1,x=(rand(i+9)*W+cam.x*.025)%W,y=phase*H;g.strokeStyle=i%4===0?'#e9c46a42':'#74bbdf25';g.lineWidth=.75;g.beginPath();g.moveTo(x,y);g.lineTo(x+14,y-36);g.stroke();}}
 const f=Math.min(W,H)*.85,projected:Projection[]=[];
 for(const c of cards){const r=relative(c);if(r.z<NEAR||r.z>FAR)continue;const scale=f/r.z,w=c.size*scale,h=w*9/16,x=W/2+r.x*scale-w/2,y=H/2+r.y*scale-h/2;if(x+w<0||x>W||y+h<0||y>H)continue;const opacity=Math.min(1,(r.z-NEAR)/160,(FAR-r.z)/650,.22+Math.pow(1-r.z/FAR,.85)*.9);projected.push({card:c,x,y,w,h,z:r.z,opacity});}
 projected.sort((a,b)=>b.z-a.z);drawn=projected;
 for(const p of projected){const {x,y,w,h,card}=p;g.globalAlpha=p.opacity;g.drawImage(card.item.image,x,y,w,h);if(card===hover||card===focused){g.strokeStyle=card===focused?'#e6c24e':'#ffffffaa';g.lineWidth=1;g.strokeRect(x,y,w,h);}}
 g.globalAlpha=1;raf=requestAnimationFrame(frame);
 }
 function updateMotion(){motion.textContent=drift?'Pausar deriva':'Ativar deriva';motion.setAttribute('aria-pressed',String(drift));}
 motion.addEventListener('click',()=>{drift=!drift;updateMotion();});updateMotion();
 reset.addEventListener('click',()=>{cancel();cam=zero();velocity=zero();});
 canvas.addEventListener('pointerdown',e=>{if(!running||e.button!==0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY};prev={...start};dragged=pointers.size>1;pinch=0;});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)){hover=pick(e.clientX,e.clientY);canvas.style.cursor=hover?'pointer':'grab';return;}pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()],dist=Math.hypot(a.x-b.x,a.y-b.y);if(pinch){cancel();cam.z+=(dist-pinch)*7;}pinch=dist;dragged=true;return;}if(!prev||!start)return;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)dragged=true;if(dragged){cancel();const dx=e.clientX-prev.x,dy=e.clientY-prev.y;cam.x-=dx*2.8;cam.y-=dy*2.8;velocity.x=reduced?0:-dx*36;velocity.y=reduced?0:-dy*36;}prev={x:e.clientX,y:e.clientY};});
 function end(e:PointerEvent){if(!pointers.has(e.pointerId))return;const canClick=!dragged&&pointers.size===1&&e.type==='pointerup';pointers.delete(e.pointerId);if(canClick){const c=pick(e.clientX,e.clientY);if(c)focus(c);else cancel();}if(!pointers.size){start=prev=null;pinch=0;}else{const p=[...pointers.values()][0];prev=start=p;dragged=true;}}
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
 canvas.addEventListener('wheel',e=>{e.preventDefault();cancel();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);if(reduced)cam.z+=delta*1.4;else velocity.z=clamp(velocity.z+delta*5,-2500,2500);},{passive:false});
 canvas.addEventListener('keydown',e=>{const map:Record<string,[keyof Vec,number]>={ArrowLeft:['x',-600],ArrowRight:['x',600],ArrowUp:['y',-600],ArrowDown:['y',600],'+':['z',1000],'-':['z',-1000]};const step=map[e.key];if(step){e.preventDefault();cancel();if(reduced)cam[step[0]]+=step[1]*.2;else velocity[step[0]]+=step[1];}else if(e.key==='Enter'||e.key===' '){e.preventDefault();const nearest=drawn.filter(p=>p.opacity>.38).sort((a,b)=>Math.hypot(a.x+a.w/2-W/2,a.y+a.h/2-H/2)-Math.hypot(b.x+b.w/2-W/2,b.y+b.h/2-H/2))[0];if(nearest)focus(nearest.card);}});
 const observer=new ResizeObserver(()=>{if(running)resize();});observer.observe(canvas);
 return {start(){if(running)return;running=true;resize();last=performance.now();raf=requestAnimationFrame(frame);},stop(){running=false;cancelAnimationFrame(raf);raf=0;for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);pointers.clear();start=prev=null;pinch=0;velocity=zero();hover=null;cancel();},unfocus(){if(!focused)return false;cancel();return true;}};
}
