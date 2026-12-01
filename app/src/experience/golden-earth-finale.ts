/** Shared city-to-planet choreography; local scroll is reversible. */
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const settle=(v:number)=>1-Math.pow(1-clamp(v),3);
export function finaleAt(p:number){
 p=clamp(p);return {approach:smooth(p/.12),dive:smooth((p-.06)/.14),network:smooth((p-.025)/.13)*(1-smooth((p-.42)/.16)),charge:smooth((p-.20)/.17),ignition:smooth((p-.18)/.19)*(1-smooth((p-.40)/.15)),handoff:settle((p-.42)/.22),night:smooth(p/.19)};
}
