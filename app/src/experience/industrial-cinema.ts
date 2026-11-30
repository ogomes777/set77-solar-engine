/** Timeline inspired by the observed reference, implemented independently. */
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const easeRange=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const envelope=(t:number,a:number,b:number,c:number,d:number)=>easeRange(t,a,b)*(1-easeRange(t,c,d));
export function industrialCinemaAt(T:number,reduced=false){
  const p=T-1;
  const opening=envelope(p,.13,.24,.79,.92);
  return {
    active:p>=0&&p<1&&!reduced,
    opening:reduced?0:opening,
    amber:envelope(p,.015,.10,.23,.31)+envelope(p,.43,.49,.57,.65),
    blue:envelope(p,.255,.36,.43,.51),
    interior:easeRange(p,.39,.54),
    tunnel:reduced?0:envelope(p,.52,.57,.65,.69),
    room:reduced?0:envelope(p,.64,.69,.79,.84),
    analytics:envelope(p,.84,.88,.95,.99),
    dataTunnel:reduced?0:envelope(p,.78,.83,.95,.995),
    camera:reduced?0:envelope(p,0,.025,.96,1),
    progress:clamp(p)
  };
}
