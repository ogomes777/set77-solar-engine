/**
 * Faróis de descoberta do filme: cada lâmpada aponta para uma âncora 3D
 * que já existe e abre a mesma inspeção real, sem hotspots fictícios.
 * Intervalos em T (capítulos da timeline), não timestamps de relógio.
 */
import type { ZoneId } from '../experience/territory-plan.ts';

export interface LightBeacon {
  id: string;
  zone: ZoneId;
  anchor: string;
  /** Optional visual anchor; the inspection target is still the existing hotspot. */
  projectAnchor?: string;
  label: string;
  focus?: string;
  lift: number;
  from: number;
  to: number;
}

export const LIGHT_BEACONS: readonly LightBeacon[] = [
  { id: 'empresa', zone: 'industrial', anchor: 'modulos', label: 'Cobertura da empresa', lift: 6, from: 0.98, to: 8 },
  { id: 'mansao', zone: 'casa', anchor: 'casa_pv', label: 'Mansão solar', lift: 5, from: 4.65, to: 8 },
  { id: 'futebol', zone: 'estadio', anchor: 'estadio_pv', projectAnchor: 'estadio_campo', label: 'Campo de futebol', lift: 24, from: 4.75, to: 8 },
  { id: 'estacionamento', zone: 'carport', anchor: 'carport_pv', label: 'Estacionamento solar', lift: 5, from: 4.9, to: 8 },
  { id: 'posto', zone: 'posto', anchor: 'posto_pv', label: 'Posto solar', lift: 5, from: 4.65, to: 8 },
  { id: 'recarga', zone: 'carport', anchor: 'carport_recarga', label: 'Recarga elétrica', focus: 'carport_recarga', lift: 4, from: 5.12, to: 8 },
  { id: 'recarga_posto', zone: 'posto', anchor: 'posto_recarga', label: 'Recarga no posto', focus: 'posto_recarga', lift: 4, from: 4.98, to: 8 },
  { id: 'usina', zone: 'usina', anchor: 'usina_mesas', label: 'Usina solar em solo', lift: 11, from: 5.95, to: 8 },
  { id: 'baterias', zone: 'usina', anchor: 'usina_bateria', label: 'Sistema de baterias', focus: 'usina_bateria', lift: 5, from: 6.04, to: 8 },
  { id: 'curral', zone: 'curral', anchor: 'curral_pv', label: 'Curral solar', lift: 10, from: 6.0, to: 8 },
  {id:'aeroporto',zone:'aeroporto',anchor:'aeroporto_pv',label:'Aeroporto solar',lift:18,from:6.66,to:8},
  {id:'porto',zone:'porto',anchor:'porto_logistica',label:'Porto solar',lift:24,from:6.84,to:8},
];

/** Reveal is monotonic within the visit, even when the scroll reverses. */
export function discoveredThrough(previous: number, current: number): number {
  return Math.max(previous, current);
}
export interface BeaconScreenPoint { id: string; x: number; y: number; distance: number; visible: boolean }
export interface BeaconPlacement extends BeaconScreenPoint { opacity: number }
/** Distâncias em metros do mundo 3D; equipamentos pequenos desaparecem antes dos grandes complexos. */
export function beaconRange(id: string): readonly [number,number] {
  if(id==='aeroporto'||id==='porto')return [650,1150];
  if(id==='curral')return [320,620];
  if (id==='empresa') return [145,260];
  if (id==='recarga'||id==='recarga_posto'||id==='baterias') return [165,300];
  if (id==='futebol'||id==='usina') return [325,490];
  return [235,395];
}
/** Smoothstep de distância: o marcador deixa de existir visualmente antes de sair do orçamento. */
export function beaconOpacity(id: string, distance: number): number {
  const [near,far]=beaconRange(id);
  const t=Math.max(0,Math.min(1,(distance-near)/(far-near)));
  return 1-t*t*(3-2*t);
}
/** Só locais próximos e realmente enquadrados. Nenhum marcador fantasma na borda.
 * Desempate local e limitado para evitar sobreposição sem deslocar para outro bairro.
 */
export function layoutBeacons(points: readonly BeaconScreenPoint[], width: number, height: number): BeaconPlacement[] {
  if(width<=0||height<=0) return [];
  const left=26,right=width-26,top=48,bottom=height-35;
  const gap=width<700?43:52;
  const placed: BeaconPlacement[]=[];
  const offsets=[[0,0],[-gap,0],[gap,0],[0,-gap],[0,gap],[-gap,-gap],[gap,-gap],[-gap,gap],[gap,gap]];
  for(const point of [...points].sort((a,b)=>a.distance-b.distance)){
    if(!point.visible||!Number.isFinite(point.x)||!Number.isFinite(point.y)) continue;
    if(point.x<left||point.x>right||point.y<top||point.y>bottom) continue;
    const opacity=beaconOpacity(point.id,point.distance);
    if(opacity<=.015) continue;
    const pos=offsets.map(([dx,dy])=>({x:point.x+dx,y:point.y+dy})).find(p=>p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom&&placed.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=gap-.1));
    if(!pos) continue; // só em aglomeração real; volta assim que o enquadramento abre
    placed.push({...point,...pos,opacity});
  }
  return placed;
}
