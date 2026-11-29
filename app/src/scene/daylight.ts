/**
 * Iluminação por horário — APENAS VISUAL. Não alimenta nenhuma estimativa energética.
 * Trajetória solar genérica (latitude −20°, equinócio). Convenção: −Z = norte, +X = leste.
 */
import * as THREE from 'three';

const LAT = THREE.MathUtils.degToRad(-20);

/** Elevação/azimute aproximados para a hora local solar (declinação 0). */
export function sunAngles(hour: number): { elevation: number; azimuth: number } {
  const H = THREE.MathUtils.degToRad((hour - 12) * 15);
  const sinEl = Math.cos(LAT) * Math.cos(H);
  const elevation = Math.asin(THREE.MathUtils.clamp(sinEl, -1, 1));
  // azimute medido a partir do norte, sentido horário (leste = +90°)
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(0) * Math.cos(LAT));
  return { elevation, azimuth: az + Math.PI };
}
/** Direção unitária do sol na convenção da cena. */
export function sunDirection(hour: number, out = new THREE.Vector3()): THREE.Vector3 {
  const { elevation, azimuth } = sunAngles(hour);
  const c = Math.cos(elevation);
  // norte = −Z ; leste = +X
  return out.set(Math.sin(azimuth) * c, Math.sin(elevation), -Math.cos(azimuth) * c).normalize();
}

export interface LightKey {
  h: number;
  top: string; horizon: string;
  sky: string; ground: string; hemi: number;
  sun: string; sunI: number;
  fog: string; exposure: number;
  night: number; // 0..1 — luzes artificiais, estrelas, céu noturno
  turbidity: number; rayleigh: number;
}
// Keyframes art-directed. Valores escolhidos visualmente, sem pretensão fotométrica.
const KEYS: LightKey[] = [
  { h: 5.0, top: '#0a1222', horizon: '#1d2a40', sky: '#1c2a44', ground: '#0d1414', hemi: 0.121, sun: '#ff9a6a', sunI: 0.0, fog: '#1a2338', exposure: 0.58, night: 1, turbidity: 6, rayleigh: 1.2 },
  { h: 6.0, top: '#3b4d77', horizon: '#f2b58c', sky: '#6f7fa6', ground: '#2a2a26', hemi: 0.248, sun: '#ffab73', sunI: 0.81, fog: '#c9a99a', exposure: 0.662, night: 0.45, turbidity: 8, rayleigh: 2.4 },
  { h: 7.2, top: '#6b95c4', horizon: '#eadfcf', sky: '#a9c3dc', ground: '#4b4a3c', hemi: 0.413, sun: '#ffd7a8', sunI: 2.97, fog: '#d9d4cb', exposure: 0.6, night: 0, turbidity: 5, rayleigh: 1.6 },
  { h: 12.0, top: '#4a83c4', horizon: '#d3e3ec', sky: '#bcd6ec', ground: '#5d5b48', hemi: 0.522, sun: '#fff6ea', sunI: 4.185, fog: '#dfe6ea', exposure: 0.54, night: 0, turbidity: 3.2, rayleigh: 1.0 },
  { h: 16.2, top: '#5687c0', horizon: '#e8ddca', sky: '#b4cbe0', ground: '#5c5644', hemi: 0.468, sun: '#ffe8c9', sunI: 3.645, fog: '#e4dfd4', exposure: 0.6, night: 0, turbidity: 4.5, rayleigh: 1.3 },
  { h: 17.4, top: '#24334e', horizon: '#efb18d', sky: '#5c647b', ground: '#383b32', hemi: 0.39, sun: '#ffd19a', sunI: 3.15, fog: '#a18b80', exposure: 0.65, night: 0.12, turbidity: 6.5, rayleigh: 1.9 },
  { h: 18.1, top: '#28365f', horizon: '#e3865a', sky: '#5b5f86', ground: '#2b2522', hemi: 0.33, sun: '#ff7f4f', sunI: 1.013, fog: '#b98276', exposure: 0.72, night: 0.55, turbidity: 10, rayleigh: 3.0 },
  { h: 19.0, top: '#0f1830', horizon: '#2c3452', sky: '#24304f', ground: '#121616', hemi: 0.187, sun: '#ff6a45', sunI: 0.0, fog: '#2a2f48', exposure: 0.607, night: 0.92, turbidity: 6, rayleigh: 1.5 },
  { h: 21.0, top: '#060c1a', horizon: '#17203a', sky: '#142038', ground: '#0a0f10', hemi: 0.176, sun: '#ff6a45', sunI: 0.0, fog: '#141c30', exposure: 0.58, night: 1, turbidity: 6, rayleigh: 1.0 },
];

const ca = new THREE.Color(), cb = new THREE.Color();
export interface LightState {
  top: THREE.Color; horizon: THREE.Color;
  sky: THREE.Color; ground: THREE.Color; hemi: number; sun: THREE.Color; sunI: number;
  fog: THREE.Color; exposure: number; night: number; turbidity: number; rayleigh: number;
}
export function lightAt(hour: number): LightState {
  const h = THREE.MathUtils.clamp(hour, KEYS[0].h, KEYS[KEYS.length - 1].h);
  let i = 0;
  while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = THREE.MathUtils.smoothstep(h, a.h, b.h);
  const mix = (x: string, y: string) => ca.set(x).lerp(cb.set(y), t).clone();
  const lerp = (x: number, y: number) => x + (y - x) * t;
  return {
    top: mix(a.top, b.top), horizon: mix(a.horizon, b.horizon),
    sky: mix(a.sky, b.sky), ground: mix(a.ground, b.ground), hemi: lerp(a.hemi, b.hemi),
    sun: mix(a.sun, b.sun), sunI: lerp(a.sunI, b.sunI), fog: mix(a.fog, b.fog), exposure: lerp(a.exposure, b.exposure),
    night: lerp(a.night, b.night), turbidity: lerp(a.turbidity, b.turbidity), rayleigh: lerp(a.rayleigh, b.rayleigh),
  };
}

export { TIME_PRESETS, HOUR_MIN, HOUR_MAX, formatHour } from '../core/time.ts';
