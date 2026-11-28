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

---

## 2026-11-28 | V0.4 / P0.1–P0.3 IMPLEMENTADOS EM `app/`
**Estado:** DEMO NAVEGÁVEL LOCAL / CONCEITO / SEM CLIENTE · branch `claude/gracious-brahmagupta-lylah0`

### Integração dos pacotes
- `SET77_SOLAR_ENGINE_V03_CLAUDE_HANDOFF.zip` extraído na raiz do repositório (estrutura preservada).
- `SET77_SOLAR_REFERENCIAS_ORIGINAIS.zip` extraído em `PRIVATE_REFERENCES/`: **14/14 MP4 e 12/12 imagens presentes e decodificáveis** (ffprobe/PIL). Observação: `videos/` contém também uma cópia idêntica (mesmo SHA-256) de `WhatsApp Image … 23.21.53.jpeg`.
- Privacidade: `PRIVATE_REFERENCES/`, `*.mp4` e os keyframes de `references/visual_audit/*.jpg` (derivados das mídias privadas) estão no `.gitignore`. `git ls-files` não contém nenhum desses arquivos.
- Base preservada: commit `78eb5d0` + tag `baseline-v0.3` antes de qualquer modificação.

### P0.1 — Auditoria (V0.3) — evidência `qa_evidence/v04_audit_baseline/`
- 7/7 testes do protótipo passam. Playwright 1440×900 e 390×844: 0 erros de console, navegação, filtros, diálogo (Esc), menu e exportação funcionam.
- Defeitos encontrados: fontes via `@import` do Google (bloqueio + requisição a terceiros); alvos de toque < 44 px (abas, “Explorar cenário”, menu, sliders); slider de potência sem `aria-valuetext`; loop Canvas a 60 fps mesmo parado; cidade pré-preenchida “Araxá / MG” (viés de prospect); jornada fora de ordem (explorador depois do portfólio) e duas grades de soluções redundantes; cena industrial com 27 módulos fixos sem relação com kWp; hero com órbita “77” sem caráter cinematográfico.
- Todos corrigidos na V0.4 (ver abaixo).

### Decisões de arquitetura
- Novo `app/`: **Vite 8.3.8 + TypeScript 6.0.3 + three 0.187.0** (versões com > 2 semanas). Sem React/R3F/GSAP: página majoritariamente de conteúdo e cena imperativa; o benefício não justificaria o custo de JS crítico. Reavaliar com múltiplas cenas.
- `prototype/` congelado como regressão; motor/catálogo/tenant **portados 1:1** para `app/src/core/` (mesmos valores, os 7 testes originais portados e mantidos também no protótipo).
- Cena industrial **procedural em código** (não os GLB conceituais): permite geometria nomeada, proporções testadas, instancing e zero risco de licença. Spec prévia em `docs/scenes/INDUSTRIAL_ROOFTOP_V01.md`.
- Céu visível art-directed (cúpula com keyframes) + Preetham só para reflexos: o Preetham ficava chapado nos ângulos baixos do hero.
- Fontes auto-hospedadas (OFL). Nenhuma requisição externa medida.

### P0.2 — Hero + cena 3D
- Hero: renders próprios da cena (pôr do sol → noite → meio-dia em crossfade com dolly lento; estático com reduced-motion). LCP = imagem WebP de 48 KB (desktop).
- Cena WebGL: galpão 54 × 26 m, telhado 10 %, **336 módulos** (2 águas × 3 blocos × 4 × 14, recuos e corredores testados), trilhos, eletrocalha na cumeeira, 4 string boxes, 4 inversores, quadro CA, cabine de medição/poste, docas, escritório, veículos, árvores, diorama.
- Câmera: intro aérea → 3/4, órbita limitada, presets (geral/cobertura/equipamentos), teclado (setas, +/−, R, Esc), clique na peça.
- 6 hotspots HTML projetados do 3D + chips acessíveis + inspetor com nota de segurança.
- Dia/noite no mesmo objeto (05:30–20:30, 4 presets animados): sol direcional com sombra, janelas/luminárias emissivas, estrelas, névoa casada ao horizonte. Texto explícito: “só iluminação, não altera a geração”.
- Fluxo de energia em 5 etapas (sol → módulos → CC/proteção → inversor → consumo/rede), CC lima e CA ciano, sincronizado com a câmera.
- Potência ilustrativa preenche a cobertura (água norte primeiro) e avisa quando excede (~195 kWp).
- Fallbacks: sem WebGL/perda de contexto/“Modo leve” → 2.5D portado da V0.3; render sob demanda; pausa fora da viewport/aba oculta; tier `low` automático.

