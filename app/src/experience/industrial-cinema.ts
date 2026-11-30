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

/** Continuous, reversible weights. Only adjacent shots overlap, never a hard scene cut. */
export function cinemaBlendAt(T:number,reduced=false){
  const p=T-1;
  if(reduced)return {world:1,room:0,light:0};
  const entry=easeRange(p,.505,.575), roomIn=easeRange(p,.63,.70), roomOut=easeRange(p,.775,.845), exit=easeRange(p,.945,1);
  const insert=entry*(1-exit),room=insert*roomIn*(1-roomOut);
  return {world:1-insert,room,light:insert-room};
}

/** Separate optical choreography for the convergence and analytics scenes. */
export const CINEMA_RIBBON_PALETTES = {
  convergence:['#ff7119','#ff9b24','#00c9ff','#188dff'],
  analytics:['#ffcf63','#ff9c39','#39bdff','#fff1d1','#eaa654']
} as const;
export function cinemaRibbonShot(T:number):'convergence'|'analytics' {
  return T<1.75?'convergence':'analytics';
}
