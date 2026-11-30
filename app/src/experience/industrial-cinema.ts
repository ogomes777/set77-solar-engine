/** Original scroll-driven choreography. T stays in the existing eight-act director. */
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const easeRange=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const envelope=(t:number,a:number,b:number,c:number,d:number)=>easeRange(t,a,b)*(1-easeRange(t,c,d));
export function industrialCinemaAt(T:number,reduced=false){
  const p=T-1;
  const opening=envelope(p,.15,.36,.67,.88);
  return {
    active:p>=0&&p<1,
    opening:reduced?0:opening,
    amber:envelope(p,.02,.13,.36,.54),
    blue:envelope(p,.33,.48,.76,.94),
    tunnel:reduced?0:envelope(p,.78,.87,.91,1),
    analytics:envelope(T,6.015,6.065,6.19,6.235),
    dataTunnel:reduced?0:envelope(T,5.965,6.005,6.035,6.08),
    camera:reduced?0:envelope(p,.02,.20,.68,.99),
    phase:p<.15?0:p<.36?1:p<.70?2:3
  };
}
export function galleryStackAt(index:number,progress:number,card:number,reduced=false){
  if(index<0||card<index-1||card>index)return {visible:false,opacity:0,y:0,scale:1,z:0};
  const t=reduced?1:easeRange(progress,0,.28);
  if(card===index) return {visible:true,opacity:index===0?t:1,y:(1-t)*105,scale:1,z:3};
  return {visible:!reduced&&t<.999,opacity:1,y:-t*5,scale:1-.045*t,z:2};
}
