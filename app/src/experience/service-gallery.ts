/**
 * Galeria de serviços ancorada aos objetos do percurso cinematográfico.
 * Uma camada global, dez quadros exclusivos, sem capítulo extra ou congelamento.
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
  {id:'estadio',eyebrow:'11 · ESPORTE',title:'Estádios solares',description:'Coberturas fotovoltaicas, refletores e infraestrutura de energia integrada ao esporte.'},
]);
// Indexed by SERVICE_FRAMES (asset order remains stable); windows follow the
// actual world and camera shots, not ten equal pieces of the rural chapter.
export const GALLERY_STAGES=Object.freeze([
 {start:1.005,end:1.22},      // industry: exterior, before the interior dive
 {start:6.25375,end:6.3075}, // ground array: original approved window
 {start:5.265,end:5.435},    // HOUSE at T=5.35
 {start:5.70,end:5.85},      // CARPORT at T=5.78
 {start:4.905,end:5.015},    // approach to POSTO chargers
 {start:6.355,end:6.445},    // BESS beside utility-scale plant
 {start:6.645,end:6.695},    // maintenance at highway station (-1110,22), after barn
 {start:6.57625,end:6.63},   // barn: original approved window
 {start:6.765,end:6.815},    // airport: original approved window
 {start:6.925,end:6.975},    // port: original approved window
 {start:5.575,end:5.685},    // stadium: descend through open roof to pitch
]);
export const GALLERY_ROUTE=Object.freeze(GALLERY_STAGES.map((_,i)=>i).sort((a,b)=>GALLERY_STAGES[a].start-GALLERY_STAGES[b].start));
/** The camera's damped time is the authority, also on reverse scroll. */
export function serviceGalleryClock(T:number,ts:number,reducedMotion=false){return reducedMotion?T:ts;}
export const GALLERY = Object.freeze({ start: GALLERY_STAGES[0].start, end: Math.max(...GALLERY_STAGES.map(s=>s.end)), stageCount: SERVICE_FRAMES.length });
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
  const window=GALLERY_STAGES[index];const within=clamp((T-window.start)/(window.end-window.start));const t=(GALLERY_ROUTE.indexOf(index)+within)/count;
  const enter=reducedMotion?1:smooth(within/.25);
  const leave=reducedMotion?1:1-smooth((within-.78)/.22);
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
 * overlays on the original world throughout the route, not a separate chapter. */
export function galleryBackgroundTime(T:number):number { return T; }
