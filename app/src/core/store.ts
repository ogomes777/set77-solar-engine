/** Estado único da jornada (explorador ↔ configurador ↔ briefing). Sem persistência, sem envio. */
import { MODES, snapPower, type ModeId, type FlowStepId } from './solar-engine.ts';

export type DimensionBy = 'power' | 'consumption';
export interface JourneyState {
  mode: ModeId;
  capacityKWp: number;
  dimensionBy: DimensionBy;
  monthlyKWh: number | null;
  hour: number;
  hotspot: string | null;
  flowStep: FlowStepId | null;
  configStep: 1 | 2 | 3;
  origin: string;
}
type Listener = (s: JourneyState, changed: ReadonlyArray<keyof JourneyState>) => void;

export function createStore(initial?: Partial<JourneyState>) {
  let state: JourneyState = {
    mode: 'industrial', capacityKWp: MODES.industrial.default, dimensionBy: 'power', monthlyKWh: null,
    hour: 16.5, hotspot: null, flowStep: null, configStep: 1, origin: 'direct', ...initial,
  };
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    set(patch: Partial<JourneyState>) {
      const next = { ...state, ...patch };
      if (patch.mode && patch.mode !== state.mode && patch.capacityKWp === undefined) next.capacityKWp = MODES[patch.mode].default;
      next.capacityKWp = snapPower(next.mode, next.capacityKWp);
      const changed = (Object.keys(next) as (keyof JourneyState)[]).filter((k) => next[k] !== state[k]);
      if (!changed.length) return;
      state = next;
      listeners.forEach((l) => l(state, changed));
    },
    subscribe(l: Listener) { listeners.add(l); return () => listeners.delete(l); },
  };
}
export type Store = ReturnType<typeof createStore>;
