/**
 * SHOT TABLE — fonte de verdade do filme (puro, sem three, testado em tests/shots.test.ts).
 * Tempo do filme T em "unidades de ato": o ato i ocupa [i, i+1). T deriva do scroll nativo (film-director.ts).
 * Coordenadas no mundo da cena (metros, Y para cima, −Z = norte). Lente = distância focal equivalente full-frame.
 */
import type { FlowStepId } from '../core/solar-engine.ts';

export type Vec3 = [number, number, number];
export interface ShotKey {
  T: number; eye: Vec3; target: Vec3; lens: number;
  /** enquadramento próprio para retrato (não é crop do desktop) */
  portrait?: { eye?: Vec3; target?: Vec3; lens?: number };
}
export type ActId = 'lugar' | 'superficie' | 'celula' | 'caminho' | 'controlar' | 'escalas' | 'configurar' | 'decidir';
export interface Act { id: ActId; index: number; kicker: string; title: string; /** T que representa o ato quando não há movimento (reduced-motion / poster) */ hold: number }

export const ACTS: ReadonlyArray<Act> = Object.freeze([
  { id: 'lugar', index: 0, kicker: '00 · O lugar', title: 'A energia tem uma arquitetura.', hold: 0.62 },
  { id: 'superficie', index: 1, kicker: '01 · A superfície', title: 'Tudo começa na superfície.', hold: 1.62 },
  { id: 'celula', index: 2, kicker: '02 · A célula', title: 'Precisão, módulo por módulo.', hold: 2.85 },
  { id: 'caminho', index: 3, kicker: '03 · O caminho', title: 'Da luz ao uso.', hold: 3.8 },
  { id: 'controlar', index: 4, kicker: '04 · Explorar', title: 'Explore o sistema.', hold: 4.6 },
  { id: 'escalas', index: 5, kicker: '05 · Outras escalas', title: 'Outra escala. A mesma possibilidade.', hold: 5.55 },
  { id: 'configurar', index: 6, kicker: '06 · Configurar', title: 'Comece pelo seu cenário.', hold: 6.5 },
  { id: 'decidir', index: 7, kicker: '07 · Decidir', title: 'Entenda antes de decidir.', hold: 7.5 },
]);
export const FILM_END = ACTS.length; // 8

