# SET77 SOLAR / LOGBOOK™
## 2026-11-28 — V0.1 / FOUNDATION
**Estado:** DEMO_LOCAL / NÃO APROVADO / SEM CLIENTE

### Confirmado por evidência desta tarefa
- Recebidos 2 ZIPs contendo, juntos, 7 imagens e 6 vídeos; também 8 MP4 externos e 5 arquivos de imagem avulsos (incluindo prints de conversas).
- 14 vídeos e 12 imagens foram inspecionados por amostragem; referências resumidas em `docs/REFERENCE_AUDIT.md`.
- Encontradas empresas solares na região de Araxá e sites públicos para algumas. `commercial/ARAXA_PROSPECTS.csv`.
- Protótipo escrito e testes unitários do estimador didático executados com êxito (4/4).

### Decisão de arquitetura adotada como hipótese de trabalho
- Demo autoral SET77 sem personalização para cliente prospect.
- Versão V0.1 entrega 2.5D visual ilustrativo; WebGL/GLB premium será fase futura, condicionada à aprovação.
- Nenhuma geração estimada declarada engenharia real; ausência de integração CRM por segurança.

### Bloqueios/pendências
- QA browser/mobile visual, WebGL real, asset técnico e autorização de imagens.
- Pesquisa de cliente pagante, contato comercial, contrato, dados/engenheiro responsável.
- Não foi feito commit, push, deploy, análise de presença digital total nem venda.

### FOCUS / máximo 3
[P0] revisar direção com Pedro/Ramon;
[P0] validar prospect prioritário e proposta;
[P1] especificar uma primeira cena GLB coerente.

### Prova
`node --test prototype/tests/*.test.mjs` => quatro testes aprovados em 2026-11-28. Não equivale a QA de navegador.

---

## 2026-11-28 — V0.2 / REVISAO DE ESTRATEGIA COMERCIAL
**Estado:** ESTRATÉGIA DOCUMENTADA / SEM CLIENTE / CÓDIGO V0.1.

### Direção nova recebida
- Preferência por experiência já pronta e contextualizada para empresa real, não apenas catálogo genérico SET77.
- Manter todos os módulos de referência como capacidade da plataforma, embora não possam ser atribuídos falsamente à empresa alvo.
- Reutilizar o motor para adaptar a outros prospects quando não houver fechamento.

### Decisão de trabalho proposta
- Começar com conceito PU-KEM (portfólio público é diferencial), prospecção paralela Proccel, Redux em seguida.
- Estrutura dual: `pitch não oficial` + `SET77 Energy Lab`; futuras marcas via configuração.
- 3 minutos de jornada principal, fase técnica e comercial completas para pelo menos 1 caso.

### Limites
- Sem contato, autorização de marca, fotos, NDA ou contrato.
- Nenhum rebrand dinâmico ou WebGL implementado nesta revisão; somente docs/estratégia.
- Escopo, retorno e patrimônio não comprovados. Nem o tamanho da empresa nem venda podem ser garantidos.

### FOCUS
[P0] Fontes/autorização de case e assets. [P0] Storyboard e schema multimarca. [P1] Vertical slice 3D validável.

---


## 2026-11-28 | V0.3 / Auditoria e handoff Claude
- Decisão confirmada: primeiro produto próprio SET77 multimódulo; depois personalização comercial para integradoras.
- Auditoria reaberta: 14 vídeos + 12 imagens, 6 frames por vídeo; referência não equivale a implementação.
- Corrigidos caminhos autodetectáveis de agentes e skills; criado prompt de arranque, tickets com gates e esquema white-label.
- Protótipo: catálogo e cases ilustrativos adicionados; 3D real/CRM/dados de engenharia seguem pendentes.
- Evidência: ver testes de V0.3, screenshots QA e matriz.

- Assets V0.3: 4 GLB gerados proceduralmente e validada leitura via trimesh, mas não integrados ao protótipo.
- Browser QA Playwright: smoke interativo Chromium 1440×900 e 390×844 sem erro de console; via HTML standalone embutido por bloqueio administrativo a localhost.
