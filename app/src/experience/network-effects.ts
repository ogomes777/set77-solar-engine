/**
 * SET77 SOLAR — gramática temporal original para luz/viagem.
 * Funções puras, calculadas pelo scroll; o retrocesso percorre exatamente os mesmos estados.
 * Nada aqui modela fluxo elétrico físico ou medição de energia.
 */
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Janela visual do travelling junto aos condutores. */
export const conduitEnvelope = (T: number) =>
  smoothstep(4.17, 4.39, T) * (1 - smoothstep(4.72, 4.99, T));
/** Clímax da cidade: nasce no primeiro circuito urbano e se dissipa no voo. */
export const urbanBurstEnvelope = (T: number) =>
  smoothstep(5.19, 5.43, T) * (1 - smoothstep(5.78, 6.03, T));
/** Bairros ligam em ordem, jamais por uma troca global instantânea. */
export const districtActivation = (T: number, order: number) =>
  smoothstep(5.22 + clamp01(order) * 0.48, 5.34 + clamp01(order) * 0.48, T);
/** Micro-inércia de câmera, vinculada ao progresso, sem aleatoriedade por frame. */
export function cameraBreath(T: number): [number, number, number] {
  const a = conduitEnvelope(T) * 0.11;
  if (a === 0) return [0, 0, 0];
  return [
    a * (Math.sin(T * 61) * 0.6 + Math.sin(T * 103) * 0.4),
    a * (Math.sin(T * 47) * 0.7 + Math.sin(T * 79) * 0.3),
    a * Math.sin(T * 39) * 0.6,
  ];
}
