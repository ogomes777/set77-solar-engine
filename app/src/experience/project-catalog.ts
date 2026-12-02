import type {ModeId} from '../core/solar-engine.ts';
import type {ZoneId} from './territory-plan.ts';
import type {MiniatureKind} from '../scene/service-miniatures.ts';
export type ProjectSector={id:MiniatureKind;label:string;mode:ModeId;zone:ZoneId;hotspot:string};
export const PROJECT_SECTORS:readonly ProjectSector[]=Object.freeze([
 {id:'residencia',label:'Residencial',mode:'residencial',zone:'casa',hotspot:'casa_pv'},
 {id:'industria',label:'Comercial & industrial',mode:'industrial',zone:'industrial',hotspot:'modulos'},
 {id:'usina',label:'Usina em solo',mode:'usina',zone:'usina',hotspot:'usina_mesas'},
 {id:'carport',label:'Carport & recarga',mode:'carport',zone:'carport',hotspot:'carport_pv'},
 {id:'agro',label:'Rural & agronegócio',mode:'industrial',zone:'curral',hotspot:'curral_pv'},
 {id:'recarga',label:'Mobilidade elétrica',mode:'carport',zone:'posto',hotspot:'posto_recarga'},
 {id:'bess',label:'Armazenamento BESS',mode:'usina',zone:'usina',hotspot:'usina_bateria'},
 {id:'operacao',label:'Monitoramento & manutenção',mode:'carport',zone:'posto',hotspot:'posto_bombas'},
 {id:'aeroporto',label:'Aeroportos',mode:'industrial',zone:'aeroporto',hotspot:'aeroporto_pv'},
 {id:'porto',label:'Portos & logística',mode:'industrial',zone:'porto',hotspot:'porto_pv'}
]);
export function sectorFromOrigin(origin:string){
 if(origin.startsWith('catalogo:'))return PROJECT_SECTORS.find(s=>s.id===origin.slice(9));
 if(origin.startsWith('exploracao:'))return PROJECT_SECTORS.find(s=>s.hotspot===origin.slice(11));
 return undefined;
}
export function selectedSector(mode:ModeId,origin:string,zone?:ZoneId){
 const explicit=sectorFromOrigin(origin);if(explicit?.mode===mode)return explicit;
 return PROJECT_SECTORS.find(s=>s.mode===mode&&s.zone===zone)??PROJECT_SECTORS.find(s=>s.mode===mode)!;
}
