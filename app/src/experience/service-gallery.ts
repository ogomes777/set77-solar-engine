/**
 * Galeria de serviços em primeiro plano no ato O CAMPO.
 * NÃO cria capítulo novo. Transfere a atenção do scroll do cenário 3D para
 * oito quadros fotográficos, e depois devolve ao mundo original.
 *
 * Imagens autorais geradas por IA para demonstração — não são cases reais.
 */
export interface ServiceFrame {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  atlasColumn: number;
  atlasRow: number;
}
export const SERVICE_FRAMES: readonly ServiceFrame[] = Object.freeze([
  {id:'industria',eyebrow:'01 · INDÚSTRIA',title:'Grandes coberturas',description:'Geração distribuída em centros logísticos e operações industriais.',atlasColumn:0,atlasRow:0},
  {id:'usina',eyebrow:'02 · UTILITY SCALE',title:'Usinas em solo',description:'Infraestrutura fotovoltaica para grandes áreas e geração em escala.',atlasColumn:1,atlasRow:0},
  {id:'residencia',eyebrow:'03 · RESIDENCIAL',title:'Energia em casa',description:'Autoconsumo com módulos integrados à arquitetura.',atlasColumn:2,atlasRow:0},
  {id:'carport',eyebrow:'04 · CARPORT',title:'Estacionamentos solares',description:'Sombras que protegem os veículos e produzem energia.',atlasColumn:3,atlasRow:0},
  {id:'recarga',eyebrow:'05 · MOBILIDADE',title:'Recarga elétrica',description:'Infraestrutura de recarga conectada a uma nova matriz energética.',atlasColumn:0,atlasRow:1},
  {id:'bess',eyebrow:'06 · ARMAZENAMENTO',title:'Sistemas de baterias',description:'Armazenamento BESS para apoiar a flexibilidade e continuidade operacional.',atlasColumn:1,atlasRow:1},
  {id:'operacao',eyebrow:'07 · OPERAÇÃO',title:'Monitoramento e manutenção',description:'Inspeção, limpeza e acompanhamento do desempenho das instalações.',atlasColumn:2,atlasRow:1},
  {id:'agro',eyebrow:'08 · AGRONEGÓCIO',title:'Soluções para o campo',description:'Coberturas rurais com geração solar integrada à atividade produtiva.',atlasColumn:3,atlasRow:1},
]);
export const GALLERY = Object.freeze({ start: 6.24, end: 6.97, stageCount: SERVICE_FRAMES.length });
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
/** During gallery, the WebGL camera drifts only slightly: scroll belongs to cards.
 * Transition to next act happens underneath a full-width crossfade. */
export function galleryBackgroundTime(T:number):number {
  if(!Number.isFinite(T)||T<=GALLERY.start||T>=7.01)return T;
  if(T<=GALLERY.end) return GALLERY.start+.12*smooth((T-GALLERY.start)/(GALLERY.end-GALLERY.start));
  return GALLERY.start+.12+(7.01-GALLERY.start-.12)*smooth((T-GALLERY.end)/(7.01-GALLERY.end));
}
