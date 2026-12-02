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
export type ActId = 'lugar' | 'superficie' | 'celula' | 'caminho' | 'rede' | 'cidade' | 'campo' | 'decidir';
export interface Act { id: ActId; index: number; kicker: string; title: string; /** T que representa o ato quando não há movimento (reduced-motion / poster) */ hold: number }

export const ACTS: ReadonlyArray<Act> = Object.freeze([
  { id: 'lugar', index: 0, kicker: 'O lugar', title: 'A energia tem uma arquitetura.', hold: 0.62 },
  { id: 'superficie', index: 1, kicker: 'A superfície', title: 'Tudo começa na superfície.', hold: 1.62 },
  { id: 'celula', index: 2, kicker: 'A célula', title: 'Precisão, módulo por módulo.', hold: 2.54 },
  { id: 'caminho', index: 3, kicker: 'O caminho', title: 'Da luz ao uso.', hold: 3.8 },
  { id: 'rede', index: 4, kicker: 'A rede', title: 'A energia segue pela rede.', hold: 4.88 },
  { id: 'cidade', index: 5, kicker: 'A cidade', title: 'A cidade acende aos poucos.', hold: 5.35 },
  { id: 'campo', index: 6, kicker: 'O campo', title: 'Do telhado ao território.', hold: 6.49 },
  { id: 'decidir', index: 7, kicker: 'Decidir', title: 'Seu cenário, no mesmo mundo.', hold: 7.5 },
]);
export const FILM_END = ACTS.length; // 8

