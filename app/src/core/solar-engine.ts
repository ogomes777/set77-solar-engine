/**
 * SET77 SOLAR ENGINE — motor didático.
 * PORTADO 1:1 de prototype/src/solar-engine.mjs (V0.3). Valores e fórmula preservados.
 * CONCEITUAL ONLY. NÃO USAR PARA DIMENSIONAMENTO, PROPOSTA OU PROJEÇÃO FINANCEIRA.
 */
export interface Assumptions {
  readonly peakSunHours: number;
  readonly performanceRatio: number;
  readonly moduleWatts: number;
  readonly source: string;
}
export const ASSUMPTIONS: Assumptions = Object.freeze({
  peakSunHours: 4.7,
  performanceRatio: 0.78,
  moduleWatts: 580,
  source: 'Premissas didáticas arbitrárias; não representam nenhum local específico.',
});

/** Dimensões de módulo usadas SOMENTE para a representação visual/área ilustrativa (classe ~580 Wp). */
export const MODULE_GEOMETRY = Object.freeze({ lengthM: 2.278, widthM: 1.134, thicknessM: 0.035 });

export type ModeId = 'residencial' | 'industrial' | 'usina' | 'carport';
export interface Mode {
  label: string; short: string; number: string; description: string;
  min: number; max: number; default: number; step: number;
}
export const MODES: Readonly<Record<ModeId, Mode>> = Object.freeze({
  residencial: { label: 'RESIDENCIAL', short: 'Residência', number: '01', description: 'Captação distribuída em cobertura', min: 3, max: 30, default: 12, step: 0.5 },
  industrial: { label: 'COMERCIAL & INDUSTRIAL', short: 'Indústria', number: '02', description: 'Aproveitamento de coberturas de grande porte', min: 50, max: 800, default: 280, step: 10 },
  usina: { label: 'USINA SOLAR', short: 'Usina', number: '03', description: 'Arranjos em solo e infraestrutura de apoio', min: 500, max: 5000, default: 1800, step: 50 },
  carport: { label: 'CARPORT & RECARGA', short: 'Carport', number: '04', description: 'Geração sobre áreas de estacionamento', min: 30, max: 600, default: 90, step: 10 },
});
export const MODE_IDS = Object.keys(MODES) as ModeId[];
export function isMode(v: unknown): v is ModeId { return typeof v === 'string' && v in MODES; }

export function clamp(v: number, min: number, max: number): number { return Math.max(min, Math.min(max, Number(v) || 0)); }

export function powerFromRange(mode: ModeId, range: number): number {
  const m = MODES[mode]; if (!m) throw Error('Modo inválido');
  const val = m.min + (clamp(range, 0, 100) / 100) * (m.max - m.min);
  return Math.max(m.min, Math.min(m.max, Math.round(val / m.step) * m.step));
}
export function rangeFromPower(mode: ModeId, power: number): number {
  const m = MODES[mode]; if (!m) throw Error('Modo inválido');
  return (100 * (clamp(power, m.min, m.max) - m.min)) / (m.max - m.min);
}
/** Ajusta uma potência qualquer aos limites e passo do modo. */
export function snapPower(mode: ModeId, power: number): number {
  const m = MODES[mode]; if (!m) throw Error('Modo inválido');
  return clamp(Math.round(clamp(power, m.min, m.max) / m.step) * m.step, m.min, m.max);
}

export interface Estimate {
  capacityKWp: number; yearlyKWh: number; monthlyKWhAverage: number; panelCount: number;
  moduleAreaM2: number;
  assumptions: { peakSunHours: number; performanceRatio: number; moduleWatts: number };
  status: 'illustrative-only';
}
type Overrides = Partial<Pick<Assumptions, 'peakSunHours' | 'performanceRatio' | 'moduleWatts'>>;

function validAssumptions(a: { peakSunHours: number; performanceRatio: number; moduleWatts: number }): boolean {
  const { peakSunHours, performanceRatio, moduleWatts } = a;
  return [peakSunHours, performanceRatio, moduleWatts].every(Number.isFinite)
    && peakSunHours > 0 && peakSunHours <= 24 && performanceRatio > 0 && performanceRatio <= 1 && moduleWatts > 0;
}

/** E_ano = kWp × HSP × 365 × PR — regra DIDÁTICA (ver docs/engineering/SOLAR_DOMAIN_V03.md). */
export function estimateSolar(kWp: number, overrides: Overrides = {}): Estimate {
  const a = { ...ASSUMPTIONS, ...overrides };
  if (!Number.isFinite(kWp) || kWp <= 0 || !validAssumptions(a)) throw Error('Entradas de simulação inválidas');
  const yearlyKWh = kWp * a.peakSunHours * 365 * a.performanceRatio;
  const panelCount = Math.ceil((kWp * 1000) / a.moduleWatts);
  return {
    capacityKWp: kWp, yearlyKWh, monthlyKWhAverage: yearlyKWh / 12, panelCount,
    moduleAreaM2: panelCount * MODULE_GEOMETRY.lengthM * MODULE_GEOMETRY.widthM,
    assumptions: { peakSunHours: a.peakSunHours, performanceRatio: a.performanceRatio, moduleWatts: a.moduleWatts },
    status: 'illustrative-only',
  };
}

/**
 * Inversa didática: potência ilustrativa cuja geração anual (mesma regra) iguala o consumo médio informado × 12.
 * NÃO é dimensionamento: ignora tarifa, custo de disponibilidade, perfil de carga, simultaneidade e regras de compensação.
 */
export function kWpForMonthlyConsumption(monthlyKWh: number, overrides: Overrides = {}): number {
  const a = { ...ASSUMPTIONS, ...overrides };
  if (!Number.isFinite(monthlyKWh) || monthlyKWh <= 0 || monthlyKWh > 5_000_000 || !validAssumptions(a)) throw Error('Consumo inválido');
  return (monthlyKWh * 12) / (a.peakSunHours * 365 * a.performanceRatio);
}

export function formatNumber(n: number, digits = 0): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
}

export type FlowStepId = 'sol' | 'modulo' | 'cc' | 'inversor' | 'consumo';
export const ENERGY_FLOW: Readonly<Record<FlowStepId, { title: string; tag: string; description: string }>> = Object.freeze({
  sol: { title: 'Irradiação solar', tag: 'ENTRADA FÍSICA', description: 'A energia disponível varia com posição do sol, clima, orientação do arranjo e sombras. Esta etapa é a entrada física do sistema.' },
  modulo: { title: 'Módulos fotovoltaicos', tag: 'CORRENTE CONTÍNUA', description: 'As células convertem parte da radiação incidente em eletricidade em corrente contínua (CC). Geração real depende do módulo, temperatura e instalação.' },
  cc: { title: 'Cabeamento CC e proteção', tag: 'STRINGS · CAIXA DE JUNÇÃO', description: 'Módulos em série formam strings. Os condutores CC seguem por eletrocalha até dispositivos de proteção e seccionamento antes do inversor. Traçado meramente ilustrativo.' },
  inversor: { title: 'Inversor e proteção', tag: 'CC → CA', description: 'O inversor converte energia CC em corrente alternada (CA) compatível com as condições do sistema. Projeto exige proteções, equipamentos e normas aplicáveis.' },
  consumo: { title: 'Consumo, medição e rede', tag: 'CARGAS · MEDIÇÃO', description: 'A energia alimenta cargas locais e, conforme a configuração e autorização, pode haver interação com a rede. Regras de compensação e faturamento não são modeladas aqui.' },
});
export const FLOW_ORDER: FlowStepId[] = ['sol', 'modulo', 'cc', 'inversor', 'consumo'];
