/**
 * SET77 | abertura editorial: progresso único do FilmDirector.
 * Todos os estados derivam do scroll, sem animações temporizadas paralelas.
 */
import { ramp } from './shots.ts';
export interface HeroFrame {
  first: number; second: number; note: number;
  outline: number; exit: number; backdrop: number;
}
export function heroFrameAt(T: number, reducedMotion = false): HeroFrame {
  if (reducedMotion) return { first: 1, second: 1, note: 1, outline: 0, exit: 1, backdrop: .28 };
  return {
    first: ramp(T, .075, .28),
    second: ramp(T, .22, .44),
    note: ramp(T, .33, .52),
    outline: ramp(T, .59, .84),
    exit: 1 - ramp(T, .83, .985),
    backdrop: (1 - ramp(T, .59, .94)) * .88,
  };
}