// Referências geométricas (ver world.ts / industrial-layout.ts / territory-plan.ts): galpão centrado em (0, ·, −8); módulo-herói em (10,10; 9,55; 0,79);
// oitão oeste com equipamentos em x = −27; cumeeira y ≈ 10,3; subestação (−392, 68); cidade x −735…−410; estádio (−649, −118); campo x −1140…−785.
export const SHOTS: ReadonlyArray<ShotKey> = Object.freeze([
  // 00 · O LUGAR — drone desce em arco suave; galpão no terço direito, céu e espaço negativo à esquerda para o título
  { T: 0.0, eye: [84, 23, 112], target: [-19, 8, -12], lens: 35, portrait: { eye: [66, 36, 146], target: [2, 6.5, -8], lens: 28 } },
  { T: 0.55, eye: [74, 18.5, 102], target: [-15, 8.4, -11], lens: 35, portrait: { eye: [50, 25, 116], target: [3, 6.8, -7], lens: 28 } },
  { T: 1.0, eye: [56, 17, 74], target: [-6, 8.6, -7], lens: 35, portrait: { eye: [44, 26, 104], target: [4, 7, -6], lens: 28 } },
  // 01 · A SUPERFÍCIE — travelling lateral sobre a água sul, descendo até o bloco do módulo-herói
  { T: 1.55, eye: [36, 15.5, 30], target: [11, 9.7, -1.5], lens: 40, portrait: { eye: [30, 19, 40], target: [11, 9.5, -1], lens: 30 } },
  { T: 2.0, eye: [17.5, 12.2, 8.4], target: [10.4, 9.6, 0.9], lens: 50, portrait: { eye: [16, 13.5, 11], target: [10.3, 9.6, 1], lens: 36 } },
  // 02 · A CÉLULA — o MESMO módulo do telhado flutua, abre em camadas e volta à matriz original (experience/exploded.ts)
  // Módulo-herói: centro ≈ (10,10; 9,55; 0,79); pilha explodida ocupa ~1,7 m acima dele. A câmera nunca desce abaixo de 1 m da cobertura.
  { T: 2.12, eye: [13.4, 11.2, 4.9], target: [10.1, 9.62, 0.8], lens: 50, portrait: { eye: [14.9, 12.3, 7.2], target: [10.1, 9.7, 0.8], lens: 36 } },
  { T: 2.3, eye: [12.6, 11.7, 5.4], target: [10.8, 10.25, 0.85], lens: 44, portrait: { eye: [12.8, 12.8, 7.4], target: [10.1, 10.2, 2.0], lens: 32 } },
  { T: 2.47, eye: [10.6, 12.2, 5.3], target: [10.8, 10.55, 0.88], lens: 38, portrait: { eye: [10.4, 13.1, 7.2], target: [10.1, 10.35, 3.0], lens: 28 } },
  { T: 2.69, eye: [10.0, 12.1, 4.9], target: [10.8, 10.6, 0.9], lens: 38, portrait: { eye: [9.6, 13.0, 6.8], target: [10.1, 10.4, 3.0], lens: 28 } },
  { T: 2.88, eye: [13.4, 11.2, 4.6], target: [10.1, 9.8, 0.82], lens: 48, portrait: { eye: [14.9, 12.3, 6.9], target: [10.1, 9.85, 0.82], lens: 36 } },
  { T: 3.0, eye: [12.0, 11.0, 3.4], target: [9.4, 9.62, 0.6], lens: 42, portrait: { eye: [13.4, 12.0, 5.4], target: [9.4, 9.7, 0.6], lens: 32 } },
  { T: 3.15, eye: [10.6, 12.4, 5.2], target: [8.9, 9.95, -1.5], lens: 36, portrait: { eye: [11.6, 13.6, 7.6], target: [8.9, 10.0, -1.5], lens: 28 } },
  // 03 · O CAMINHO — sobe pela eletrocalha da cumeeira, desce pelo oitão oeste até as proteções e inversores
  { T: 3.3, eye: [4, 15.5, 9], target: [-16, 10.4, -8], lens: 35, portrait: { eye: [6, 18, 13], target: [-14, 10, -8], lens: 28 } },
  { T: 3.6, eye: [-40, 13, 7], target: [-27.4, 5.5, -6], lens: 35, portrait: { eye: [-44, 15, 11], target: [-27.4, 5, -5], lens: 28 } },
  { T: 3.85, eye: [-35.5, 3.3, 7.2], target: [-27.3, 1.9, -1.2], lens: 35, portrait: { eye: [-37.5, 3.8, 9.5], target: [-27.3, 1.9, -1], lens: 26 } },
  { T: 4.05, eye: [-41, 5, 12], target: [-28, 2, 1], lens: 32, portrait: { eye: [-45, 7, 17], target: [-28, 2.2, 1], lens: 26 } },
  // 04 · A REDE — a saída CA passa pela medição e segue pela linha aérea, ao lado da via, até a subestação da cidade
  { T: 4.24, eye: [-72, 15, 64], target: [-50, 5, 25], lens: 32, portrait: { eye: [-80, 20, 82], target: [-50, 5, 25], lens: 24 } },
  // viagem colada nos fios: olho a ~7 m da linha, logo acima dos condutores, lente aberta para sensação de velocidade
  { T: 4.46, eye: [-118, 12.6, 44], target: [-250, 10.2, 37], lens: 26, portrait: { eye: [-116, 13.2, 46], target: [-250, 10, 37], lens: 20 } },
  { T: 4.68, eye: [-286, 12.4, 44.5], target: [-410, 9.5, 37], lens: 26, portrait: { eye: [-284, 13, 46.5], target: [-410, 9.5, 37], lens: 20 } },
  { T: 4.88, eye: [-330, 72, 192], target: [-562, 8, -12], lens: 32, portrait: { eye: [-300, 104, 262], target: [-560, 5, -12], lens: 26 } },
  // Approach the existing avenue charging station before the first-pole ignition.
  { T: 4.96, eye: [-350, 26, 78], target: [-394, 3.5, 22], lens: 35, portrait: { eye: [-347, 34, 87], target: [-394, 3.5, 22], lens: 26 } },
  { T: 5.06, eye: [-355, 22, 70], target: [-395, 3, 22], lens: 35, portrait: { eye: [-351, 31, 86], target: [-395, 3, 22], lens: 25 } },
  // 05 · A CIDADE — a onda de energia parte da subestação; casa, estádio e carport em planos próprios (câmera sobre ruas ou acima das torres)
  // zoom brusco na cidade ainda em preto e branco: o primeiro poste depois da subestação dispara a onda
  { T: 5.12, eye: [-340, 36, 120], target: [-418, 6, 54], lens: 58, portrait: { eye: [-334, 46, 142], target: [-418, 6, 54], lens: 42 } },
  { T: 5.24, eye: [-404, 21, 60], target: [-440, 4, 58], lens: 40, portrait: { eye: [-402, 25, 64], target: [-440, 4, 58], lens: 30 } },
  { T: 5.35, eye: [-431, 13, 40], target: [-446.5, 3, 63], lens: 35, portrait: { eye: [-430, 17, 36.5], target: [-446.5, 3.2, 63], lens: 24 } },
  { T: 5.45, eye: [-468, 86, 52], target: [-600, 10, -60], lens: 32, portrait: { eye: [-464, 98, 56], target: [-600, 8, -60], lens: 26 } },
  { T: 5.52, eye: [-590, 75, -82], target: [-649, 5, -118], lens: 29 },
  { T: 5.57, eye: [-632, 43, -111], target: [-665, 2, -118], lens: 25 },
  { T: 5.62, eye: [-634, 7.8, -106], target: [-668, 2.0, -125], lens: 24, portrait: { eye: [-636, 9, -105], target: [-665, 3, -123], lens: 20 } },
  { T: 5.65, eye: [-622, 10, -109], target: [-655, 3, -119], lens: 25 },
  { T: 5.69, eye: [-625, 86, -108], target: [-545, 3, -90], lens: 29 },
  { T: 5.74, eye: [-550, 82, -90], target: [-545, 2, -90], lens: 32 },
  { T: 5.78, eye: [-519, 19, -64], target: [-545, 2, -90], lens: 32, portrait: { eye: [-519, 25, -64], target: [-545, 2, -90], lens: 26 } },
  { T: 5.87, eye: [-519, 92, -62], target: [-640, 4, -40], lens: 30, portrait: { eye: [-519, 112, -60], target: [-640, 4, -40], lens: 24 } },
  { T: 5.96, eye: [-600, 130, 60], target: [-820, 0, 30], lens: 30, portrait: { eye: [-590, 160, 90], target: [-820, 0, 30], lens: 24 } },
  // 06 · Campo, galeria intercalada e viagem costeira.
  { T:6.06,eye:[-760,60,76],target:[-900,4,18],lens:30,portrait:{eye:[-752,76,96],target:[-900,4,18],lens:24}},
  { T:6.18,eye:[-852,56,-252],target:[-986,0,-130],lens:30,portrait:{eye:[-838,84,-296],target:[-986,0,-130],lens:24}},
  { T:6.36,eye:[-900,63,-54],target:[-975,0,-95],lens:32,portrait:{eye:[-875,92,-20],target:[-975,0,-95],lens:24}},
  // The actual battery container is at PLANT.x1+16, PLANT.z1+14 = (-864,-32).
  { T:6.40,eye:[-818,31,13],target:[-864,2,-32],lens:35,portrait:{eye:[-808,42,28],target:[-864,2,-32],lens:25}},
  { T:6.49,eye:[-905,28,60],target:[-955,2,112],lens:32,portrait:{eye:[-896,40,46],target:[-955,2,112],lens:24}},
  { T:6.60,eye:[-930,4.6,92],target:[-955,1.5,114],lens:28,portrait:{eye:[-928,4.8,90],target:[-955,1.6,114],lens:22}},
  { T:6.65,eye:[-982,27,51],target:[-1090,7,25],lens:29},
  { T:6.67,eye:[-1050,23,64],target:[-1110,4,22],lens:32,portrait:{eye:[-1045,30,76],target:[-1110,4,22],lens:25}},
  { T:6.69,eye:[-1190,15,45],target:[-1460,10,37],lens:26},
  { T:6.72,eye:[-1380,40,57],target:[-1510,7,-190],lens:29},
  { T:6.76,eye:[-1270,145,80],target:[-1500,8,-350],lens:30,portrait:{eye:[-1200,195,180],target:[-1500,8,-350],lens:24}},
  { T:6.82,eye:[-1305,64,-58],target:[-1450,7,-221],lens:34,portrait:{eye:[-1280,110,10],target:[-1450,7,-221],lens:24}},
  { T:6.85,eye:[-1630,48,52],target:[-1910,11,37],lens:26},
  { T:6.865,eye:[-1880,28,48],target:[-2150,10,37],lens:26},
  { T:6.88,eye:[-2120,32,44],target:[-2500,10,37],lens:26},
  { T:6.91,eye:[-2550,105,120],target:[-2850,10,125],lens:28,portrait:{eye:[-2480,180,170],target:[-2850,10,125],lens:23}},
  { T:6.97,eye:[-2525,178,-25],target:[-2915,10,275],lens:29,portrait:{eye:[-2430,245,-75],target:[-2915,10,275],lens:23}},
  { T:6.995,eye:[-2500,300,480],target:[-2900,6,160],lens:30,portrait:{eye:[-2420,400,600],target:[-2900,6,160],lens:24}},
  // 07 · DECIDIR — sobe até o território integrado: galpão, linha, cidade e campo; a estação de decisão abre sobre o mesmo mundo
  { T: 7.3, eye: [-470, 250, 330], target: [-690, 0, -40], lens: 30, portrait: { eye: [-470, 420, 560], target: [-690, 0, -20], lens: 24 } },
  { T: 8.0, eye: [-440, 240, 315], target: [-670, 0, -40], lens: 30, portrait: { eye: [-440, 400, 540], target: [-670, 0, -20], lens: 24 } },
]);

