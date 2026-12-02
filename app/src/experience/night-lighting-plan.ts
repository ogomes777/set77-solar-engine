/** Scenic lighting and commercial routing; no real installation or tariff assumptions. */
import {HOUSE,CARPORT,POSTO,PLANT,BARN,STADIUM,AIRPORT,PORT,type ZoneId} from './territory-plan.ts';
import type {ModeId} from '../core/solar-engine.ts';
export type LampSpec={x:number;z:number;h:number;radius:number;zone:ZoneId|null};
const lamp=(zone:ZoneId|null,x:number,z:number,h=8,radius=19):LampSpec=>({zone,x,z,h,radius});
export const NIGHT_LAMPS:readonly LampSpec[]=Object.freeze([
 ...Array.from({length:34},(_,i)=>lamp(null,-70-i*32,55,9,25)),
 ...Array.from({length:7},(_,i)=>lamp(null,-415-i*52+5,-60,9,23)),
 ...Array.from({length:7},(_,i)=>lamp(null,-415-i*52+5,100,9,23)),
 lamp('industrial',-38,18,8,20),lamp('industrial',38,-32,8,20),
 lamp('casa',HOUSE.x+8,HOUSE.z+6,5.5,13),lamp('casa',HOUSE.x-9,HOUSE.z-7,5.5,13),
 ...Array.from({length:4},(_,i)=>lamp('carport',CARPORT.x-23+i*15,CARPORT.z+24,7,20)),
 ...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return lamp('estadio',STADIUM.x+Math.cos(a)*92,STADIUM.z+Math.sin(a)*60,14,37)}),
 ...[POSTO.x,-1110].flatMap((x,i)=>[lamp(i?null:'posto',x-16,POSTO.z+11,8,22),lamp(i?null:'posto',x+17,POSTO.z+11,8,22),lamp(i?null:'posto',x+17,POSTO.z-14,7,19)]),
 ...Array.from({length:7},(_,i)=>lamp('usina',PLANT.x0-6+i*35,PLANT.z1+7,9,25)),
 ...Array.from({length:5},(_,i)=>lamp('usina',PLANT.x0-6+i*50,PLANT.z0-7,9,25)),
 lamp('usina',PLANT.x1+22,PLANT.z1+14,7,19),
 ...Array.from({length:4},(_,i)=>lamp('curral',BARN.x-32+i*21,BARN.z+13,7,20)),
 ...Array.from({length:4},(_,i)=>lamp(null,-1160-i*48,56,9,23)),
 ...Array.from({length:5},(_,i)=>lamp('aeroporto',AIRPORT.x+60+i*30,AIRPORT.z+105,12,35)),
 ...Array.from({length:5},(_,i)=>lamp('porto',PORT.x+80+i*35,PORT.z+110,12,35)),
]);
export const LIT_ZONES:readonly ZoneId[]=['industrial','casa','carport','estadio','posto','usina','curral','aeroporto','porto'];
export const lampId=(zone:ZoneId)=>zone+'_iluminacao';
export const quoteModeFor=(zone:ZoneId):ModeId=>zone==='casa'?'residencial':zone==='usina'?'usina':zone==='carport'||zone==='posto'?'carport':'industrial';
export const nightLevel=(night:number)=>{const x=Math.max(0,Math.min(1,night));return x*x*(3-2*x)};
