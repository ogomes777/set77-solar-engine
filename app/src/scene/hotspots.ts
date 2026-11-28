/**
 * Conteúdo dos hotspots. Textos educativos e genéricos — sem fabricante, modelo, potência de inversor ou norma inventada.
 */
import type { FlowStepId } from '../core/solar-engine.ts';

export type PartKey = 'modules' | 'rails' | 'tray' | 'stringbox' | 'inverter' | 'qgbt' | 'cabin';
export interface HotspotDef {
  id: string; index: string; name: string; tag: string;
  body: string; safety?: string;
  part: PartKey[]; flow?: FlowStepId;
  /** câmera: deslocamento a partir da âncora (posição relativa) e distância */
  view: { offset: [number, number, number] };
}
export const HOTSPOTS: HotspotDef[] = [
  {
    id: 'modulos', index: '01', name: 'Módulos fotovoltaicos', tag: 'GERAÇÃO · CC', part: ['modules'], flow: 'modulo',
    body: 'Arranjo coplanar sobre a telha metálica, em retrato, distribuído em blocos com corredores de manutenção. A água norte é preenchida primeiro: no hemisfério sul ela recebe mais irradiação ao longo do ano.',
    safety: 'Quantidade e potência por módulo são premissas didáticas (580 Wp). Projeto real depende de levantamento estrutural, sombreamento e equipamento especificado.',
    view: { offset: [-16, 14, 20] },
  },
  {
    id: 'estrutura', index: '02', name: 'Estrutura de fixação', tag: 'TRILHOS · ANCORAGEM', part: ['rails'],
    body: 'Dois trilhos de alumínio por fileira apoiam os módulos a poucos centímetros da telha, mantendo ventilação sob o vidro e alinhamento com a inclinação da cobertura.',
    safety: 'Fixação e carga sobre a cobertura exigem verificação estrutural por responsável habilitado.',
    view: { offset: [-7, 4.5, 9] },
  },
  {
    id: 'cabeamento', index: '03', name: 'Cabeamento CC', tag: 'STRINGS · ELETROCALHA', part: ['tray'], flow: 'cc',
    body: 'Módulos ligados em série formam strings (aqui, 14 módulos por string, ilustrativo). Os condutores CC seguem por eletrocalha na cumeeira e descem pelo oitão até as proteções.',
    safety: 'Circuitos CC permanecem energizados sob luz. Traçado mostrado é didático, não rota executiva.',
    view: { offset: [-14, 9, 12] },
  },
  {
    id: 'protecao', index: '04', name: 'Proteção e seccionamento CC', tag: 'STRING BOX', part: ['stringbox'], flow: 'cc',
    body: 'Antes do inversor, cada grupo de strings passa por dispositivos de proteção e seccionamento, permitindo isolar o circuito para operação e manutenção.',
    safety: 'Especificação de dispositivos depende de tensão/corrente do arranjo e de normas aplicáveis.',
    view: { offset: [-7, 2.5, 4] },
  },
  {
    id: 'inversores', index: '05', name: 'Inversores', tag: 'CC → CA', part: ['inverter'], flow: 'inversor',
    body: 'Quatro inversores string instalados na fachada sombreada, sob cobertura técnica, convertem a energia CC em CA. A potência nominal dos equipamentos não é especificada nesta demonstração.',
    safety: 'Relação CC/CA, temperatura e ventilação são definidas em projeto, não nesta visualização.',
    view: { offset: [-8, 2.6, 2.5] },
  },
  {
    id: 'quadro', index: '06', name: 'Quadro CA e medição', tag: 'CARGAS · REDE', part: ['qgbt', 'cabin'], flow: 'consumo',
    body: 'A saída CA segue ao quadro geral, alimentando as cargas internas. A interação com a rede passa pela medição na cabine de entrada (representação conceitual).',
    safety: 'Conexão, medição e compensação dependem da distribuidora e da regulação vigente — não modeladas aqui.',
    view: { offset: [-16, 9, 16] },
  },
];
export function hotspotById(id: string) { return HOTSPOTS.find((h) => h.id === id) ?? null; }