### P0.3 — Jornada comercial conectada
Hero → Explorador (com fluxo) → Soluções (12, filtros; “Explorar em 3D” / “Configurar cenário”) → Portfólio (3 conceitos, diálogo com topologia/público, CTA para 3D ou configurador) → Configurador (cenário → potência **ou** consumo → resumo com premissas) → Briefing (pré-preenchido; exporta JSON v2 com cenário e componentes inspecionados; copiar resumo; **sem transmissão**). Estado único (`store.ts`): configurador ↔ cena 3D ↔ briefing.

### Testes
- `cd app && npm test` → **19/19** (7 portados + 12 novos: inversa consumo→kWp, snap de potência, área, ordem do fluxo, layout sem sobreposição/recuos/corredores, preenchimento norte, store, nenhuma marca de prospect no catálogo, CRM bloqueado).
- `cd prototype && node --test tests/*.test.mjs` → 7/7 (inalterado).
- `npm run build` (typecheck estrito) OK. JS crítico **15,8 KB gzip**; chunk 3D lazy **161 KB gzip**; CSS 8,3 KB gzip.

### QA browser (build de produção, Chromium headless + SwiftShader) — `qa_evidence/v04/report.json`
| Métrica / check | Desktop 1440×900 | Mobile 390×844 |
|---|---|---|
| FCP / LCP (lab, local, sem throttling) | 128 / 128 ms | 112 / 112 ms |
| CLS | 0,0024 (troca de fonte) | 0 |
| Transferência inicial | 280 KB | 232 KB |
| three carregado antes de rolar | não | não |
| Erros de console / requisições falhas / externas | 0 / 0 / 0 | 0 / 0 / 0 |
| Alvos < 44 px · âncoras quebradas · overflow-x | 0 · 0 · não | 0 · 0 · não |
| Cena pronta após chegar ao explorador | 4,0 s | 3,5 s |
| Draw calls / triângulos | 211 / 22,4 k | 208 / 22,4 k |
| Hotspots visíveis / inspetor / Esc | 6 / ok / ok | 6 / ok / ok |
| Noite + fluxo + etapa / potência → módulos (110 kWp → 190) | ok | ok |
| Modo leve ida/volta · serviço→configurador · diálogo + foco de retorno | ok | ok |
| Configurador por consumo (25.000 kWh/mês → 220 kWp) sincroniza cena e briefing | ok | ok |
| Briefing JSON exportado (schema v2, `noServerTransmission: true`) | ok | ok |
Reduced-motion: 0 animações em execução. `?nowebgl=1`: fallback 2.5D com os 6 componentes acessíveis.

### Limitações honestas
- FPS medido = 1–5 em **renderização por software**; desempenho em GPU real/celular físico **não medido**.
- Cena é conceito procedural low-poly estilizado, não fotorrealista; sem cliente, planta ou equipamento real.
- Cases 02 (usina) e 03 (carport) ainda usam arte 2.5D; cenas 3D residencial/usina/carport/BESS pendentes (P1-01).
- Sem leitor de tela, Safari/iOS, Firefox; sem deploy; sem CRM (bloqueado por design); estimativa continua didática.
- Arquivos GLB de `assets/3d/` não usados (decisão documentada acima), mantidos para referência.

### Próxima prioridade (máx. 3)
[P1-01] segunda cena 3D (usina em solo) reutilizando `world.ts`/`stage.ts` e virar a arte do case 02 em render próprio.
[P0-08] QA em hardware real (celular médio + desktop com GPU): FPS, memória, aquecimento; leitor de tela (NVDA/VoiceOver).
[P2-05] tokens/tenant editáveis para gerar a primeira variação white-label **após** autorização de um prospect.

### Prova
Comandos executados nesta sessão: `npm test` (19/19), `node --test prototype/tests/*.test.mjs` (7/7), `npm run build` (ok), `node app/qa/qa-full.cjs` contra `vite preview` (relatório acima).
