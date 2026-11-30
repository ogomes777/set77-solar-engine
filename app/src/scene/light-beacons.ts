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
  { id: 'curral', zone: 'curral', anchor: 'curral_pv', label: 'Curral solar', lift: 7, from: 6.0, to: 8 },
];

/** Reveal is monotonic within the visit, even when the scroll reverses. */
export function discoveredThrough(previous: number, current: number): number {
  return Math.max(previous, current);
}
export interface BeaconScreenPoint { id: string; x: number; y: number; distance: number; visible: boolean }
export interface BeaconPlacement extends BeaconScreenPoint { edge: boolean; angle: number }
/** Pack rather than cull. Every discovered point gets a distinct tappable position.
 * A location outside the camera frustum becomes a directional edge indicator.
 */
export function layoutBeacons(points: readonly BeaconScreenPoint[], width: number, height: number): BeaconPlacement[] {
  const left = Math.min(35, width / 4), right = Math.max(left, width - left);
  const top = Math.min(106, height * .24), bottom = Math.max(top, height - Math.min(76, height * .15));
  const midX = (left + right) / 2, midY = (top + bottom) / 2;
  const gap = Math.min(62, Math.max(30, (right - left) / 3), Math.max(30, (bottom - top) / 3));
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const placed: BeaconPlacement[] = [];
  const grid: Array<{x: number; y: number}> = [];
  for (let y = top; y <= bottom + .01; y += gap) for (let x = left; x <= right + .01; x += gap) grid.push({x,y});
  // Prefer visible locations, then nearest locations, so the field-center marker stays at the field.
  const sorted = [...points].sort((a,b) => Number(b.visible) - Number(a.visible) || a.distance - b.distance);
  for (const point of sorted) {
    let dx = point.x - midX, dy = point.y - midY;
    if (Math.abs(dx) + Math.abs(dy) < .01) dy = 1;
    const angle = Math.atan2(dy, dx);
    const edge = !point.visible || point.x < left || point.x > right || point.y < top || point.y > bottom;
    const stretch = Math.min((right-midX)/Math.max(Math.abs(dx), .001), (bottom-midY)/Math.max(Math.abs(dy), .001));
    const desired = edge ? {x: clamp(midX+dx*stretch,left,right), y: clamp(midY+dy*stretch,top,bottom)} : {x: point.x, y: point.y};
    const free = (x: number,y: number) => placed.every(p => Math.hypot(x-p.x,y-p.y) >= gap-.1);
    let pos = desired;
    if (!free(pos.x,pos.y)) {
      const candidates = grid.filter(p => free(p.x,p.y)).sort((a,b) => Math.hypot(a.x-desired.x,a.y-desired.y)-Math.hypot(b.x-desired.x,b.y-desired.y));
      if (candidates.length) pos = candidates[0];
      else {
        // Tiny viewport: maximize separation without ever deleting a marker.
        const best = [...grid].sort((a,b) => Math.min(...placed.map(p=>Math.hypot(b.x-p.x,b.y-p.y)))-Math.min(...placed.map(p=>Math.hypot(a.x-p.x,a.y-p.y))));
        if (best.length) pos = best[0];
      }
    }
    placed.push({...point,...pos,edge,angle});
  }
  return placed;
}