/** Luz cenográfica ao longo do filme (horário VISUAL; nunca altera estimativas). */
export const LIGHT_CUES: ReadonlyArray<{ T: number; hour: number }> = Object.freeze([
  // tarde no galpão → pôr do sol na cidade (ela acende à noite, abastecida pela rede) → a noite passa no voo → amanhece no campo
  { T: 0, hour: 16.4 }, { T: 2, hour: 16.7 }, { T: 4, hour: 16.9 }, { T: 5, hour: 17.3 }, { T: 5.55, hour: 17.9 }, { T: 5.9, hour: 18.9 },
  { T: 6.12, hour: 29.6 }, { T: 6.4, hour: 31.0 }, { T: 7, hour: 32.2 }, { T: 8, hour: 32.8 },
]);

/** Fluxo didático por trecho do ato 03 (CC → inversor → CA). */
/** Janela em que o fluxo aparece AUTOMATICAMENTE no filme: do encaixe do módulo, pela rede e pela cidade, até o campo. */
export const FLOW_WINDOW = Object.freeze({ T0: 2.97, T1: 7.0 });
export const FLOW_CUES: ReadonlyArray<{ T0: number; T1: number; step: FlowStepId }> = Object.freeze([
  { T0: 2.97, T1: 3.28, step: 'modulo' },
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
/** Hora visual (0–24). As chaves podem passar de 24 (a noite atravessa a meia-noite); o resultado é reduzido ao relógio. */
export function hourAt(T: number): number {
  const c = LIGHT_CUES; const t = clamp(T, c[0].T, c[c.length - 1].T);
  let i = 0; while (i < c.length - 2 && t > c[i + 1].T) i++;
  const h = c[i].hour + (c[i + 1].hour - c[i].hour) * smooth((t - c[i].T) / (c[i + 1].T - c[i].T));
  return ((h % 24) + 24) % 24;
}
export function flowAt(T: number): { visible: boolean; step: FlowStepId | null } {
  const cue = FLOW_CUES.find((c) => T >= c.T0 && T < c.T1);
  return { visible: T >= FLOW_WINDOW.T0 && T < FLOW_WINDOW.T1, step: cue?.step ?? null };
}

/** Folga mínima da câmera sobre a cobertura do galpão (evita atravessar telha/módulos — BUG-01). */
export const ROOF = Object.freeze({ halfL: 27.4, halfW: 13.4, cz: -8, eave: 9, ridgeH: 1.3, pitch: 0.1, clearance: 1.0 });
export function roofYAt(x: number, z: number): number | null {
  if (Math.abs(x) > ROOF.halfL + 1 || Math.abs(z - ROOF.cz) > ROOF.halfW + 1) return null;
  return ROOF.eave + ROOF.ridgeH - Math.abs(z - ROOF.cz) * ROOF.pitch;
}
/** Projeta o olho da câmera para fora da cobertura quando necessário (preserva x/z; só sobe y). */
export function clampEyeAboveRoof(eye: Vec3): Vec3 {
  const ry = roofYAt(eye[0], eye[2]);
  if (ry === null || eye[1] >= ry + ROOF.clearance) return eye;
  return [eye[0], ry + ROOF.clearance, eye[2]];
}
export function actAt(T: number): Act { return ACTS[Math.min(ACTS.length - 1, Math.max(0, Math.floor(T)))]; }
/** Escurecimento do mundo só na estação de decisão (epílogo); o filme de 0 a 7 é legível sem véu. */
export function veilAt(T: number): number { return 0.5 * ramp(T, 7.02, 7.32); }
/** Módulos exibidos: filme mostra a cobertura completa; a estação de decisão reflete o estado do configurador. */
export function modulesFollowStateAt(T: number): boolean { return T >= 7.05; }