// Referências geométricas (ver world.ts / industrial-layout.ts): galpão centrado em (0, ·, −8); módulo-herói macro em (10,10; 9,55; 0,79);
// oitão oeste com equipamentos em x = −27; cumeeira y ≈ 10,3.
export const SHOTS: ReadonlyArray<ShotKey> = Object.freeze([
  // 00 · O LUGAR — drone desce em arco suave; galpão no terço direito, céu e espaço negativo à esquerda para o título
  { T: 0.0, eye: [84, 23, 112], target: [-19, 8, -12], lens: 35, portrait: { eye: [66, 36, 146], target: [2, 6.5, -8], lens: 28 } },
  { T: 0.55, eye: [74, 18.5, 102], target: [-15, 8.4, -11], lens: 35, portrait: { eye: [50, 25, 116], target: [3, 6.8, -7], lens: 28 } },
  { T: 1.0, eye: [56, 17, 74], target: [-6, 8.6, -7], lens: 35, portrait: { eye: [44, 26, 104], target: [4, 7, -6], lens: 28 } },
  // 01 · A SUPERFÍCIE — travelling lateral sobre a água sul, descendo até o bloco do módulo-herói
  { T: 1.55, eye: [36, 15.5, 30], target: [11, 9.7, -1.5], lens: 40, portrait: { eye: [30, 19, 40], target: [11, 9.5, -1], lens: 30 } },
  { T: 2.0, eye: [17.5, 12.2, 8.4], target: [10.4, 9.6, 0.9], lens: 50, portrait: { eye: [16, 13.5, 11], target: [10.3, 9.6, 1], lens: 36 } },
  // 02 · A CÉLULA — dolly macro: vidro, células, barramentos, moldura e fixação em proporção real
  { T: 2.5, eye: [11.6, 10.35, 2.9], target: [10.15, 9.56, 0.85], lens: 70, portrait: { eye: [11.9, 10.6, 3.3], target: [10.15, 9.56, 0.85], lens: 50 } },
  { T: 2.85, eye: [9.0, 9.82, 2.62], target: [9.85, 9.5, 1.55], lens: 85, portrait: { eye: [8.9, 9.95, 2.85], target: [9.85, 9.5, 1.5], lens: 60 } },
  { T: 3.05, eye: [9.2, 10.6, 3.4], target: [9.0, 9.7, 0.5], lens: 50, portrait: { eye: [9.2, 11.0, 4.0], target: [9.0, 9.7, 0.5], lens: 40 } },
  // 03 · O CAMINHO — sobe pela eletrocalha da cumeeira, desce pelo oitão oeste até as proteções e inversores
  { T: 3.3, eye: [4, 15.5, 9], target: [-16, 10.4, -8], lens: 35, portrait: { eye: [6, 18, 13], target: [-14, 10, -8], lens: 28 } },
  { T: 3.6, eye: [-40, 13, 7], target: [-27.4, 5.5, -6], lens: 35, portrait: { eye: [-44, 15, 11], target: [-27.4, 5, -5], lens: 28 } },
  { T: 3.85, eye: [-35.5, 3.3, 7.2], target: [-27.3, 1.9, -1.2], lens: 35, portrait: { eye: [-37.5, 3.8, 9.5], target: [-27.3, 1.9, -1], lens: 26 } },
  { T: 4.05, eye: [-41, 5, 12], target: [-28, 2, 1], lens: 32, portrait: { eye: [-45, 7, 17], target: [-28, 2.2, 1], lens: 26 } },
  // 04 · CONTROLAR — hero shot 3/4 sudoeste (equipamentos + cobertura); o visitante assume e retorna a esta pose
  { T: 4.4, eye: [-74, 31, 62], target: [-4, 4, -5], lens: 32, portrait: { eye: [-78, 44, 96], target: [-6, 4, -6], lens: 26 } },
  { T: 4.95, eye: [-72, 30, 60], target: [-4, 4, -5], lens: 32, portrait: { eye: [-76, 43, 94], target: [-6, 4, -6], lens: 26 } },
  // 05 · OUTRAS ESCALAS — afasta até o território (via, linha de distribuição, mata): a escala muda, o mundo é o mesmo
  { T: 5.55, eye: [-150, 118, 232], target: [10, 0, -20], lens: 30, portrait: { eye: [-200, 210, 380], target: [0, 0, -10], lens: 24 } },
  { T: 6.0, eye: [-104, 86, 182], target: [6, 2, -16], lens: 32, portrait: { eye: [-130, 160, 300], target: [0, 2, -10], lens: 26 } },
  // 06 · CONFIGURAR — câmera estável sobre a cobertura: o resumo do configurador altera os módulos ao fundo
  { T: 6.4, eye: [92, 58, 92], target: [-30, 4, -12], lens: 34, portrait: { eye: [70, 80, 120], target: [4, 4, -8], lens: 26 } },
  { T: 7.0, eye: [90, 56, 90], target: [-30, 4, -12], lens: 34, portrait: { eye: [68, 78, 118], target: [4, 4, -8], lens: 26 } },
  // 07 · DECIDIR — volta ao plano de abertura com a luz mais madura; CTA uma vez
  { T: 7.45, eye: [74, 18.5, 102], target: [-15, 8.4, -11], lens: 35, portrait: { eye: [64, 34, 150], target: [2, 6, -8], lens: 26 } },
  { T: 8.0, eye: [73, 18, 101], target: [-15, 8.4, -11], lens: 35, portrait: { eye: [62, 33, 148], target: [2, 6, -8], lens: 26 } },
]);

/** Luz cenográfica ao longo do filme (horário VISUAL; nunca altera estimativas). */
export const LIGHT_CUES: ReadonlyArray<{ T: number; hour: number }> = Object.freeze([
  { T: 0, hour: 16.4 }, { T: 2, hour: 16.7 }, { T: 4, hour: 16.9 }, { T: 6.5, hour: 17.1 }, { T: 7.3, hour: 17.25 }, { T: 8, hour: 17.65 },
]);

