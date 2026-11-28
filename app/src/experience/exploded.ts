/**
 * Módulo-herói explodido — função PURA da pose (spec: docs/v06/06_EXPLODED_MODULE.md, docs/v06/specs/pv_stack_v06.json).
 * Variante: monofacial de silício cristalino com backsheet. Ordem física (de cima para baixo) preservada em toda a animação.
 * p = progresso local do ato "A célula" (0..1), vindo do FilmDirector. Reverso = mesma função ⇒ pose idêntica (sem tween separado).
 */
import { clamp, ramp } from './shots.ts';

export type LayerKey = 'glass' | 'eva_top' | 'cells' | 'eva_bottom' | 'backsheet' | 'frame' | 'junction';
export interface LayerInfo { key: LayerKey; title: string; purpose: string; /** deslocamento ao longo da normal do módulo com explosão total (m) */ offset: number }

// Ordem de cima para baixo. A moldura fica no plano do módulo e se abre no próprio plano (offset 0 na normal).
export const LAYERS: ReadonlyArray<LayerInfo> = Object.freeze([
  { key: 'glass', title: 'Vidro frontal temperado', purpose: 'Protege as células e deixa a luz passar.', offset: 0.66 },
  { key: 'eva_top', title: 'Encapsulante superior', purpose: 'Película (EVA/POE) que lamina e isola as células.', offset: 0.44 },
  { key: 'cells', title: 'Células de silício', purpose: 'Convertem luz em corrente contínua; fitas e barramentos conduzem a corrente.', offset: 0.22 },
  { key: 'eva_bottom', title: 'Encapsulante inferior', purpose: 'Segunda película de laminação e isolamento.', offset: 0.02 },
  { key: 'frame', title: 'Moldura de alumínio', purpose: 'Dá rigidez ao laminado e permite a fixação.', offset: 0 },
  { key: 'backsheet', title: 'Filme traseiro', purpose: 'Protege a face posterior contra umidade e isolamento elétrico.', offset: -0.2 },
  { key: 'junction', title: 'Caixa de junção', purpose: 'Terminação dos circuitos, diodos de bypass e cabos CC com conectores.', offset: -0.44 },
]);
/** Ordem física na normal (excluindo moldura, que abre no plano). */
export const STACK_ORDER: ReadonlyArray<LayerKey> = ['glass', 'eva_top', 'cells', 'eva_bottom', 'backsheet', 'junction'];

export const LIFT_M = 1.05;        // altura máxima de flutuação sobre o trilho, ao longo da normal
export const FRAME_SPREAD_M = 0.16; // abertura da moldura no próprio plano

export interface ExplodePose {
  lift: number;            // m, ao longo da normal
  explode: number;         // 0..1
  offsets: Record<LayerKey, number>; // m, ao longo da normal (já multiplicado por explode)
  frameSpread: number;     // m, no plano
  /** camada em foco para legenda (uma por vez) */
  focus: LayerKey | null;
  /** módulo fora da matriz original? (para QA: deve ser false em p≤0,12 e p≥0,97) */
  detached: boolean;
}

/**
 * 0.00–0.12 estabiliza · 0.12–0.28 flutua · 0.24–0.46 abre · 0.40–0.78 leitura camada a camada · 0.78–0.90 recompõe · 0.88–0.97 encaixa · 0.97–1 repouso.
 */
export function explodeAt(pIn: number): ExplodePose {
  const p = clamp(Number.isFinite(pIn) ? pIn : 0);
  const lift = LIFT_M * ramp(p, 0.12, 0.28) * (1 - ramp(p, 0.88, 0.97));
  const explode = ramp(p, 0.24, 0.46) * (1 - ramp(p, 0.78, 0.9));
  const offsets = Object.fromEntries(LAYERS.map((l) => [l.key, l.offset * explode])) as Record<LayerKey, number>;
  let focus: LayerKey | null = null;
  if (p >= 0.4 && p < 0.78) {
    const order: LayerKey[] = ['glass', 'eva_top', 'cells', 'eva_bottom', 'backsheet', 'frame', 'junction'];
    focus = order[Math.min(order.length - 1, Math.floor(((p - 0.4) / 0.38) * order.length))];
  }
  return { lift, explode, offsets, frameSpread: FRAME_SPREAD_M * explode, focus, detached: lift > 1e-6 || explode > 1e-6 };
}
