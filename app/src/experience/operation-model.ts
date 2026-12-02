/** Educational operational model. All values are synthetic, not field telemetry,
 * engineering dimensioning, switching instructions or a production guarantee. */
import {clamp} from '../core/solar-engine.ts';
import type {HotspotDef} from '../scene/hotspots.ts';
import type {ZoneId} from './territory-plan.ts';
export type ComponentKind='solar'|'conversion'|'meter'|'storage'|'lighting'|'charging'|'pump'|'fan'|'load'|'structure';
export function componentKind(h:Pick<HotspotDef,'id'|'flow'>):ComponentKind{
 const id=h.id;
 if(/bateria|bess/.test(id))return 'storage';
 if(/iluminacao|estadio_cargas/.test(id))return 'lighting';
 if(/modulos|_pv|mesas/.test(id))return 'solar';
 if(/inversor|skid|cabeamento|protecao/.test(id))return 'conversion';
 if(/medidor|quadro|conexao|_rede/.test(id))return 'meter';
 if(/recarga/.test(id))return 'charging';
 if(/bombas/.test(id))return 'pump';
 if(/ventilacao/.test(id))return 'fan';
 if(h.flow==='consumo'||/operacao|logistica|navio/.test(id))return 'load';
 return 'structure';
}
export const hasStorage=(zone:ZoneId)=>zone==='usina'||zone==='aeroporto';
export interface OperationInput{capacity:number;hour:number;cloud:number;load:number;storageKWh:number;soc:number;batteryAuto:boolean;enabled:boolean;kind:ComponentKind}
export function irradianceAt(hour:number,cloud:number){return hour<=6||hour>=18?0:Math.max(0,Math.sin(Math.PI*(hour-6)/12))*(1-.85*clamp(cloud,0,100)/100);}
export function operationAt(input:OperationInput,dt=.25){
 const capacity=Math.max(0,input.capacity),sun=irradianceAt(input.hour,input.cloud),hours=Math.max(.01,dt);
 const offline=!input.enabled&&['solar','conversion'].includes(input.kind);
 const dc=offline?0:capacity*sun*.88,ac=dc*.96;
 const demand=capacity*clamp(input.load,0,150)/100;
 const equipmentLoad=['lighting','charging','pump','fan','load'].includes(input.kind);
 const load=equipmentLoad&&!input.enabled?demand*.65:demand;
 const battery=Math.max(0,input.storageKWh),soc=clamp(input.soc,0,100),stored=battery*soc/100;
 const auto=input.batteryAuto&&!(input.kind==='storage'&&!input.enabled)&&battery>0;
 const limit=battery*.5,eff=.95,surplus=Math.max(0,ac-load),deficit=Math.max(0,load-ac);
 const charge=auto?Math.min(surplus,limit,(battery-stored)/(hours*eff)):0;
 const discharge=auto?Math.min(deficit,limit,stored*eff/hours):0;
 const importKW=Math.max(0,load+charge-ac-discharge),exportKW=Math.max(0,ac+discharge-load-charge);
 const nextSoc=battery?clamp((stored+(charge*eff-discharge/eff)*hours)/battery*100,0,100):0;
 return {sun,dc,ac,load,charge,discharge,importKW,exportKW,nextSoc,soc,battery,loss:dc-ac,autonomy:load>0?stored*eff/load:0,solarShare:load>0?Math.min(1,ac/load):0};
}
export type OperationSnapshot=ReturnType<typeof operationAt>;
export function profileAt(input:OperationInput){return Array.from({length:49},(_,i)=>{const hour=i/2;return operationAt({...input,hour}).ac;});}
export function operationReadout(kind:ComponentKind,r:OperationSnapshot,enabled:boolean):[string,string][]{
 const f=(v:number)=>v.toLocaleString('pt-BR',{maximumFractionDigits:1});
 switch(kind){
 case 'solar':return [['Irradiância relativa',f(r.sun*100)+'%'],['Potência CC',f(r.dc)+' kW'],['Conversão CA',f(r.ac)+' kW']];
 case 'conversion':return [['Entrada CC',f(r.dc)+' kW'],['Saída CA',f(r.ac)+' kW'],['Perda na conversão',f(r.loss)+' kW']];
 case 'meter':return [['Importação',f(r.importKW)+' kW'],['Exportação',f(r.exportKW)+' kW'],['Saldo instantâneo',f(r.exportKW-r.importKW)+' kW']];
 case 'storage':return [['Energia armazenada',f(r.battery*r.soc/100)+' kWh'],['Carga / descarga',f(r.charge-r.discharge)+' kW'],['Autonomia teórica',f(r.autonomy)+' h']];
 case 'lighting':case 'charging':case 'pump':case 'fan':case 'load':return [['Estado simulado',enabled?'Em operação':'Desativado'],['Demanda total',f(r.load)+' kW'],['Cobertura solar direta',f(r.solarShare*100)+'%']];
 default:return [['Inspeção','Componente passivo'],['Geração do sistema',f(r.ac)+' kW'],['Consumo do sistema',f(r.load)+' kW']];
 }
}
