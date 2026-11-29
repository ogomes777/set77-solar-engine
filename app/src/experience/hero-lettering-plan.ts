/**
 * SET77 SOLAR | PLANO GEOMÉTRICO DO LETREIRO “SOLAR ENERGY” (V1.4) — puro, sem three, testado.
 *
 * O letreiro é um plano vertical no mundo, logo atrás da parede norte do galpão e paralelo ao seu
 * eixo longo (X). Assim a linha de base é paralela à cumeeira e herda a MESMA perspectiva do telhado
 * — nenhuma rotação artificial. A parte de baixo é ocultada pelo próprio volume do galpão (teste de
 * profundidade real); nada de clip-plane, depthTest:false ou renderOrder forçado.
 *
 * Por que z = −23: a parede norte está em z = −21 (galpão 54 × 26 m, centro z = −8) e o world.ts não
 * planta árvores entre o galpão e z = −25. Logo, nenhuma árvore pode ficar entre o galpão e as letras;
 * as que ficam atrás (quebra-vento em z ≈ −48) são cobertas pelas letras opacas.
 * Medido em qa/hero-geometry.ts (projeção pelas câmeras do filme, T 0,74–0,97, 16:10 e 390×844).
 */
/** Espectro de luz solar: branco óptico → amarelo luminoso → ouro-amarelo.
 * Gradiente na própria textura das letras, sem metal bege ou neon.
 */
export const SOLAR_LIGHT_SPECTRUM = [
  { position: 0, color: '#FFFFFF' },
  { position: 0.16, color: '#FFFDF5' },
  { position: 0.42, color: '#FFF39A' },
  { position: 0.67, color: '#FFE25B' },
  { position: 1, color: '#F5C342' },
] as const;

export const WAREHOUSE = Object.freeze({ x0: -27, x1: 27, z0: -21, z1: 5, eave: 9, ridge: 10.3, ridgeZ: -8, office: { x0: 27, x1: 37, z0: -15, z1: -1, h: 8 } });
export const LETTERING = Object.freeze({
  text: 'SOLAR ENERGY',
  /** pedido do usuário (29/11): “bem maior” — duas linhas empilhadas dobram a altura sem passar da largura do galpão */
  lines: ['SOLAR', 'ENERGY'] as readonly string[],
  /** distância entre linhas de base em múltiplos da altura de caixa-alta */
  leading: 0.985,
  z: -23,
  /** centro e largura no mundo: dentro do corpo do galpão (x −27…27) mesmo com o ganho de escala — a quina NE
   *  (x > 27, onde o escritório não alcança z = −23) deixaria a ponta direita visível antes da hora. */
  centerX: -2,
  width: 52,
  /** linha de base: oculta (atrás do telhado) → pico → oculta. Altura de caixa-alta deriva da fonte (~6 m). */
  baseHidden: -24,
  basePeak: 7.4,
  /** ganho de escala discreto durante a passagem */
  scaleFrom: 0.985,
  scaleTo: 1.015,
  /** Fallback acessível quando a textura com degradê ainda não foi carregada. */
  color: '#E6E4D8',
  /** contraste vegetal discreto no interior da tipografia, sem verde neon */
  organicColor: '#899C79',
  forestColor: '#304C3D',
  metalness: 0.9,
  roughness: 0.28,
  /** luz própria discreta: mantém o champanhe rico na face voltada para o sul (contraluz da tarde) */
  glow: '#4E3210',
  /** pedido do usuário (29/11): “mais grossa ainda” — peso máximo da Manrope Variable */
  fontWeight: 400,
  fontFamily: '"Anton"',
  /** Compensa a condensação da fonte e preenche a linha do horizonte como no mockup. */
  fontStretchX: 1.18,
  /** razão altura/largura do texto renderizado (caixa-alta + respiro), medida no navegador — usada nos testes de oclusão */
  aspect: 0.4075,
  /** tracking editorial levemente negativo (em) */
  tracking: -0.012,
  /** espessura do contorno da fase vazada (fração do corpo da fonte) */
  stroke: 0.045,
});

/** Volume real do galpão (corpo + cobertura de duas águas + escritório) — usado nos testes de oclusão. */
export function insideWarehouse(x: number, y: number, z: number): boolean {
  const W = WAREHOUSE;
  if (x >= W.x0 && x <= W.x1 && z >= W.z0 && z <= W.z1 && y >= 0) {
    const half = (W.z1 - W.z0) / 2;
    return y <= W.eave + (W.ridge - W.eave) * (1 - Math.abs(z - W.ridgeZ) / half);
  }
  const O = W.office;
  return x >= O.x0 && x <= O.x1 && z >= O.z0 && z <= O.z1 && y >= 0 && y <= O.h;
}
/** Verdadeiro se a linha de visão do olho até o ponto atravessa o volume do galpão. */
export function warehouseOccludes(eye: [number, number, number], p: [number, number, number], step = 0.15): boolean {
  const d = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]; const len = Math.hypot(d[0], d[1], d[2]); const n = Math.ceil(len / step);
  for (let i = 1; i < n; i++) { const t = i / n; if (insideWarehouse(eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t)) return true; }
  return false;
}
