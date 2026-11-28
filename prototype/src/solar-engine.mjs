/** CONCEITUAL ONLY. NÃO USAR PARA DIMENSIONAMENTO, PROPOSTA OU PROJEÇÃO FINANCEIRA. */
export const ASSUMPTIONS = Object.freeze({ peakSunHours: 4.7, performanceRatio: 0.78, moduleWatts: 580, source: 'Premissas didáticas arbitrárias; não representam Araxá nem local específico.' });
export const MODES = Object.freeze({
 residencial: { label:'RESIDENCIAL', number:'01', description:'Captação distribuída em cobertura', min:3,max:30,default:12,step:0.5 },
 industrial: { label:'COMERCIAL & INDUSTRIAL',number:'02',description:'Aproveitamento de coberturas de grande porte',min:50,max:800,default:280,step:10 },
 usina: { label:'USINA SOLAR',number:'03',description:'Arranjos em solo e infraestrutura de apoio',min:500,max:5000,default:1800,step:50 },
 carport: { label:'CARPORT & RECARGA',number:'04',description:'Geração sobre áreas de estacionamento',min:30,max:600,default:90,step:10 }
});
export function clamp(v,min,max){return Math.max(min,Math.min(max,Number(v)||0));}
export function powerFromRange(mode,range){const m=MODES[mode];if(!m)throw Error('Modo inválido');const val=m.min+clamp(range,0,100)/100*(m.max-m.min);return Math.max(m.min,Math.min(m.max,Math.round(val/m.step)*m.step));}
export function rangeFromPower(mode,power){const m=MODES[mode];if(!m)throw Error('Modo inválido');return 100*(clamp(power,m.min,m.max)-m.min)/(m.max-m.min);}
export function estimateSolar(kWp, overrides={}){
  const {peakSunHours,performanceRatio,moduleWatts}={...ASSUMPTIONS,...overrides};
  if(![kWp,peakSunHours,performanceRatio,moduleWatts].every(Number.isFinite) || kWp<=0 || peakSunHours<=0 || peakSunHours>24 || performanceRatio<=0 || performanceRatio>1 || moduleWatts<=0){throw Error('Entradas de simulação inválidas');}
  const yearlyKWh=kWp*peakSunHours*365*performanceRatio;
  return {capacityKWp:kWp,yearlyKWh,monthlyKWhAverage:yearlyKWh/12,panelCount:Math.ceil(kWp*1000/moduleWatts),assumptions:{peakSunHours,performanceRatio,moduleWatts},status:'illustrative-only'};
}
export function formatNumber(n,digits=0){return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n)}
export const ENERGY_FLOW={
 sol:{title:'Irradiação solar',description:'A energia disponível varia com posição do sol, clima, orientação do arranjo e sombras. Esta etapa é a entrada física do sistema.'},
 modulo:{title:'Módulos fotovoltaicos',description:'As células convertem parte da radiação incidente em eletricidade em corrente contínua (CC). Geração real depende do módulo, temperatura e instalação.'},
 inversor:{title:'Inversor e proteção',description:'O inversor converte energia CC em corrente alternada (CA) compatível com as condições do sistema. Projeto exige proteções, equipamentos e normas aplicáveis.'},
 consumo:{title:'Consumo, medição e rede',description:'A energia alimenta cargas locais e, conforme a configuração e autorização, pode haver interação com a rede. Regras de compensação e faturamento não são modeladas aqui.'}
};
