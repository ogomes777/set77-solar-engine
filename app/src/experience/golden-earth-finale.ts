/** Shared city-to-planet choreography; local scroll is reversible. */
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export function finaleAt(p:number){
 p=clamp(p);return {approach:smooth(p/.17),dive:smooth((p-.10)/.18),network:smooth((p-.025)/.14)*(1-smooth((p-.38)/.18)),ignition:smooth((p-.17)/.10)*(1-smooth((p-.36)/.19)),handoff:smooth((p-.24)/.31),night:smooth(p/.19)};
}
