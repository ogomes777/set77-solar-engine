/**
 * Layout paramétrico da cena "industrial_rooftop_v01" — representação DEMONSTRATIVA.
 * Unidades em metros. Convenção da cena: Y para cima, -Z = norte (hemisfério sul: água norte recebe mais sol).
 * Não é projeto executivo: recuos/corredores são escolhas visuais plausíveis, não exigência normativa.
 * Spec: docs/scenes/INDUSTRIAL_ROOFTOP_V01.md
 */
import { MODULE_GEOMETRY } from './solar-engine.ts';

export interface BuildingSpec {
  lengthM: number; widthM: number; eaveHeightM: number; roofPitch: number; // inclinação como fração (0.10 = 10%)
  edgeSetbackM: number; eaveSetbackM: number; ridgeSetbackM: number; walkwayM: number; blocksPerSlope: number;
  moduleGapM: number; rowsPerSlope: number; modulesPerString: number; inverterCount: number;
}
export const INDUSTRIAL_SPEC: BuildingSpec = Object.freeze({
  lengthM: 54, widthM: 26, eaveHeightM: 9, roofPitch: 0.10,
  edgeSetbackM: 1.2, eaveSetbackM: 1.0, ridgeSetbackM: 0.8, walkwayM: 1.2, blocksPerSlope: 3,
  moduleGapM: 0.02, rowsPerSlope: 4, modulesPerString: 14, inverterCount: 4,
});

export type Slope = 'N' | 'S';
export interface ModulePlacement {
  index: number; slope: Slope; block: number; row: number; col: number;
  /** centro em planta (x ao longo do galpão, z norte-sul) e altura sobre a telha */
  x: number; y: number; z: number; stringId: number; inverter: number;
}
export interface RooftopLayout {
  spec: BuildingSpec; pitchRad: number; slopeLengthM: number; ridgeHeightM: number;
  columnsPerBlock: number; modules: ModulePlacement[]; strings: number;
  blockBounds: Array<{ slope: Slope; block: number; x0: number; x1: number }>;
}

export function computeRooftopLayout(spec: BuildingSpec = INDUSTRIAL_SPEC): RooftopLayout {
  const { lengthM: L, widthM: W, eaveHeightM: H } = spec;
  if (![L, W, H, spec.roofPitch].every((v) => Number.isFinite(v) && v > 0)) throw Error('Spec inválida');
  const pitchRad = Math.atan(spec.roofPitch);
  const half = W / 2;
  const slopeLengthM = half / Math.cos(pitchRad);
  const ridgeHeightM = half * spec.roofPitch;
  const modL = MODULE_GEOMETRY.lengthM, modW = MODULE_GEOMETRY.widthM, gap = spec.moduleGapM;

  // ao longo da água (retrato): verifica se cabem as fileiras
  const usableSlope = slopeLengthM - spec.eaveSetbackM - spec.ridgeSetbackM;
  const rows = Math.min(spec.rowsPerSlope, Math.floor((usableSlope + gap) / (modL + gap)));
  // ao longo do galpão: blocos separados por corredor
  const usableX = L - 2 * spec.edgeSetbackM - (spec.blocksPerSlope - 1) * spec.walkwayM;
  const blockW = usableX / spec.blocksPerSlope;
  const cols = Math.floor((blockW + gap) / (modW + gap));
  const blockSpan = cols * modW + (cols - 1) * gap;

  const modules: ModulePlacement[] = [];
  const blockBounds: RooftopLayout['blockBounds'] = [];
  let index = 0, stringId = 0;
  // Norte primeiro: ordem de preenchimento usada quando a potência escolhida é menor que a cobertura.
  for (const slope of ['N', 'S'] as Slope[]) {
    const dir = slope === 'N' ? -1 : 1; // -Z norte
    for (let b = 0; b < spec.blocksPerSlope; b++) {
      const bx0 = -L / 2 + spec.edgeSetbackM + b * (blockW + spec.walkwayM) + (blockW - blockSpan) / 2;
      blockBounds.push({ slope, block: b, x0: bx0, x1: bx0 + blockSpan });
      for (let r = 0; r < rows; r++) {
        // distância ao longo da água medida a partir da cumeeira
        const s = spec.ridgeSetbackM + r * (modL + gap) + modL / 2;
        const horiz = s * Math.cos(pitchRad);
        const z = dir * horiz;
        const y = H + ridgeHeightM - s * Math.sin(pitchRad);
        for (let c = 0; c < cols; c++) {
          const x = bx0 + c * (modW + gap) + modW / 2;
          const sid = stringId + Math.floor(c / spec.modulesPerString);
          modules.push({ index: index++, slope, block: b, row: r, col: c, x, y, z, stringId: sid, inverter: 0 });
        }
        stringId += Math.ceil(cols / spec.modulesPerString);
      }
    }
  }
  const strings = stringId;
  const perInv = Math.ceil(strings / spec.inverterCount);
  for (const m of modules) m.inverter = Math.min(spec.inverterCount - 1, Math.floor(m.stringId / perInv));
  return { spec, pitchRad, slopeLengthM, ridgeHeightM, columnsPerBlock: cols, modules, strings, blockBounds };
}

/** Quantos módulos da cobertura representam a potência escolhida (limitado à capacidade física do layout). */
export function modulesShownFor(panelCount: number, layout: RooftopLayout): { shown: number; exceeds: boolean; occupancy: number } {
  const total = layout.modules.length;
  const shown = Math.max(0, Math.min(total, Math.round(panelCount)));
  return { shown, exceeds: panelCount > total, occupancy: shown / total };
}
