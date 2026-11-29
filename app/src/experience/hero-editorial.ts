/**
 * SET77 SOLAR | HERO V1.4
 * Única fonte de verdade é o progresso nativo do scroll/touch (T local do ato zero). Puro e reversível.
 * 00 galpão limpo → 01 copy PT → 02 copy em contorno fino e saída → 03 “SOLAR ENERGY” nasce atrás do telhado,
 * cresce levemente e se recolhe atrás do volume do galpão → 04 ato 01 sem resíduo.
 * O clímax editorial mantém headline e letreiro juntos como na direção de arte aprovada.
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
  /** Reservado para compatibilidade; V2.0 remove vegetação da tipografia */
  organic: number;
  /** acúmulo, pulso e expansão de luz ancorados no letreiro */
  charge: number; burst: number; shock: number;
  /** 0 = branco puro na chegada; 1 = degradê amarelo-dourado no ápice */
  gold: number;
  /** saturação solar extra imediatamente antes do estouro, decai na saída */
  heat: number;
  warmth: number;
}
export function heroFrameAt(T: number, reducedMotion = false): HeroFrame {
  if (reducedMotion) {
    const show = T >= .64 ? 1 : 0;
    return { first: show, second: show, note: show, outline: 0, exit: 1, backdrop: 0, rise: 0, sink: 0, growth: 0, hollow: 0, organic: 0, charge: 0, burst: 0, shock: 0, gold: 0, heat: 0, warmth: .25 };
  }
  return {
    // Dramaturgia nova: vazio inicial → SOLAR ENERGY → copy editorial → módulo a flutuar.
    first: ramp(T, .55, .69),
    second: ramp(T, .63, .75),
    note: ramp(T, .70, .79),
    outline: 0,
    exit: 1 - ramp(T, .923, .971),
    backdrop: T >= .105 && T < .975 ? 1 : 0,
    rise: ramp(T, .112, .305),
    growth: ramp(T, .14, .95),
    sink: ramp(T, .934, .970),
    hollow: 0,
    organic: 0,
    charge: ramp(T, .856, .909) * (1 - ramp(T, .938, .965)),
    burst: ramp(T, .908, .929) * (1 - ramp(T, .940, .965)),
    shock: ramp(T, .916, .958),
    gold: ramp(T, .16, .895),
    heat: ramp(T, .815, .908) * (1 - ramp(T, .940, .965)),
    warmth: .20 + .8 * ramp(T, .12, .72) * (1 - ramp(T, .94, 1.01)),
  };
}
/** Linha de base e escala do letreiro no mundo para um quadro do hero. */
/** Mesmo módulo físico do capítulo técnico: inicia a flutuação junto à saída do letreiro,
 * permanece inteiriço e retorna ao telhado antes de "A célula" (T=2).
 * Apenas scroll, determinístico e completamente reversível. */
export function heroPanelFloatAt(T: number, reducedMotion = false): number {
  if (reducedMotion || !Number.isFinite(T)) return 0;
  return ramp(T, .885, 1.06) * (1 - ramp(T, 1.26, 1.52));
}

export function letteringPose(h: HeroFrame): { visible: boolean; base: number; scale: number; hollow: number; organic: number; charge: number; burst: number; shock: number; gold: number; heat: number } {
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
    gold: h.gold,
    heat: h.heat,
  };
}
