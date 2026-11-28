/** Dados autorais de demonstração. NÃO representam portfólio contratado nem serviços próprios de uma integradora. */
export const SERVICE_CATEGORIES=Object.freeze([
 {id:'solar',label:'Fotovoltaico'}, {id:'infra',label:'Infraestrutura'}, {id:'future',label:'Evolução'}
]);
export const SERVICES=Object.freeze([
 {id:'residential',category:'solar',number:'01',title:'Solar residencial',description:'Arquiteturas de cobertura para autoconsumo residencial.',status:'conceito',scene:'residencial'},
 {id:'commercial',category:'solar',number:'02',title:'Comercial e industrial',description:'Instalações em edifícios, plantas industriais e empresas.',status:'conceito',scene:'industrial'},
 {id:'utility',category:'solar',number:'03',title:'Usinas fotovoltaicas',description:'Arranjos em solo, escala e infraestrutura energética.',status:'conceito',scene:'usina'},
 {id:'rural',category:'solar',number:'04',title:'Agro e propriedades rurais',description:'Aplicações de energia solar para operações rurais.',status:'conceito'},
 {id:'carports',category:'infra',number:'05',title:'Estacionamentos solares',description:'Coberturas com módulos fotovoltaicos e uso multifuncional.',status:'conceito',scene:'carport'},
 {id:'ev',category:'infra',number:'06',title:'Recarga elétrica',description:'Pontos de recarga e integração potencial com geração local.',status:'conceito'},
 {id:'battery',category:'infra',number:'07',title:'Armazenamento BESS',description:'Sistemas de baterias e gestão energética em diagrama educativo.',status:'conceito'},
 {id:'operations',category:'infra',number:'08',title:'Operação e manutenção',description:'Inspeção, manutenção preventiva e gestão de instalações.',status:'conceito'},
 {id:'monitoring',category:'infra',number:'09',title:'Monitoramento',description:'Leitura e apresentação de indicadores com dados identificados.',status:'conceito'},
 {id:'hybrid',category:'future',number:'10',title:'Sistemas híbridos',description:'Combinação didática de geração, rede, baterias e cargas.',status:'expansão'},
 {id:'microgrid',category:'future',number:'11',title:'Microrredes',description:'Cenários futuros de gerenciamento local e flexibilidade.',status:'expansão'},
 {id:'wind',category:'future',number:'12',title:'Outras renováveis',description:'Possibilidades de energia eólica e fontes complementares.',status:'expansão'},
]);
export const CONCEPT_CASES=Object.freeze([
 {id:'industrial-roof',index:'01',category:'industrial',title:'A cobertura como infraestrutura.',kind:'Complexo industrial',summary:'Um telhado amplo transformado em palco para explicar geração distribuída, equipamentos e operação.',features:['Cobertura fotovoltaica','Inversores e proteção','Visão dia/noite'],scene:'industrial'},
 {id:'solar-field',index:'02',category:'usina',title:'Energia em escala.',kind:'Usina em solo',summary:'Uma vista espacial apresenta fileiras de módulos, integração e a lógica de uma planta energética.',features:['Arranjos em solo','Controle de câmera','Informação técnica'],scene:'usina'},
 {id:'mobility',index:'03',category:'carport',title:'A cidade que gera.',kind:'Mobilidade e carport',summary:'Estacionamento solar e recarga ilustrativos, explicando o encontro entre mobilidade e infraestrutura.',features:['Cobertura com módulos','Veículos elétricos','Energia por dentro'],scene:'carport'}
]);
export function servicesForCategory(category='all'){
 if(category==='all') return SERVICES;
 if(!SERVICE_CATEGORIES.some(x=>x.id===category))throw Error('Filtro inválido');
 return SERVICES.filter(x=>x.category===category);
}
export function caseById(id){return CONCEPT_CASES.find(c=>c.id===id)||null}
export function catalogIntegrity(){
 const ids=SERVICES.map(s=>s.id);const caseIds=CONCEPT_CASES.map(c=>c.id);
 return new Set(ids).size===ids.length && new Set(caseIds).size===caseIds.length && SERVICES.every(s=>s.title&&s.description&&s.status);
}
