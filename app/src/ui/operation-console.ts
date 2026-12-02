import {componentKind,hasStorage,operationAt,profileAt,operationReadout,type OperationInput} from '../experience/operation-model.ts';
import type {HotspotDef} from '../scene/hotspots.ts';
import type {ZoneId} from '../experience/territory-plan.ts';
import {formatNumber} from '../core/solar-engine.ts';
import {formatHour} from '../core/time.ts';
type Settings={cloud:number;load:number;soc:number;batteryHours:number;auto:boolean};
export function createOperationConsole(root:HTMLElement,change:()=>void,changeHour:(h:number)=>void){
 const q=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!;
 root.innerHTML=`<div class="ops-top"><span><i></i> OPERAÇÃO DO SISTEMA</span><span>SIMULAÇÃO</span></div>
 <div class="ops-clock"><strong data-ops-hour></strong><button type="button" data-ops-play aria-pressed="false">▶ Simular tempo</button><button type="button" data-ops-step>+15 min</button></div>
 <div class="ops-metrics"><div><span>Geração solar CA</span><strong data-ops-pv>0 kW</strong></div><div><span>Consumo</span><strong data-ops-load>0 kW</strong></div><div><span>Rede · entrada</span><strong data-ops-import>0 kW</strong></div><div><span>Rede · saída</span><strong data-ops-export>0 kW</strong></div></div>
 <div class="ops-network" aria-label="Fluxo elétrico didático"><div data-ops-node="pv"><b>☀</b> Solar<small data-ops-dc></small></div><span data-ops-wire="dc">→</span><div data-ops-node="ac"><b>∿</b> Inversor<small data-ops-ac></small></div><span data-ops-wire="ac">→</span><div data-ops-node="load"><b>⌂</b> Cargas<small data-ops-demand></small></div></div>
 <div class="ops-grid-line"><span>Rede bidirecional</span><strong data-ops-grid></strong></div>
 <div class="ops-chart"><div><span>PERFIL SOLAR · 24 H</span><small data-ops-irr></small></div><svg viewBox="0 0 280 84" role="img" aria-label="Curva ilustrativa da geração solar"><path d="M8 8V68H272" fill="none" stroke="#ffffff28"/><path data-ops-area fill="#ffd86220"/><path data-ops-curve fill="none" stroke="#ffd862" stroke-width="2"/><line data-ops-cursor y1="6" y2="68" stroke="#edf7ff" stroke-dasharray="3 3" opacity=".7"/><circle data-ops-dot r="3.5" fill="#ffde71"/><g fill="#b8c6cc" font-size="8"><text x="8" y="81">00h</text><text x="74" y="81">06h</text><text x="138" y="81">12h</text><text x="204" y="81">18h</text><text x="255" y="81">24h</text></g></svg></div>
 <div class="ops-controls"><label>Nuvens <output data-ops-cloud-out></output><input type="range" min="0" max="100" step="5" data-ops-cloud></label><label>Demanda sobre kWp <output data-ops-load-out></output><input type="range" min="0" max="150" step="5" data-ops-demand-input></label></div>
 <div class="ops-battery" data-ops-storage hidden><div class="ops-battery-head"><strong>Armazenamento BESS</strong><span data-ops-soc-out></span></div><div class="ops-battery-meter"><i data-ops-fill></i></div><div class="ops-grid-line"><span data-ops-battery-size></span><strong data-ops-battery-flow></strong></div><label>Capacidade / kWp <output data-ops-hours-out></output><input type="range" min=".5" max="4" step=".5" data-ops-hours></label><label>Carga inicial <input type="range" min="0" max="100" data-ops-soc></label><label class="ops-check"><input type="checkbox" data-ops-auto> Despacho automático</label></div>
 <div class="ops-component"><span>COMPONENTE SELECIONADO</span><dl data-ops-detail></dl></div><small class="ops-disclosure">Dados calculados, não medidos. Curva solar genérica, rede disponível e perdas simplificadas. Sem telemetria, comando real ou dimensionamento executivo.</small>`;
 const states=new Map<ZoneId,Settings>();let input:OperationInput|null=null,zone:ZoneId|null=null,timer=0;
 const text=(key:string,value:string)=>{q('[data-ops-'+key+']').textContent=value;};
 const number=(v:number)=>formatNumber(v,1),kw=(v:number)=>number(v)+' kW';
 const settings=(z:ZoneId)=>{let p=states.get(z);if(!p){p={cloud:0,load:z==='usina'?15:45,soc:50,batteryHours:2,auto:true};states.set(z,p);}return p;};
 function stop(){if(timer)window.clearInterval(timer);timer=0;q('[data-ops-play]').textContent='▶ Simular tempo';q('[data-ops-play]').setAttribute('aria-pressed','false');}
 function advance(){if(!input||!zone||document.hidden||root.closest('[hidden]')){stop();return;}const r=operationAt(input,.25);settings(zone).soc=r.nextSoc;changeHour((input.hour+.25)%24);}
 q('[data-ops-step]').addEventListener('click',advance);
 q('[data-ops-play]').addEventListener('click',()=>{if(timer){stop();return;}q('[data-ops-play]').textContent='Ⅱ Pausar tempo';q('[data-ops-play]').setAttribute('aria-pressed','true');timer=window.setInterval(advance,1800);});
 for(const [attr,key] of [['cloud','cloud'],['demand-input','load'],['soc','soc'],['hours','batteryHours']] as const){q<HTMLInputElement>('[data-ops-'+attr+']').addEventListener('input',e=>{if(!zone)return;settings(zone)[key]=Number((e.target as HTMLInputElement).value);change();});}
 q<HTMLInputElement>('[data-ops-auto]').addEventListener('change',e=>{if(zone){settings(zone).auto=(e.target as HTMLInputElement).checked;change();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 function render(h:HotspotDef,capacity:number,hour:number,enabled:boolean){
  if(zone!==h.zone){stop();zone=h.zone;}const p=settings(h.zone),kind=componentKind(h);
  input={capacity,hour,cloud:p.cloud,load:p.load,storageKWh:hasStorage(h.zone)?capacity*p.batteryHours:0,soc:p.soc,batteryAuto:p.auto,enabled,kind};
  const r=operationAt(input);
  text('hour',formatHour(hour));text('pv',kw(r.ac));text('load',kw(r.load));text('import',kw(r.importKW));text('export',kw(r.exportKW));text('dc',kw(r.dc));text('ac',kw(r.ac));text('demand',kw(r.load));text('grid',r.importKW>.001?'↓ '+kw(r.importKW)+' importados':r.exportKW>.001?'↑ '+kw(r.exportKW)+' exportados':'Em equilíbrio');
  q('[data-ops-wire="dc"]').dataset.active=String(r.dc>.001);q('[data-ops-wire="ac"]').dataset.active=String(r.ac>.001);
  text('irr',number(r.sun*100)+'% de sol relativo');
  const values=profileAt(input),max=Math.max(1,capacity),point=(i:number,v:number)=>[8+i*264/48,68-v/max*59];
  const line=values.map((v,i)=>point(i,v).map(n=>n.toFixed(1)).join(' ')).join(' L');
  const [x,y]=point(hour*2,r.ac);
  const attr=(sel:string,key:string,value:string)=>root.querySelector(sel)!.setAttribute(key,value);
  attr('[data-ops-curve]','d','M'+line);attr('[data-ops-area]','d','M8 68 L'+line+' L272 68 Z');attr('[data-ops-cursor]','x1',String(x));attr('[data-ops-cursor]','x2',String(x));attr('[data-ops-dot]','cx',String(x));attr('[data-ops-dot]','cy',String(y));
  q<HTMLInputElement>('[data-ops-cloud]').value=String(p.cloud);q<HTMLInputElement>('[data-ops-demand-input]').value=String(p.load);text('cloud-out',p.cloud+'%');text('load-out',p.load+'%');
  q('[data-ops-storage]').hidden=!hasStorage(h.zone);
  q<HTMLInputElement>('[data-ops-soc]').value=String(p.soc);q<HTMLInputElement>('[data-ops-hours]').value=String(p.batteryHours);q<HTMLInputElement>('[data-ops-auto]').checked=p.auto;
  text('soc-out',number(r.soc)+'%');q('[data-ops-fill]').style.width=r.soc+'%';text('hours-out',number(p.batteryHours)+' h equivalentes');text('battery-size',number(r.battery)+' kWh');text('battery-flow',r.charge>.001?'Carregando '+kw(r.charge):r.discharge>.001?'Entregando '+kw(r.discharge):'Em espera');
  const dl=q('[data-ops-detail]');dl.replaceChildren();for(const [label,value] of operationReadout(kind,r,enabled)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}
  return {kind,snapshot:r};
 }
 return {render,stop,close(){stop();input=null;zone=null;}};
}
