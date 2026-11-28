/**
 * Catálogo autoral de demonstração — PORTADO de prototype/src/catalog.mjs (V0.3), mesmos IDs e textos-base.
 * NÃO representa portfólio contratado nem serviços próprios de uma integradora.
 */
import type { ModeId } from './solar-engine.ts';

export type ServiceCategory = 'solar' | 'infra' | 'future';
export const SERVICE_CATEGORIES: ReadonlyArray<{ id: ServiceCategory; label: string }> = Object.freeze([
  { id: 'solar', label: 'Fotovoltaico' }, { id: 'infra', label: 'Infraestrutura' }, { id: 'future', label: 'Evolução' },
]);
export interface Service {
  id: string; category: ServiceCategory; number: string; title: string; description: string;
  status: 'conceito' | 'expansão';
  /** Cena didática do motor (configurador/2.5D). */
  scene?: ModeId;
  /** Existe exploração 3D WebGL implementada para este serviço? */
  has3d?: boolean;
}
export const SERVICES: ReadonlyArray<Service> = Object.freeze([
  { id: 'residential', category: 'solar', number: '01', title: 'Solar residencial', description: 'Arquiteturas de cobertura para autoconsumo residencial.', status: 'conceito', scene: 'residencial' },
  { id: 'commercial', category: 'solar', number: '02', title: 'Comercial e industrial', description: 'Instalações em edifícios, plantas industriais e empresas.', status: 'conceito', scene: 'industrial', has3d: true },
  { id: 'utility', category: 'solar', number: '03', title: 'Usinas fotovoltaicas', description: 'Arranjos em solo, escala e infraestrutura energética.', status: 'conceito', scene: 'usina' },
  { id: 'rural', category: 'solar', number: '04', title: 'Agro e propriedades rurais', description: 'Aplicações de energia solar para operações rurais.', status: 'conceito' },
  { id: 'carports', category: 'infra', number: '05', title: 'Estacionamentos solares', description: 'Coberturas com módulos fotovoltaicos e uso multifuncional.', status: 'conceito', scene: 'carport' },
  { id: 'ev', category: 'infra', number: '06', title: 'Recarga elétrica', description: 'Pontos de recarga e integração potencial com geração local.', status: 'conceito' },
  { id: 'battery', category: 'infra', number: '07', title: 'Armazenamento BESS', description: 'Sistemas de baterias e gestão energética em diagrama educativo.', status: 'conceito' },
  { id: 'operations', category: 'infra', number: '08', title: 'Operação e manutenção', description: 'Inspeção, manutenção preventiva e gestão de instalações.', status: 'conceito' },
  { id: 'monitoring', category: 'infra', number: '09', title: 'Monitoramento', description: 'Leitura e apresentação de indicadores com dados identificados.', status: 'conceito' },
  { id: 'hybrid', category: 'future', number: '10', title: 'Sistemas híbridos', description: 'Combinação didática de geração, rede, baterias e cargas.', status: 'expansão' },
  { id: 'microgrid', category: 'future', number: '11', title: 'Microrredes', description: 'Cenários futuros de gerenciamento local e flexibilidade.', status: 'expansão' },
  { id: 'wind', category: 'future', number: '12', title: 'Outras renováveis', description: 'Possibilidades de energia eólica e fontes complementares.', status: 'expansão' },
]);

export type EvidenceStatus = 'illustrative' | 'client-provided' | 'verified';
export interface ConceptCase {
  id: string; index: string; category: ModeId; title: string; kind: string; summary: string;
  features: string[]; scene: ModeId; status: EvidenceStatus;
  /** Imagem própria (render do motor SET77) — nunca foto de obra de terceiros. */
  image?: { src: string; alt: string; licence: string };
  topology: string[];
  audience: string;
}
export const CONCEPT_CASES: ReadonlyArray<ConceptCase> = Object.freeze([
  {
    id: 'industrial-roof', index: '01', category: 'industrial', scene: 'industrial', status: 'illustrative',
    title: 'A cobertura como infraestrutura.', kind: 'Complexo industrial',
    summary: 'Um telhado amplo transformado em palco para explicar geração distribuída, equipamentos e operação.',
    features: ['Cobertura fotovoltaica', 'Inversores e proteção', 'Visão dia/noite'],
    topology: ['Módulos coplanares sobre telha metálica', 'Strings CC por eletrocalha', 'Inversores string em fachada', 'Quadro CA e medição (diagrama)'],
    audience: 'Indústrias, centros logísticos e galpões comerciais',
    image: { src: 'renders/case-industrial.webp', alt: 'Render 3D SET77 de galpão industrial com módulos fotovoltaicos na cobertura ao entardecer', licence: 'Render próprio SET77 Labs (cena procedural)' },
  },
  {
    id: 'solar-field', index: '02', category: 'usina', scene: 'usina', status: 'illustrative',
    title: 'Energia em escala.', kind: 'Usina em solo',
    summary: 'Uma vista espacial apresenta fileiras de módulos, integração e a lógica de uma planta energética.',
    features: ['Arranjos em solo', 'Controle de câmera', 'Informação técnica'],
    topology: ['Mesas fixas em fileiras', 'Vias internas e perímetro', 'Eletrocentro conceitual', 'Conexão (sem dados de outorga)'],
    audience: 'Investidores, geração compartilhada e grandes consumidores',
  },
  {
    id: 'mobility', index: '03', category: 'carport', scene: 'carport', status: 'illustrative',
    title: 'A cidade que gera.', kind: 'Mobilidade e carport',
    summary: 'Estacionamento solar e recarga ilustrativos, explicando o encontro entre mobilidade e infraestrutura.',
    features: ['Cobertura com módulos', 'Veículos elétricos', 'Energia por dentro'],
    topology: ['Estrutura de carport', 'Módulos na cobertura', 'Ponto de recarga ilustrativo', 'Quadro e medição (diagrama)'],
    audience: 'Varejo, condomínios, campi e frotas',
  },
]);

export function servicesForCategory(category: ServiceCategory | 'all' = 'all'): ReadonlyArray<Service> {
  if (category === 'all') return SERVICES;
  if (!SERVICE_CATEGORIES.some((x) => x.id === category)) throw Error('Filtro inválido');
  return SERVICES.filter((x) => x.category === category);
}
export function caseById(id: string): ConceptCase | null { return CONCEPT_CASES.find((c) => c.id === id) ?? null; }
export function catalogIntegrity(): boolean {
  const ids = SERVICES.map((s) => s.id); const caseIds = CONCEPT_CASES.map((c) => c.id);
  return new Set(ids).size === ids.length && new Set(caseIds).size === caseIds.length
    && SERVICES.every((s) => s.title && s.description && s.status)
    && CONCEPT_CASES.every((c) => c.status === 'illustrative' ? !c.image || /próprio/i.test(c.image.licence) : true);
}