/** Fluxo didático por trecho do ato 03 (CC → inversor → CA). */
export const FLOW_CUES: ReadonlyArray<{ T0: number; T1: number; step: FlowStepId }> = Object.freeze([
  { T0: 3.0, T1: 3.28, step: 'modulo' },
  { T0: 3.28, T1: 3.62, step: 'cc' },
  { T0: 3.62, T1: 3.9, step: 'inversor' },
  { T0: 3.9, T1: 4.25, step: 'consumo' },
]);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ramp = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));

/** FOV vertical (graus) de uma lente full-frame, com filme de 35 mm aplicado à maior dimensão — mesma regra de THREE.PerspectiveCamera.setFocalLength. */
export function fovForLens(mm: number, aspect: number): number {
  if (!(mm > 0) || !(aspect > 0)) throw Error('lente/aspecto inválidos');
  const filmHeight = 35 / Math.max(aspect, 1);
  return (2 * Math.atan(filmHeight / 2 / mm) * 180) / Math.PI;
}
export const isPortrait = (aspect: number) => aspect < 0.9;

/** Chaves resolvidas para a orientação atual (retrato usa override ou herda). */
export function keysFor(aspect: number): Array<{ T: number; eye: Vec3; target: Vec3; lens: number }> {
  const p = isPortrait(aspect);
  return SHOTS.map((k) => ({ T: k.T, eye: (p && k.portrait?.eye) || k.eye, target: (p && k.portrait?.target) || k.target, lens: (p && k.portrait?.lens) || k.lens }));
}
/** Segmento e fração suavizada para T (usado pela trilha Catmull-Rom). */
export function segmentAt(T: number, keys: ReadonlyArray<{ T: number }> = SHOTS): { i: number; f: number; u: number } {
  const n = keys.length; const t = clamp(T, keys[0].T, keys[n - 1].T);
  let i = 0; while (i < n - 2 && t > keys[i + 1].T) i++;
  const a = keys[i].T, b = keys[i + 1].T; const f = b === a ? 0 : (t - a) / (b - a);
  const fe = smooth(f) * 0.55 + f * 0.45; // intenção → movimento → repouso, sem parada brusca
  return { i, f: fe, u: (i + fe) / (n - 1) };
}
export function lensAt(T: number, aspect: number): number {
  const keys = keysFor(aspect); const { i, f } = segmentAt(T, keys);
  return keys[i].lens + (keys[i + 1].lens - keys[i].lens) * f;
}
export function hourAt(T: number): number {
  const c = LIGHT_CUES; const t = clamp(T, c[0].T, c[c.length - 1].T);
  let i = 0; while (i < c.length - 2 && t > c[i + 1].T) i++;
  return c[i].hour + (c[i + 1].hour - c[i].hour) * smooth((t - c[i].T) / (c[i + 1].T - c[i].T));
}
export function flowAt(T: number): { visible: boolean; step: FlowStepId | null } {
  const cue = FLOW_CUES.find((c) => T >= c.T0 && T < c.T1);
  return { visible: !!cue, step: cue?.step ?? null };
}
export function actAt(T: number): Act { return ACTS[Math.min(ACTS.length - 1, Math.max(0, Math.floor(T)))]; }
/** Escurecimento do mundo para leitura do DOM nos atos de conteúdo (05–07). Mantém o mesmo mundo visível. */
export function veilAt(T: number): number {
  return 0.76 * ramp(T, 4.92, 5.18) * (1 - ramp(T, 6.05, 6.35)) + 0.14 * ramp(T, 6.05, 6.35) * (1 - ramp(T, 7.0, 7.25)) + 0.62 * ramp(T, 7.05, 7.4);
}
/** Módulos exibidos: filme mostra a cobertura completa; configurar/explorar refletem o estado. */
export function modulesFollowStateAt(T: number): boolean { return T >= 6.05 && T < 7.05; }
