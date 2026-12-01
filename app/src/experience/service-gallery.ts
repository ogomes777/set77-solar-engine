/**
 * Galeria de serviços em primeiro plano no ato O CAMPO.
 * NÃO cria capítulo novo. Transfere a atenção do scroll do cenário 3D para
 * dez quadros fotográficos, e depois devolve ao mundo original.
 *
 * Imagens autorais geradas por IA para demonstração — não são cases reais.
 */
export interface ServiceFrame {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}
export const SERVICE_FRAMES: readonly ServiceFrame[] = Object.freeze([
  {id:'industria',eyebrow:'01 · INDÚSTRIA',title:'Grandes coberturas',description:'Geração distribuída em centros logísticos e operações industriais.'},
  {id:'usina',eyebrow:'02 · UTILITY SCALE',title:'Usinas em solo',description:'Infraestrutura fotovoltaica para grandes áreas e geração em escala.'},
  {id:'residencia',eyebrow:'03 · RESIDENCIAL',title:'Energia em casa',description:'Autoconsumo com módulos integrados à arquitetura.'},
  {id:'carport',eyebrow:'04 · CARPORT',title:'Estacionamentos solares',description:'Sombras que protegem os veículos e produzem energia.'},
  {id:'recarga',eyebrow:'05 · MOBILIDADE',title:'Recarga elétrica',description:'Infraestrutura de recarga conectada a uma nova matriz energética.'},
  {id:'bess',eyebrow:'06 · ARMAZENAMENTO',title:'Sistemas de baterias',description:'Armazenamento BESS para apoiar a flexibilidade e continuidade operacional.'},
  {id:'operacao',eyebrow:'07 · OPERAÇÃO',title:'Monitoramento e manutenção',description:'Inspeção, limpeza e acompanhamento do desempenho das instalações.'},
  {id:'agro',eyebrow:'08 · AGRONEGÓCIO',title:'Soluções para o campo',description:'Coberturas rurais com geração solar integrada à atividade produtiva.'},
  {id:'aeroporto',eyebrow:'09 · AVIAÇÃO',title:'Energia nos aeroportos',description:'Hangar solar, aviação executiva, operações em solo e recarga de veículos.'},
  {id:'porto',eyebrow:'10 · LOGÍSTICA MARÍTIMA',title:'Energia para os portos',description:'Terminais de contêineres, armazenagem, guindastes e infraestrutura portuária integrada à geração solar.'},
]);
// Eight original photos over the field, then two brief sector-specific appearances.
export const GALLERY_STAGES=Object.freeze([...Array.from({length:8},(_,i)=>({start:6.20+i*.05375,end:6.20+(i+1)*.05375})),{start:6.765,end:6.815},{start:6.925,end:6.975}]);
export const GALLERY = Object.freeze({ start: GALLERY_STAGES[0].start, end: GALLERY_STAGES[GALLERY_STAGES.length-1].end, stageCount: SERVICE_FRAMES.length });
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(t:number)=>{const v=clamp(t);return v*v*(3-2*v)};
export interface GalleryState {
  active: boolean;
  index: number;
  count: number;
  sceneDim: number;
  panelPosition: number;
  progress: number;
  enter: number;
  leave: number;
}
/** Pure scroll mapping, reversible and independent of frame rate/timers. */
export function serviceGalleryAt(T:number, reducedMotion=false):GalleryState {
  const count=SERVICE_FRAMES.length;
  const index=GALLERY_STAGES.findIndex(s=>T>=s.start&&T<s.end);
  if(!Number.isFinite(T)||index<0)return {active:false,index:-1,count,sceneDim:0,panelPosition:0,progress:0,enter:0,leave:0};
  const window=GALLERY_STAGES[index];const within=clamp((T-window.start)/(window.end-window.start));const t=(index+within)/count;
  const enter=reducedMotion?1:smooth(within/.10);
  const leave=reducedMotion?1:1-smooth((within-.90)/.10);
  const envelope=enter*leave;
  return {active:true,index,count,sceneDim:envelope*.86,
    panelPosition:within,progress:t,enter,leave};
}
/** Only the current frame can be visible. The old floating-card animation
 * allowed two opposite-side photographs to overlap during crossfades, producing
 * the illusion of an uncropped strip of a neighboring image at either edge.
 * This enforces a one-photo-at-a-time transition through the world itself. */
export function serviceFrameOpacity(state:GalleryState, frameIndex:number):number {
  if(!state.active || state.index!==frameIndex)return 0;
  return state.enter*state.leave;
}

/** The scroll never freezes the world. Photographs and 3D miniature are
 * overlays within the existing field scene, not a separate cinematic chapter. */
export function galleryBackgroundTime(T:number):number { return T; }
