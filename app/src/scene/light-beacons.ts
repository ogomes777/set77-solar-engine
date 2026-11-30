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
  label: string;
  focus?: string;
  lift: number;
  from: number;
  to: number;
}

export const LIGHT_BEACONS: readonly LightBeacon[] = [
  { id: 'empresa', zone: 'industrial', anchor: 'modulos', label: 'Cobertura da empresa', lift: 6, from: 0.98, to: 4.92 },
  { id: 'mansao', zone: 'casa', anchor: 'casa_pv', label: 'Mansão solar', lift: 5, from: 4.65, to: 6.12 },
  { id: 'futebol', zone: 'estadio', anchor: 'estadio_pv', label: 'Campo de futebol', lift: 7, from: 4.75, to: 6.15 },
  { id: 'estacionamento', zone: 'carport', anchor: 'carport_pv', label: 'Estacionamento solar', lift: 5, from: 4.9, to: 6.18 },
  { id: 'posto', zone: 'posto', anchor: 'posto_pv', label: 'Posto solar', lift: 5, from: 4.65, to: 6.08 },
  { id: 'recarga', zone: 'carport', anchor: 'carport_recarga', label: 'Recarga elétrica', focus: 'carport_recarga', lift: 4, from: 5.12, to: 6.18 },
  { id: 'recarga_posto', zone: 'posto', anchor: 'posto_recarga', label: 'Recarga no posto', focus: 'posto_recarga', lift: 4, from: 4.98, to: 6.10 },
  { id: 'usina', zone: 'usina', anchor: 'usina_mesas', label: 'Usina solar em solo', lift: 11, from: 5.95, to: 7.02 },
  { id: 'baterias', zone: 'usina', anchor: 'usina_bateria', label: 'Sistema de baterias', focus: 'usina_bateria', lift: 5, from: 6.04, to: 7.02 },
  { id: 'curral', zone: 'curral', anchor: 'curral_pv', label: 'Curral solar', lift: 7, from: 6.0, to: 7.02 },
];
