/**
 * SET77 SOLAR | HERO V1.3
 * Única fonte de verdade é o progresso nativo do scroll/touch.
 * 00: galpão limpo. 01: copy PT. 02: copy outline. 03: título 3D atrás do galpão.
 * O título arquitetônico só entra DEPOIS que a headline principal sai.
 */
import { ramp } from './shots.ts';
export interface HeroFrame {
  first: number; second: number; note: number;
  outline: number; exit: number;
  backdrop: number; growth: number; sink: number; backOutline: number; warmth: number;
}
export function heroFrameAt(T: number, reducedMotion = false): HeroFrame {
  if (reducedMotion) {
    const show = T >= .12 ? 1 : 0;
    return { first:show, second:show, note:show, outline:0, exit:1,
      backdrop:0, growth:0, sink:0, backOutline:0, warmth:.25 };
  }
  const titleFadeOut = 1 - ramp(T, .61, .73);
  const entrance = ramp(T, .735, .855);
  const closure = 1 - ramp(T, .968, 1.0);
  return {
    first: ramp(T, .08, .25),
    second: ramp(T, .18, .39),
    note: ramp(T, .31, .45),
    outline: ramp(T, .505, .625),
    exit: titleFadeOut,
    backdrop: entrance * closure,
    growth: ramp(T, .765, .955),
    sink: ramp(T, .845, .99),
    backOutline: ramp(T, .895, .98),
    warmth: .20 + .8 * ramp(T, .08, .6) * (1-ramp(T, .86, 1.01)),
  };
}
