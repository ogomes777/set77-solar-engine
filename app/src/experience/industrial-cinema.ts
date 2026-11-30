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

// V5 retains its spatial choreography; only the second insert changes character.
export function cinemaOpticsAt(T:number) {
  const p=clamp(T-1), analytics=p>=.75;
  return {analytics, progress:analytics?clamp((p-.77)/.23):clamp((p-.505)/.195)};
}
/** Accelerating approach, exact endpoints, positive velocity throughout. */
export function cinemaClimax(q:number){const p=clamp(q);return {travel:.58*p+.42*p*p*p,energy:easeRange(p,.42,.91)};}
export function dataLightReveal(q:number){return easeRange(clamp(q),0,.54);}
export const CINEMA_OPTICAL_BUDGET={high:{ribbons:8,segments:108,target:2560},low:{ribbons:6,segments:64,target:1280}} as const;
export const CINEMA_V5_ORANGE=['#ff741b','#ff9c26','#ffbb50','#ff6c23','#168fff','#ffb65c','#ff831a','#29ccff'] as const;
