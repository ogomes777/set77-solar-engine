/**
 * SET77 Solar Engine | chegada do sol ao galpão, na mesma timeline do Hero.
 *
 * O brilho começa DEPOIS que a copy principal sai e acompanha SOLAR ENERGY.
 * A luz desce para células FV, que a convertem em eletricidade. Nunca sobe das
 * árvores, das plantas ou do solo: é uma metáfora visual, não medição elétrica.
 */
import { ramp } from './shots.ts';

export function heroSolarAt(T: number, reducedMotion = false): number {
  if (reducedMotion) return 0;
  if (!Number.isFinite(T)) return 0;
  const entrance = ramp(T, .745, .875);
  const exit = 1 - ramp(T, 1.005, 1.17);
  return Math.min(1, Math.max(0, entrance * exit));
}

/** Ajusta intensidade por incidência solar real da cena, sem adicionar geração noturna. */
export function solarSceneStrength(story: number, sunY: number, solarIntensity: number): number {
  if (!Number.isFinite(story) || !Number.isFinite(sunY) || !Number.isFinite(solarIntensity)) return 0;
  if (sunY <= .03 || solarIntensity <= .1) return 0;
  return Math.min(1, Math.max(0, story))
    * ramp(sunY, .03, .27)
    * ramp(solarIntensity, .1, 1.8);
}
