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
export const GALLERY = Object.freeze({ start: 6.64, end: 6.98, stageCount: SERVICE_FRAMES.length });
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
  if(!Number.isFinite(T)||T<GALLERY.start||T>=GALLERY.end)
    return {active:false,index:-1,count,sceneDim:0,panelPosition:0,progress:0,enter:0,leave:0};
  const t=clamp((T-GALLERY.start)/(GALLERY.end-GALLERY.start));
  const p=Math.min(count-1e-6,t*count);
  const index=Math.floor(p);
  const within=p-index;
  const enter=reducedMotion?1:smooth(within/.18);
  const leave=reducedMotion?1:1-smooth((within-.80)/.20);
  const envelope=reducedMotion?1:smooth(t/.045)*(1-smooth((t-.967)/.033));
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
