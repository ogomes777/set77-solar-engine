/**
 * Oscilação orgânica do mesmo módulo fotovoltaico do capítulo técnico.
 *
 * O envelope de subida e descida vem do scroll. Com o scroll parado,
 * a placa continua respirando em tempo real (sem alterar a timeline).
 * A amplitude é suave, com duas frequências para fugir do balanço mecânico.
 * Nenhuma camada é desmontada ou duplicada neste capítulo.
 */
export interface HeroPanelMotion {
  x: number; y: number; z: number;
  pitch: number; yaw: number; roll: number;
  scale: number; frameGlow: number; cellGlow: number;
}

export function heroPanelMotionAt(amount: number, seconds: number, cursorX = 0, cursorY = 0): HeroPanelMotion {
  const v = Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : 0;
  if (v === 0) return { x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0, scale: 1, frameGlow: 0, cellGlow: 0 };
  const t = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  // Envelope macio para a flutuação começar sem tranco e morrer sem teleporte.
  const air = v * v * (3 - 2 * v);
  const dx = Number.isFinite(cursorX) ? Math.max(-1.4,Math.min(1.4,cursorX)) : 0;
  const dy = Number.isFinite(cursorY) ? Math.max(-1.4,Math.min(1.4,cursorY)) : 0;
  const breathe = .5 + .5 * Math.sin(t * 1.62 - .36);
  const swayA = Math.sin(t * .95 + .2);
  const swayB = Math.sin(t * 1.83 + 1.1);
  const bob = .34 * Math.sin(t * 1.21) + .075 * Math.sin(t * 2.37 + .8);
  // Pequena inércia de entrada, que desaparece ao ficar totalmente suspensa.
  const riseInertia = .085 * Math.sin(v * Math.PI * 2) * v * (1 - v);

  return {
    x: -11.2 * v + air * (.32 * swayA + .08 * swayB + .36 * dx),
    y: 6.4 * v + air * (bob - .20 * dy),
    z: 1.9 * v + air * (.22 * Math.sin(t * .73 + .6) + .17 * dx),
    pitch: .39 * v + air * (.097 * swayA + .022 * swayB + .21 * dy) + riseInertia,
    yaw: air * (.073 * Math.sin(t * .69 + 1.3) + .019 * Math.sin(t * 1.63) + .24 * dx),
    roll: -.14 * v + air * (.082 * Math.sin(t * .84 + 2.0) + .023 * Math.sin(t * 1.51) - .14 * dx),
    scale: 1 + 2.1 * v + air * (.105 * (2 * breathe - 1)),
    // A pulsação luminosa acompanha a respiração e não interfere em outras cenas.
    frameGlow: air * (.105 + .245 * breathe),
    cellGlow: air * (.025 + .125 * breathe),
  };
}
