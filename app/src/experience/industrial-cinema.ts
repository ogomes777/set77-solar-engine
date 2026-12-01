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
  const entry=easeRange(p,.505,.575), roomIn=easeRange(p,.615,.705), roomOut=easeRange(p,.775,.845), exit=easeRange(p,.945,1);
  const insert=entry*(1-exit),room=insert*roomIn*(1-roomOut);
  return {world:1-insert,room,light:insert-room};
}

// V5 retains its spatial choreography; only the second insert changes character.
export function cinemaOpticsAt(T:number) {
  const p=clamp(T-1), analytics=p>=.75;
  return {analytics, progress:analytics?clamp((p-.77)/.23):clamp((p-.505)/.195)};
}
/** Accelerating approach, exact endpoints, positive velocity throughout. */
export function cinemaClimax(q:number){const p=clamp(q);return {travel:.16*p+.84*p**6,energy:easeRange(p,.12,.94)};}
export function dataLightReveal(q:number){return easeRange(clamp(q),0,.54);}
export const CINEMA_OPTICAL_BUDGET={high:{ribbons:8,segments:144,target:1920},low:{ribbons:6,segments:90,target:1152}} as const;
export const CINEMA_V5_ORANGE=['#ff741b','#ff9c26','#ffbb50','#ff6c23','#168fff','#ffb65c','#ff831a','#29ccff'] as const;

// Stretch only the tunnel in physical scroll space. Preserve all narrative event times.
export const CINEMA_SCROLL_ANCHORS=[[0,0],[.33,.505],[.72,.70],[1,1]] as const;
export function cinemaScrollProgress(local:number){const p=clamp(local);for(let i=1;i<CINEMA_SCROLL_ANCHORS.length;i++){const [x1,y1]=CINEMA_SCROLL_ANCHORS[i], [x0,y0]=CINEMA_SCROLL_ANCHORS[i-1];if(p<=x1)return y0+(y1-y0)*(p-x0)/(x1-x0);}return 1;}
export function cinemaScrollPosition(logical:number){const p=clamp(logical);for(let i=1;i<CINEMA_SCROLL_ANCHORS.length;i++){const [x1,y1]=CINEMA_SCROLL_ANCHORS[i], [x0,y0]=CINEMA_SCROLL_ANCHORS[i-1];if(p<=y1)return x0+(x1-x0)*(p-y0)/(y1-y0);}return 1;}

/** More revealing cutaway only at the apex; the structural skeleton stays visible. */
export function industrialCutawayAt(T:number,reduced=false){
  const p=T-1,opening=industrialCinemaAt(T,reduced).opening;
  const reveal=easeRange(p,.27,.43);
  return {x:opening*(.54+.40*reveal),z:opening*(.83+.155*reveal),opening};
}
/** Copy envelopes track the same shot clock as the WebGL compositor. */
export function cinemaCopyAt(T:number,reduced=false){
  const p=T-1;
  if(reduced)return {flash:0,room:0,analytics:0,glint:0,flashY:0,roomY:0,flashX:0,roomX:0};
  const flashIn=easeRange(p,.515,.563),flashOut=easeRange(p,.628,.678);
  const roomIn=easeRange(p,.662,.718),roomOut=easeRange(p,.77,.83);
  const glint=easeRange(p,.543,.651);
  return {flash:flashIn*(1-flashOut),room:roomIn*(1-roomOut),
    analytics:envelope(p,.831,.88,.95,.995),glint,
    flashY:9*(1-flashIn)-9*flashOut,roomY:9*(1-roomIn)-9*roomOut,flashX:-72*(1-flashIn)+48*flashOut,roomX:72*(1-roomIn)-48*roomOut};
}
export function cinemaPointerAt(x:number,y:number,width:number,height:number){
  if(width<=0||height<=0||!Number.isFinite(x+y+width+height))return {x:50,y:50,dx:0,dy:0};
  const u=clamp(x/width),v=clamp(y/height);
  return {x:u*100,y:v*100,dx:(u-.5)*5,dy:(v-.5)*4};
}

/** Reversible ignition: connected conductors peak before the first tunnel;
 * arrival in the control room is dark, then the circuit and lighting wake in order. */
export function cinemaIgnitionAt(T:number,reduced=false){
 const p=T-1;
 if(reduced)return {charge:0,burst:0,roomCircuit:0,roomLights:0,roomScreens:0,focus:1};
 return {charge:envelope(p,.455,.508,.56,.60),burst:envelope(p,.503,.529,.552,.582),
 roomCircuit:envelope(p,.641,.674,.805,.845),roomLights:easeRange(p,.672,.706),roomScreens:easeRange(p,.694,.726),
 focus:easeRange(p,.647,.705)};
}


/** Scroll-owned approach and optical entry; time-owned pulses remain independent. */
export function cinemaOverdriveAt(T:number,reduced=false){
  const p=T-1;
  if(reduced)return {dive:0,heat:0,cable:0,impact:0,boost:0};
  const q=cinemaOpticsAt(T).progress;
  return {dive:envelope(p,.465,.568,.89,.95),heat:envelope(p,.425,.503,.57,.64),
    cable:envelope(p,.505,.53,.555,.586),impact:envelope(p,.515,.543,.575,.61),
    boost:p>=.505&&p<.75?easeRange(q,.55,1):0};
}

/** Yellow before cutaway; smoothly turns orange as the shell opens. The later red overdrive stays independent. */
export function industrialWarmColorAt(T:number){return easeRange(T-1,.13,.235);}
