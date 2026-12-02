/**
 * Conteúdo dos hotspots por zona explorável (contrato único de inspeção).
 * Textos educativos e genéricos — sem fabricante, modelo, potência de inversor, norma inventada ou resultado aferido.
 */
import type { FlowStepId } from '../core/solar-engine.ts';
import type { ZoneId } from '../experience/territory-plan.ts';
import {LIT_ZONES,lampId} from '../experience/night-lighting-plan.ts';

export type PartKey = string;
export interface HotspotDef {
  id: string; zone: ZoneId; index: string; name: string; tag: string;
  body: string; safety?: string;
  part: PartKey[]; flow?: FlowStepId;
  /** câmera: deslocamento a partir da âncora (posição relativa) */
  view: { offset: [number, number, number] };
}
const DIDATICO = 'Representação didática: quantidades, potências e traçados não são projeto, nem dado de instalação real.';
export const HOTSPOTS: HotspotDef[] = [
  // ── indústria (inalterado desde a V0.5)
  { id: 'modulos', zone: 'industrial', index: '01', name: 'Módulos fotovoltaicos', tag: 'GERAÇÃO · CC', part: ['modules'], flow: 'modulo',
    body: 'Arranjo coplanar sobre a telha metálica, em retrato, distribuído em blocos com corredores de manutenção. A água norte é preenchida primeiro: no hemisfério sul ela recebe mais irradiação ao longo do ano.',
    safety: 'Quantidade e potência por módulo são premissas didáticas (580 Wp). Projeto real depende de levantamento estrutural, sombreamento e equipamento especificado.', view: { offset: [-16, 14, 20] } },
  { id: 'estrutura', zone: 'industrial', index: '02', name: 'Estrutura de fixação', tag: 'TRILHOS · ANCORAGEM', part: ['rails'],
    body: 'Dois trilhos de alumínio por fileira apoiam os módulos a poucos centímetros da telha, mantendo ventilação sob o vidro e alinhamento com a inclinação da cobertura.',
    safety: 'Fixação e carga sobre a cobertura exigem verificação estrutural por responsável habilitado.', view: { offset: [-7, 4.5, 9] } },
  { id: 'cabeamento', zone: 'industrial', index: '03', name: 'Cabeamento CC', tag: 'STRINGS · ELETROCALHA', part: ['tray'], flow: 'cc',
    body: 'Módulos ligados em série formam strings (aqui, 14 módulos por string, ilustrativo). Os condutores CC seguem por eletrocalha na cumeeira e descem pelo oitão até as proteções.',
    safety: 'Circuitos CC permanecem energizados sob luz. Traçado mostrado é didático, não rota executiva.', view: { offset: [-14, 9, 12] } },
  { id: 'protecao', zone: 'industrial', index: '04', name: 'Proteção e seccionamento CC', tag: 'STRING BOX', part: ['stringbox'], flow: 'cc',
    body: 'Antes do inversor, cada grupo de strings passa por dispositivos de proteção e seccionamento, permitindo isolar o circuito para operação e manutenção.',
    safety: 'Especificação de dispositivos depende de tensão/corrente do arranjo e de normas aplicáveis.', view: { offset: [-7, 2.5, 4] } },
  { id: 'inversores', zone: 'industrial', index: '05', name: 'Inversores', tag: 'CC → CA', part: ['inverter'], flow: 'inversor',
    body: 'Quatro inversores string instalados na fachada sombreada, sob cobertura técnica, convertem a energia CC em CA. A potência nominal dos equipamentos não é especificada nesta demonstração.',
    safety: 'Relação CC/CA, temperatura e ventilação são definidas em projeto, não nesta visualização.', view: { offset: [-8, 2.6, 2.5] } },
  { id: 'quadro', zone: 'industrial', index: '06', name: 'Quadro CA e medição', tag: 'CARGAS · REDE', part: ['qgbt', 'cabin'], flow: 'consumo',
    body: 'A saída CA segue ao quadro geral, alimentando as cargas internas. O excedente segue pela medição na cabine de entrada e pela rede de distribuição até a subestação.',
    safety: 'Conexão, medição e compensação dependem da distribuidora e da regulação vigente — não modeladas aqui.', view: { offset: [-16, 9, 16] } },

  // ── casa
  { id: 'casa_pv', zone: 'casa', index: '01', name: 'Módulos na cobertura', tag: 'GERAÇÃO · CC', part: ['casa_pv'], flow: 'cc',
    body: 'Trinta e seis módulos em retrato distribuídos sobre a água norte da cobertura da mansão, presos por estruturas de fixação. Sombra de chaminé, árvore ou prédio vizinho reduz a geração de toda a string.',
    safety: DIDATICO, view: { offset: [6, 7, -9] } },
  { id: 'casa_inversor', zone: 'casa', index: '02', name: 'Inversor', tag: 'CC → CA', part: ['casa_inversor'], flow: 'inversor',
    body: 'Instalado na parede sombreada, com proteções CC e CA próximas. Converte a corrente contínua dos módulos em alternada, sincronizada com a rede.',
    safety: 'Inversores conectados à rede desligam quando ela cai (anti-ilhamento): sem bateria, a casa não fica energizada pelo sol durante uma falta.', view: { offset: [7, 2.2, 3.5] } },
  { id: 'casa_medidor', zone: 'casa', index: '03', name: 'Medidor bidirecional', tag: 'MEDIÇÃO', part: ['casa_medidor'], flow: 'consumo',
    body: 'Registra separadamente a energia consumida da rede e a injetada nela. O que a casa não usa no momento segue para a rede e é consumido pelos vizinhos.',
    safety: 'Compensação de créditos segue regras da distribuidora e da regulação vigente — não simuladas aqui.', view: { offset: [-3, 1.5, -6] } },
  { id: 'casa_rede', zone: 'casa', index: '04', name: 'Ramal de ligação', tag: 'REDE DE DISTRIBUIÇÃO', part: ['casa_rede'], flow: 'consumo',
    body: 'O mesmo ramal leva energia nos dois sentidos: à noite a casa consome da rede; ao meio-dia pode injetar excedente. A geração soma à rede, não a substitui.',
    safety: DIDATICO, view: { offset: [2, 4, -10] } },
  { id: 'casa_cargas', zone: 'casa', index: '05', name: 'Cargas da casa', tag: 'CONSUMO', part: ['casa_cargas'],
    body: 'Climatização, chuveiro e refrigeração concentram o consumo. Deslocar parte do uso para as horas de sol aumenta o aproveitamento direto da geração.',
    safety: DIDATICO, view: { offset: [-6, 2, 5] } },

  // ── estádio
  { id: 'estadio_pv', zone: 'estadio', index: '01', name: 'Cobertura fotovoltaica', tag: 'GERAÇÃO · CC', part: ['estadio_pv'], flow: 'cc',
    body: 'A cobertura que protege a arquibancada recebe fileiras de módulos ao longo de todo o anel. Grandes coberturas existentes são áreas de geração sem ocupar solo novo.',
    safety: DIDATICO, view: { offset: [30, 22, 40] } },
  { id: 'estadio_inversores', zone: 'estadio', index: '02', name: 'Sala de inversores', tag: 'CC → CA', part: ['estadio_inversores'], flow: 'inversor',
    body: 'Os circuitos descem pelos pilares até uma sala técnica ventilada, onde inversores convertem e entregam a energia ao quadro geral do estádio.',
    safety: DIDATICO, view: { offset: [-14, 6, 10] } },
  { id: 'estadio_cargas', zone: 'estadio', index: '03', name: 'Iluminação e cargas', tag: 'CONSUMO', part: ['estadio_cargas'],
    body: 'Refletores, telões e climatização consomem sobretudo à noite, em dias de evento; a geração acontece de dia. A rede faz a ponte entre os dois horários.',
    safety: 'Sem armazenamento, a geração diurna não abastece o jogo noturno diretamente — ela é compensada na rede, quando a regra local permite.', view: { offset: [20, 6, 24] } },

  // ── carport
  { id: 'carport_pv', zone: 'carport', index: '01', name: 'Cobertura das vagas', tag: 'GERAÇÃO · CC', part: ['carport_pv'], flow: 'cc',
    body: 'Estrutura metálica sobre o estacionamento: sombra para os veículos e geração no mesmo espaço. Inclinação suave para o norte e escoamento de água.',
    safety: DIDATICO, view: { offset: [18, 12, 22] } },
  { id: 'carport_recarga', zone: 'carport', index: '02', name: 'Recarga de veículos', tag: 'CARGA · CA', part: ['carport_recarga'], flow: 'consumo',
    body: 'Carregadores na cabeceira das fileiras. Quando há sol, parte da recarga coincide com a geração; o restante vem da rede.',
    safety: 'Potência de recarga e quantidade de pontos dependem de projeto elétrico e da capacidade da conexão.', view: { offset: [8, 3, 8] } },
  { id: 'carport_inversor', zone: 'carport', index: '03', name: 'Inversor', tag: 'CC → CA', part: ['carport_inversor'], flow: 'inversor',
    body: 'Fixado em um pilar, recebe as strings da cobertura e entrega CA ao quadro que alimenta os carregadores.',
    safety: DIDATICO, view: { offset: [6, 2.5, 6] } },

  // ── posto
  {id:'posto_bombas',zone:'posto',index:'04',name:'Bombas e cargas do posto',tag:'CONSUMO · CA',part:['posto_bombas'],flow:'consumo',body:'Bombas, iluminação e loja são cargas da instalação. O fluxo ilustra a alimentação elétrica; não simula o abastecimento de combustível.',safety:DIDATICO,view:{offset:[7,3,8]}},
  { id: 'posto_pv', zone: 'posto', index: '01', name: 'Cobertura das bombas', tag: 'GERAÇÃO · CC', part: ['posto_pv'], flow: 'cc',
    body: 'A cobertura que já existe sobre as bombas recebe módulos. Geração no próprio ponto de consumo: loja, refrigeração, iluminação e bombas.',
    safety: DIDATICO, view: { offset: [14, 10, 16] } },
  { id: 'posto_recarga', zone: 'posto', index: '02', name: 'Recarga de veículos', tag: 'CARGA · CA', part: ['posto_recarga'], flow: 'consumo',
    body: 'Pontos de recarga ao lado das bombas. Durante o dia, parte da recarga coincide com a geração da cobertura; o restante vem da rede.',
    safety: 'Recarga rápida exige estudo de demanda e da conexão com a distribuidora.', view: { offset: [7, 3, 7] } },
  { id: 'posto_inversor', zone: 'posto', index: '03', name: 'Inversor e quadro', tag: 'CC → CA', part: ['posto_inversor'], flow: 'inversor',
    body: 'Na parede lateral da loja: converte a energia da cobertura e a entrega ao quadro que alimenta loja e carregadores.',
    safety: DIDATICO, view: { offset: [6, 2.5, 5] } },

  // ── usina em solo
  { id: 'usina_mesas', zone: 'usina', index: '01', name: 'Mesas fixas', tag: 'GERAÇÃO · CC', part: ['usina_mesas'], flow: 'cc',
    body: 'Mesas com duas fileiras de módulos em retrato, inclinadas e voltadas ao norte, em linhas afastadas para que uma não sombreie a outra no inverno.',
    safety: 'Inclinação, espaçamento e fundação dependem de topografia, solo e projeto. Valores mostrados são ilustrativos.', view: { offset: [40, 26, -50] } },
  { id: 'usina_skid', zone: 'usina', index: '02', name: 'Eletrocentro', tag: 'CC → CA → MT', part: ['usina_skid'], flow: 'inversor',
    body: 'Contêiner com inversores e transformador elevador: concentra as strings de várias mesas, converte em CA e eleva a tensão para a rede.',
    safety: DIDATICO, view: { offset: [14, 7, -14] } },
  { id: 'usina_conexao', zone: 'usina', index: '03', name: 'Cabine de conexão', tag: 'MEDIÇÃO · PROTEÇÃO', part: ['usina_conexao'], flow: 'consumo',
    body: 'Ponto de entrega à distribuidora, com medição e proteção. Dali a energia segue pela linha rural até a subestação da cidade.',
    safety: 'Acesso à rede exige estudo e autorização da distribuidora — não representados aqui.', view: { offset: [16, 8, 14] } },

  { id: 'usina_bateria', zone: 'usina', index: '04', name: 'Armazenamento em baterias', tag: 'BESS · CA', part: ['usina_bateria'], flow: 'consumo',
    body: 'Contêiner de baterias junto à conexão: guarda parte da energia do dia e a devolve quando a geração cai, no fim da tarde ou à noite. Sem armazenamento, não há geração fotovoltaica à noite.',
    safety: 'Capacidade, autonomia e regras de operação não são especificadas nesta representação.', view: { offset: [12, 6, 12] } },

  // ── curral solar
  { id: 'curral_pv', zone: 'curral', index: '01', name: 'Cobertura do curral', tag: 'GERAÇÃO · CC', part: ['curral_pv'], flow: 'cc',
    body: 'A água norte da cobertura recebe os módulos; a sul permanece metálica. A mesma estrutura que sombreia o gado gera energia para a propriedade.',
    safety: DIDATICO, view: { offset: [26, 16, -28] } },
  { id: 'curral_gado', zone: 'curral', index: '02', name: 'Área de descanso', tag: 'BEM-ESTAR', part: ['curral_gado'],
    body: 'Sombra e ventilação no período mais quente do dia: o gado se concentra sob a cobertura, junto ao cocho e aos bebedouros.',
    safety: 'Lotação, pé-direito e orientação do curral seguem critérios zootécnicos e de projeto — não especificados aqui.', view: { offset: [16, 8, 18] } },
  { id: 'curral_ventilacao', zone: 'curral', index: '03', name: 'Ventilação e bombeamento', tag: 'CONSUMO', part: ['curral_ventilacao', 'curral_agua'], flow: 'consumo',
    body: 'Ventiladores e bombas d’água trabalham justamente nas horas de sol forte, quando a geração é maior — boa coincidência entre produção e uso.',
    safety: DIDATICO, view: { offset: [10, 4, -14] } },
  { id: 'curral_inversor', zone: 'curral', index: '04', name: 'Inversor e quadro', tag: 'CC → CA', part: ['curral_inversor'], flow: 'inversor',
    body: 'Na cabeceira, protegidos do tempo: o inversor alimenta o quadro da propriedade, e o excedente segue pelo ramal até a linha rural.',
    safety: DIDATICO, view: { offset: [8, 3, 6] } },
  // ── expansão costeira
  {id:'aeroporto_pv',zone:'aeroporto',index:'01',name:'Hangares solares',tag:'GERAÇÃO · CC',part:['aeroporto_pv'],flow:'cc',body:'Módulos nas coberturas dos hangares aproveitam grandes áreas para produzir energia destinada à infraestrutura aeroportuária.',safety:DIDATICO,view:{offset:[65,40,65]}},
  {id:'aeroporto_operacao',zone:'aeroporto',index:'02',name:'Aviação executiva',tag:'OPERAÇÕES EM SOLO',part:['aeroporto_operacao'],body:'Pátio e terminal executivo com veículos de apoio. A geração solar contribui para as cargas do aeroporto, não representa propulsão solar das aeronaves.',safety:DIDATICO,view:{offset:[62,35,62]}},
  {id:'aeroporto_bess',zone:'aeroporto',index:'03',name:'Armazenamento e recarga',tag:'BESS · CA',part:['aeroporto_bess'],flow:'consumo',body:'Armazenamento e recarga podem apoiar operações em solo e gerenciamento da demanda energética.',safety:DIDATICO,view:{offset:[48,30,52]}},
  {id:'porto_pv',zone:'porto',index:'01',name:'Armazéns fotovoltaicos',tag:'GERAÇÃO · CC',part:['porto_pv'],flow:'cc',body:'Coberturas dos centros logísticos e abrigos de veículos são oportunidades de geração local.',safety:DIDATICO,view:{offset:[60,45,70]}},
  {id:'porto_logistica',zone:'porto',index:'02',name:'Terminal de contêineres',tag:'LOGÍSTICA · CA',part:['porto_logistica'],flow:'consumo',body:'Guindastes, movimentação de cargas e equipamentos de terminal demandam infraestrutura elétrica e planejamento de operação.',safety:DIDATICO,view:{offset:[65,45,65]}},
  {id:'porto_navio',zone:'porto',index:'03',name:'Navio atracado',tag:'INFRAESTRUTURA MARÍTIMA',part:['porto_navio'],body:'O terminal conecta transporte marítimo e terrestre. A alimentação elétrica em terra depende de infraestrutura e compatibilidade com as embarcações.',safety:DIDATICO,view:{offset:[72,48,78]}},
];
for(const zone of LIT_ZONES) HOTSPOTS.push({id:lampId(zone),zone,index:'L',name:'Iluminação noturna',tag:'LUZ · CONSUMO',part:[lampId(zone)],flow:'consumo',body:'Os postes e refletores acendem progressivamente ao anoitecer. À noite a iluminação é alimentada pela rede ou armazenamento disponível, não pela geração fotovoltaica instantânea.',safety:DIDATICO,view:{offset:[12,6,15]}});
export function hotspotById(id: string) { return HOTSPOTS.find((h) => h.id === id) ?? null; }
export function hotspotsForZone(zone: ZoneId) { return HOTSPOTS.filter((h) => h.zone === zone); }
