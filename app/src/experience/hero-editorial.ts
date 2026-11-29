/**
 * SET77 SOLAR | HERO V1.4
 * Única fonte de verdade é o progresso nativo do scroll/touch (T local do ato zero). Puro e reversível.
 * 00 galpão limpo → 01 copy PT → 02 copy em contorno fino e saída → 03 “SOLAR ENERGY” nasce atrás do telhado,
 * cresce levemente e se recolhe atrás do volume do galpão → 04 ato 01 sem resíduo.
 * O letreiro só existe DEPOIS que a headline sai (exclusão temporal testada).
 */
import { ramp } from './shots.ts';
import { LETTERING } from './hero-lettering-plan.ts';

export interface HeroFrame {
  first: number; second: number; note: number;
  outline: number; exit: number;
  /** 1 enquanto o letreiro está em cena (atrás do telhado ou visível); 0 fora da janela */
  backdrop: number;
  /** subida (0→1) e recolhimento (0→1) do letreiro atrás da cobertura; ganho de escala (0→1) */
  rise: number; sink: number; growth: number;
  /** Desativado no SOLAR ENERGY: sem a passagem vazada que ficou feia */
  hollow: number;
  /** crescimento vegetal sutil DENTRO das letras, sem animação temporal autônoma */
  organic: number;
  /** acúmulo, pulso e expansão de luz ancorados no letreiro */
  charge: number; burst: number; shock: number;
  warmth: number;
}
export function heroFrameAt(T: number, reducedMotion = false): HeroFrame {
  if (reducedMotion) {
    const show = T >= .12 ? 1 : 0;
    return { first: show, second: show, note: show, outline: 0, exit: 1, backdrop: 0, rise: 0, sink: 0, growth: 0, hollow: 0, organic: 0, charge: 0, burst: 0, shock: 0, warmth: .25 };
  }
  return {
    first: ramp(T, .08, .25),
    second: ramp(T, .18, .39),
    note: ramp(T, .31, .45),
    outline: ramp(T, .505, .625),
    exit: 1 - ramp(T, .61, .73),
    backdrop: T >= .74 && T < .975 ? 1 : 0,
    rise: ramp(T, .74, .835),
    growth: ramp(T, .76, .95),
    // V1.8: as raízes JÁ estão na face do SOLAR ENERGY quando ele emerge do telhado.
    // A saída não usa contorno/vazado: a palavra permanece sólida e afunda
    // atrás da cobertura real no exato instante do clímax.
    sink: ramp(T, .934, .970),
    hollow: 0,
    organic: (T >= .74 ? (.68 + .32 * ramp(T, .74, .805)) : 0) * (1 - ramp(T, .940, .971)),
    // Luz crescendo dentro das raízes -> pulso -> choque -> recolhimento.
    charge: ramp(T, .856, .909) * (1 - ramp(T, .938, .965)),
    burst: ramp(T, .908, .929) * (1 - ramp(T, .940, .965)),
    shock: ramp(T, .916, .958),
    warmth: .20 + .8 * ramp(T, .08, .6) * (1 - ramp(T, .86, 1.01)),
  };
}
/** Linha de base e escala do letreiro no mundo para um quadro do hero. */
export function letteringPose(h: HeroFrame): { visible: boolean; base: number; scale: number; hollow: number; organic: number; charge: number; burst: number; shock: number } {
  const k = Math.max(0, Math.min(1, h.rise - h.sink));
  return {
    visible: h.backdrop > 0,
    base: LETTERING.baseHidden + (LETTERING.basePeak - LETTERING.baseHidden) * k,
    scale: LETTERING.scaleFrom + (LETTERING.scaleTo - LETTERING.scaleFrom) * h.growth,
    hollow: h.hollow,
    organic: h.organic,
    charge: h.charge,
    burst: h.burst,
    shock: h.shock,
  };
}
