/**
 * Percurso de luz cenográfica sobre o grafo físico de condutores da SET77 Solar.
 * Fonte única de pontos: world.conductors, que já dirige flow.ts e a malha de cabos.
 * Nenhuma coordenada paralela e nenhum "túnel" fora da linha aérea.
 */
import * as THREE from 'three';
import type { World } from './world.ts';

export type WireWorld = Pick<World, 'conductors' | 'polePts'>;
export interface WireRoute {
  /** Caminho industrial → rede principal → subestação → primeiro poste do alimentador urbano. */
  readonly points: readonly THREE.Vector3[];
  readonly length: number;
  readonly industrialLast: THREE.Vector3;
  readonly cityFirst: THREE.Vector3;
  sample(u: number): { point: THREE.Vector3; tangent: THREE.Vector3; right: THREE.Vector3; normal: THREE.Vector3 };
}

const UP = new THREE.Vector3(0, 1, 0);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Reutiliza os centros *exatos* dos fios da cena, incluindo a flecha entre postes. */
export function createWireRoute(world: WireWorld): WireRoute {
  const find = (id: string) => {
    const pts = world.conductors.find((c) => c.id === id)?.pts;
    if (!pts || pts.length < 3) throw new Error('Percurso energético sem condutor ' + id);
    return pts;
  };
  const grid = find('ac_grid');
  const substation = find('ac_sub');
  const feeder = find('ac_city_feeder');
  const firstIndustrial = world.polePts[0];
  if (!firstIndustrial) throw new Error('Falta o primeiro poste industrial');
  const gridStart = grid.findIndex((p) =>
    p.distanceTo(new THREE.Vector3(firstIndustrial.x, firstIndustrial.y + 10.45, firstIndustrial.z)) < 0.08);
  if (gridStart < 0) throw new Error('Condutor ac_grid não coincide com o primeiro poste');
  // No grafo existente, feeder[0] é a saída da estação; feeder[2] é o primeiro poste urbano.
  const cityFirst = feeder[2].clone();
  if (cityFirst.y < 7 || cityFirst.x >= firstIndustrial.x)
    throw new Error('Entrada da cidade fora da sequência da rede');
  const points: THREE.Vector3[] = [];
  const push = (p: THREE.Vector3) => {
    if (!points.length || points[points.length - 1].distanceToSquared(p) > 1e-8) points.push(p.clone());
  };
  grid.slice(gridStart).forEach(push);
  const industrialLast = grid[grid.length - 1].clone();
  substation.slice(1).forEach(push);
  // O elo entre a saída transformada e o alimentador é uma *travessia conceitual interna*
  // à subestação, nunca um arco elétrico físico flutuando no ar.
  feeder.slice(0, 3).forEach(push);
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(
    cumulative[i - 1] + points[i].distanceTo(points[i - 1]));
  const length = cumulative[cumulative.length - 1];
  if (length < 300 || points.length < 12) throw new Error('Trajeto da rede truncado');

  const sample = (fraction: number) => {
    const d = clamp(fraction) * length;
    // Busca binária: a distância corre pelas polilinhas reais, não por uma spline própria.
    let lo = 1, hi = points.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >>> 1;
      if (cumulative[m] < d) lo = m + 1; else hi = m;
    }
    const i = lo;
    const a = points[i - 1], b = points[i];
    const span = cumulative[i] - cumulative[i - 1];
    const t = span < 1e-7 ? 0 : clamp((d - cumulative[i - 1]) / span);
    const point = a.clone().lerp(b, t);
    const tangent = b.clone().sub(a).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, UP);
    if (right.lengthSq() < 1e-6) right.set(0, 0, 1);
    right.normalize();
    const normal = new THREE.Vector3().crossVectors(right, tangent).normalize();
    return { point, tangent, right, normal };
  };
  return { points, length, industrialLast, cityFirst, sample };
}
