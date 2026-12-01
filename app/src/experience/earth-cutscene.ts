/** The scroll-owned chapter hands over to a bounded, reversible cinematic. */
export const EARTH_CUT_START=.20, EARTH_CUT_END=.68, EARTH_CUT_DURATION=5.6;
export type EarthCutDirection=1|-1;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function earthCutDirection(previous:number|null,current:number):EarthCutDirection|0{
 const e=.001;
 if(previous===null)return current>EARTH_CUT_START+e&&current<EARTH_CUT_END-e?1:0;
 if(previous<=EARTH_CUT_START+e&&current>EARTH_CUT_START+e)return 1;
 if(previous>=EARTH_CUT_END-e&&current<EARTH_CUT_END-e)return -1;
 return 0;
}
export function earthCutAt(elapsed:number,direction:EarthCutDirection){
 const t=direction===1?clamp(elapsed/EARTH_CUT_DURATION)*EARTH_CUT_DURATION:(1-clamp(elapsed/EARTH_CUT_DURATION))*EARTH_CUT_DURATION;
 // 2.85s charge, .65s discharge, 2.1s formation.
 if(t<=2.85)return EARTH_CUT_START+(.372-EARTH_CUT_START)*(t/2.85);
 if(t<=3.50)return .372+(.455-.372)*((t-2.85)/.65);
 return .455+(EARTH_CUT_END-.455)*((t-3.50)/2.10);
}
