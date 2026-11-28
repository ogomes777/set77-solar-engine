/**
 * Intensidade puramente visual de fótons sobre módulos fotovoltaicos.
 * Irradiância/energia real NÃO é calculada por estas funções.
 */
export const clamp01 = (n:number) => Math.max(0,Math.min(1,n));
export const smooth01 = (n:number) => { const k=clamp01(n);return k*k*(3-2*k); };
/** Noite = ausência de efeito. Incidência coerente com normal e direção do sol. */
export function sunCaptureStrength(sunY:number,incidence:number,sunIlluminance:number):number {
  return smooth01((sunY-0.025)/0.24) *
    smooth01((incidence-0.045)/0.42) *
    smooth01((sunIlluminance-0.1)/1.6);
}
/** A experiência ganha detalhe quando a câmera se aproxima; sem liga/desliga abrupto. */
export function proximityStrength(distance:number,inner=18,outer=105):number {
  if (outer<=inner) return 0;
  return 1-smooth01((distance-inner)/(outer-inner));
}
