import type {ModeId} from '../core/solar-engine.ts';
import type {ZoneId} from './territory-plan.ts';
import {quoteModeFor} from './night-lighting-plan.ts';
import {hotspotById} from '../scene/hotspots.ts';
import {sectorFromOrigin} from './project-catalog.ts';
export const PROJECT_ZONE:Record<ModeId,ZoneId>={industrial:'industrial',residencial:'casa',usina:'usina',carport:'carport'};
export function projectZone(mode:ModeId,origin:string):ZoneId {
 const sector=sectorFromOrigin(origin);if(sector?.mode===mode)return sector.zone;
 const h=origin.startsWith('exploracao:')?hotspotById(origin.slice(11)):null;
 return h&&quoteModeFor(h.zone)===mode?h.zone:PROJECT_ZONE[mode];
}
export function visualCount(requested:number,maximum:number){return Math.max(0,Math.min(maximum,Math.round(requested)||0));}
export function isDimensionable(zone:ZoneId){return Object.values(PROJECT_ZONE).includes(zone);}
export function operationKind(id:string,flow?:string){
 if(id.endsWith('_iluminacao')||id==='estadio_cargas')return 'light';
 if(/bateria|bess/.test(id))return 'storage';
 if(/ventilacao|agua/.test(id))return 'fan';
 if(/recarga|bombas/.test(id))return 'load';
 if(/modulos|_pv|mesas/.test(id))return 'solar';
 return flow?'circuit':'focus';
}
