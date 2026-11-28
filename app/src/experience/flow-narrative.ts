/**
 * Transições do fluxo didático calculadas APENAS pelo progresso do scroll.
 * A passagem CC → inversor → CA não deve apagar uma linha de um frame para outro.
 */
import { FLOW_CUES, ramp } from './shots.ts';
import type { FlowStepId } from '../core/solar-engine.ts';
const STEPS: readonly FlowStepId[] = ['sol','modulo','cc','inversor','consumo'];

export function stepFocusAt(T: number, step: FlowStepId): number {
  const cues = FLOW_CUES.filter((c) => c.step === step);
  let focus = 0;
  for (const cue of cues) {
    const into = ramp(T, cue.T0 - 0.13, cue.T0 + 0.13);
    const out = 1 - ramp(T, cue.T1 - 0.13, cue.T1 + 0.13);
    focus = Math.max(focus, into * out);
  }
  return focus;
}
/** Opacidade dos caminhos durante o filme; nunca pula nos limites entre etapas. */
export function routeOpacityAt(T: number, steps: readonly FlowStepId[]): { line: number; points: number } {
  const focus = steps.reduce((best, s) => Math.max(best, stepFocusAt(T, s)), 0);
  const network = ramp(T, 4.05, 4.42); // após o inversor toda a rede fica legível
  const baseline = 0.14 + 0.24 * network;
  return {
    line: baseline + (0.72 - baseline) * focus,
    points: 0.18 + 0.67 * focus + 0.30 * network * (1 - focus),
  };
}
export const FLOW_STEPS = STEPS;
