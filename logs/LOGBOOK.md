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

---

## 2026-11-28 | V0.5 / CICLO 1 — DIREÇÃO CINEMATOGRÁFICA (P0-A · P0-B · P0-C)
**Estado:** FILME INTERATIVO NAVEGÁVEL LOCAL / CONCEITO / SEM CLIENTE · branch `claude/gracious-brahmagupta-lylah0`
**Base:** `c6ebe9c` (V0.4) → `f78dad3` (docs V0.4 integrados) → `040e0f3` (checkpoint) → `df5e24f` (ciclo final).

### Integração
- `SET77_SOLAR_V04_CLAUDE_CONTINUIDADE.zip` e `SET77_SOLAR_V04_FULL_REFERENCIAS.zip` extraídos em pasta temporária e comparados: o pacote de continuidade está contido no FULL; as 28 mídias originais do FULL são **idênticas por SHA-256** às já integradas (14 MP4 + 12 imagens + README).
- Copiados sem sobrescrever (`cp -n`): `docs/v04/` (00–19 + JSONs), `CLAUDE_V04_ADDENDUM.md`, `PROMPT_MESTRE_PARA_CLAUDE.txt`, `scripts/verify-v04-package.mjs` (PASS), 16 agentes / 18 skills / 6 comandos `set77-*`. Único conflito: `README.md` → preservado; versão do pacote em `docs/v04/README_PACOTE_V04.md`.
- Screenshots do usuário em `PRIVATE_REFERENCES/current_solar_screenshots/` (ignorados pelo Git). `git ls-files` sem PRIVATE/MP4/keyframes/renders intermediários (corrigido padrão `**/qa/.renders/`).

### Referências SET77 estudadas (só leitura, clones rasos fora do repo, nada alterado)
- `777-labs-aviation@e1dad56`: `cameraPath.ts` (keyframes eye/target/fov em CatmullRom centrípeta, adaptação retrato) e `director.ts` (tempo contínuo fora do re-render, estados discretos, tiers, véu). **Princípio transferido, sem código copiado.**
- `777-labs-imobiliario@981a718` (branch `empreendimento-aura-residence`): mesmo ativo atravessando todas as perspectivas.
- `nutristock-set77-landing@d349c84`: scroll nativo por estabilidade, gramáticas por capítulo, anti-padrões (sem hero médio central, sem 3 cards, 1 cor de destaque, H1 ≥ clamp(3rem,9vw,8rem)).

### P0-A — Diagnóstico (V0.4)
Defeitos confirmados nos prints e no QA V0.4: cena enjaulada em moldura com HUD; UI permanente (presets, chips, barras) competindo com a instalação; estados em blocos separados (hero ≠ explorador ≠ fluxo); árvores icosaédricas, fachada branca de plástico, terreno-diorama flutuante, mapa de terreno de ~14 px/m; grade de 12 cards e 3 cards de cases; configurador como dashboard.

### P0-B — Hero 2.0 / materialidade (procedural, sem assets de terceiros)
- Horizonte contínuo (terreno 3 km com relevo distante e névoa proporcional à distância), via pública e linha de distribuição até o horizonte.
- Galpão grafite com nervuras (normal map), embasamento de concreto, rufos, faixa de vidro, docas com abrigos; escritório em pele de vidro com lajes.
- Pavimentos com microtextura (asfalto/concreto/brita), sinalização instanciada, sombras de contato.
- Vegetação: quebra-vento de eucaliptos + copas de aglomerado com oclusão por vértice + mata distante.
- Módulos com reflexo de céu (PBR clearcoat), telha trapezoidal de 0,25 m; tonemapping AgX; luz-chave/preenchimento rebalanceados.
- LCP = poster do **1º quadro do próprio filme** (`act-0-1600.webp`, 108 KB); WebGL entra por crossfade sobre o mesmo plano.

### P0-C — Um mundo, uma câmera, um progresso
- `app/src/experience/shots.ts` (puro, testado): 8 atos, 20 keyframes `{T, eye, target, lens}` com enquadramento próprio em retrato, luz cenográfica 16,4→17,65 h, fluxo didático por trecho, véu dos capítulos de conteúdo. Registro: `docs/v05/SHOT_REGISTRY_V05.md` (gerado do código).
- `film-director.ts`: scroll nativo → T contínuo (cada ato ocupa sua altura, sem zona morta) → `ts` amortecido; pausa/retomada; reduced-motion = plano representativo por ato.
- `scene/camera-rig.ts` (CatmullRom centrípeta) + `stage.ts` (modos filme/explorar, `returnTo` exato, near plane dinâmico).
- Macro "A célula" por **dolly contínuo** até um módulo de alta definição (moldura, células half-cut, multi-busbar, vidro, grampos) — sem corte.
- "O caminho": câmera percorre eletrocalha da cumeeira → oitão → proteções → inversores, com etapas CC/CA acesas em sincronia com as legendas.
- Modo explorar só sob demanda; retorno à pose do filme (QA: desvio 0,009 m).
- Capítulos 05–07 sobre o mesmo mundo velado (sem divisores): aplicações como índice editorial, portfólio em linhas monumentais, configurador cuja cobertura ao fundo reflete os módulos, decisão com retorno ao plano de abertura.

### Testes e medições (comandos executados nesta sessão)
- `npm test` → **27/27** (19 anteriores + 8 da shot table). `node --test prototype/tests/*.test.mjs` → 7/7. `npm run build` (tsc estrito) OK.
- Bundles: JS crítico **18,3 KB gzip**; 3D lazy **169 KB gzip** (stage 107 + three.core 62); CSS 6,9 KB gzip.
- QA `app/qa/qa-film.cjs` contra build de produção (Chromium + SwiftShader) — `qa_evidence/v05/report.json`:

| Check | Desktop 1440×900 | Mobile 390×844 |
|---|---|---|
| FCP / LCP (lab) | 148 / 148 ms | 100 / 100 ms |
| CLS | 0,008 | 0 |
| Transferência inicial (sem 3D) | 199 KB | 181 KB |
| Chunk 3D inicia após o LCP | sim (180 ms) | sim (129 ms) |
| Erros console / falhas / externas | 0 / 0 / 0 | 0 / 0 / 0 |
| Alvos < 44 px · âncoras quebradas · overflow-x | 0 · 0 · não | 0 · 0 · não (também 360×800) |
| Reversibilidade (mesmo T ida/volta) | Δ 0,25 m | Δ 0,07 m |
| Retorno do modo explorar | Δ 0,009 m (2,9–6,4 s até `film` a ~1 fps) | Δ 0,009 m |
| Hotspots 6 · inspetor · Esc · noite · fluxo · potência → módulos · modo leve | ok | ok |
| Aplicações (filtros 3/12) · serviço → configurador · diálogo + foco | ok | ok |
| Configurador por consumo 25.000 kWh/mês → 220 kWp sincroniza cena e briefing | ok | ok |
| Briefing JSON v2 exportado (`noServerTransmission: true`) | ok | ok |
Reduced-motion: 0 animações; `ts` assume o hold (2,85 no ato 2). `?nowebgl=1`: posters por ato trocam com o capítulo; modo explorar em 2.5D com inspetor.

### Defeitos encontrados e corrigidos durante o ciclo
- Legendas subindo sobre a navegação (pin `sticky` < duração do ato) → palco fixo com visibilidade dirigida.
- Mobile com viewport de layout 504 px (véu `::before` transbordando) → `overflow` contido; QA passa a comparar com `visualViewport`.
- `data-act` no `<html>` colidindo com o seletor dos atos → `data-film-act`.
- Three sem tree-shaking (import de namespace) → fábrica de pose no rig.
- Chips do modo explorar esticados; barra superior do explorar quebrando no mobile.

### Gates (docs/v04/10)
Q1 Première **parcial** (still forte com WebGL off; ainda estilizado, não fotorrealista) · Q2 **ok** · Q3 **parcial** · Q4 **ok** (medido) · Q5 **ok** · Q6 **ok** (390/360) · Q7 **parcial** (teclado/foco/reduced-motion ok; leitor de tela não testado) · Q8 **parcial** (bundle e lab medidos; GPU real não) · Q9 **ok** · Q10 **ok**.

### Limitações honestas
- FPS ≈1 é renderização por software; desempenho em GPU real/celular físico **não medido**.
- Cena procedural estilizada; pipeline Blender/GLB/KTX2 (doc 07) não executado; sem fotogrametria nem assets licenciados.
- Ato 05 ainda não tem match cut para outras tipologias 3D (residencial/usina/carport seguem 2.5D).
- Barra inferior do modo explorar ocupa ~40% da tela no mobile.
- Sem deploy, sem PR, sem CRM; estimativas continuam didáticas.

### Próximo passo (máx. 3)
[P1-H] Medir em GPU real (desktop + celular médio): FPS, memória, aquecimento; ajustar tiers.
[P1-G] Ato 05 com UM match cut convincente para usina em solo (mesmo mundo, nova escala).
[P1-D] Compactar o modo explorar no mobile (folha recolhível) e testar leitor de tela.

## 2026-11-28 | V0.6 “Rede Viva” — G1 a G6 em `app/` (sem reset; base `baseline-v0.5` = 32bd030)

### Escopo pedido × status (evidência abaixo)
| Pedido | Status |
|---|---|
| P1 bugs BUG-01/02/03/04/08 + fluxo automático | **feito** — ver `docs/v06/qa/BUG_STATUS_V06.md` |
| P2 módulo explodido (mesmo módulo, 7 camadas, reversível, volta à matriz) | **feito (protótipo procedural)** |
| P3 rede viva: linha → subestação → cidade dessaturada que acende (ponteiro/toque), contribuição à rede | **feito (procedural)** |
| P4 mundos: estádio, casas, posto, usina em solo (+ bateria), carport, fazenda/curral solar — reconhecíveis e exploráveis em 3D | **feito (procedural, sem GLB licenciado)** |
| Brief original do usuário (história Giallo-like: fios na estrada, zoom na cidade P&B, explosão de luz, noite→dia, clique direto nos lugares, módulo flutuante com setas) | **feito** — ver BUG_STATUS_V06 §G3–G6 |
| Configurador como epílogo / estação de decisão | **feito** |
| Copy mínima, sem rótulos numerados, cards, HUD ou emoji | **feito** (índice de aplicações, portfólio em cards e numerais removidos) |
| Pedestres/veículos em movimento, GPU real, leitor de tela | **não feito** — ver limitações |

### Arquitetura (decisões)
- **Um mundo, uma câmera, um progresso** mantidos: os 8 atos continuam (o FilmDirector e os testes dependem disso); atos 4–7 foram reaproveitados como Rede → Cidade → Campo → Decidir.
- `experience/territory-plan.ts` (puro, testado): coordenadas de subestação, cidade, estádio, carport, casa, usina, curral; máscara de terreno plano; ordem/onda da cidade; folga da câmera sobre prédios; zonas exploráveis.
- `scene/territory.ts`: geometria procedural instanciada de todo o território + condutores do grafo elétrico + âncoras + partes destacáveis.
- Dessaturação/vida urbana por shader (`onBeforeCompile`, atributo `aOrder` por instância): cor e janelas voltam quando a onda passa; ponteiro antecipa localmente.
- Explorar: **contrato único por zona** (`ZONES` + `hotspotsForZone`): órbita limitada por zona, hotspots e chips da zona, Esc volta à pose exata do filme.
- Sol/sombra acompanham o ponto de interesse em passos de 16 m (sem tremulação); céu e estrelas centrados na câmera; frustum de sombra 80–240 m conforme distância.
- Fluxo: tubos e pulsos dimensionados pelo comprimento do condutor; à noite somem CC e saída de inversores e os trechos de rede invertem (a rede supre as cargas).

### Arquivos
Novos: `app/src/experience/territory-plan.ts`, `app/src/scene/territory.ts`, `app/tests/territory.test.ts`, `app/src/experience/exploded.ts`, `app/tests/exploded.test.ts`, `docs/v06/qa/BUG_STATUS_V06.md`.
Alterados: `world.ts`, `stage.ts`, `flow.ts`, `hotspots.ts`, `camera-rig.ts`, `shots.ts`, `film.ts`, `sections.ts`, `main.ts`, `index.html`, `main.css`, `render.html`, `qa/qa-film.cjs`, `qa/render-acts.cjs`, `public/renders/act-*.webp` (posters regenerados da mesma cena).

### Testes e medições (executados nesta sessão, build de produção)
- `npm test` → **38/38** (shot table, módulo explodido, território: trajetória crua nunca atravessa prédios nem telhado; relógio 0–24; zonas com hotspots; sem números de resultado inventados). `npm run build` (tsc estrito) OK.
- Bundles: JS crítico 22,1 KB gzip; 3D lazy 188 KB gzip (stage 123 + three.core 65); CSS 7,4 KB gzip.
- QA `app/qa/qa-film.cjs` — `qa_evidence/v06/report.json`:

| Check | Desktop 1440×900 | Mobile 390×844 |
|---|---|---|
| FCP / LCP (lab; LCP = texto) | 160 / 160 ms | 124 / 124 ms |
| CLS | 0,008 | 0 |
| Transferência inicial (sem 3D) | 207 KB | 183 KB |
| Chunk 3D inicia após o LCP | quase (159 ms vs LCP 160 ms) | sim |
| Erros console / falhas / externas / âncoras quebradas / alvos < 44 px / overflow-x | 0 / 0 / 0 / 0 / 0 / não | 0 / 0 / 0 / 0 / 0 / não (360×800 também) |
| Fluxo: desvio dos pulsos ao condutor / herói fora da explosão | 0 / 0 | 0 / 0 |
| Fluxo automático no filme e ao entrar em Explorar | sim / sim | sim / sim |
| Noite (19:36): geração FV / rede | não / sim | não / sim |
| Cidade: repouso na chegada → acesa → volta ao rolar para trás; ponteiro antecipa | 0 → 1 → 0; sim | 0 → 1 → 0; (toque) |
| Reversibilidade da câmera (mesmo T ida/volta) | Δ 0,05 m | Δ 0,07 m |
| Zonas exploradas (hotspots da zona, ferramentas industriais ocultas) | casa 5 · estádio 3 · usina 4 · curral 4 | casa 5 · curral 4 |
| Configurador 25.000 kWh/mês → 220 kWp sincroniza cena; “Ver na cena” por cenário | ok | ok |
| Briefing JSON v2 local (`noServerTransmission: true`, zonas inspecionadas) | ok | ok |
Movimento reduzido: 0 animações; `ts` assume o plano do ato (2,54; cidade 5,35 com onda 0,42). Sem WebGL: posters do ato (ex.: `act-6` no campo), Explorar em 2.5D (casa → ilustração residencial).
Retorno do modo explorar (teste dedicado): indústria 0,04 m · casa 0,15 · estádio 0,41 · carport 0,07 · posto 0,41 · usina 0,21 · curral 0,54 m.

### Defeitos encontrados e corrigidos neste ciclo
- BUG-01 (câmera dentro do telhado), BUG-02/03/04 (fluxo fora dos condutores), BUG-07 (fluxo até o 2º poste), BUG-08 (fluxo só com clique) — ver BUG_STATUS_V06.
- Fluxo FV saindo dos módulos à noite (herdado da V0.5).
- Legenda do módulo explodido sobre o título → margem livre à esquerda com seta.
- Câmera do hotspot “Inversor” da casa entrando na casa vizinha → quintal lateral na casa explorável.
- QA: corrida no helper de scroll (media antes do scroll ser processado) e passo do configurador — corrigidos no script.

### Limitações honestas
- Tudo é procedural e estilizado (sem GLB licenciado, sem fotogrametria); cidade e propriedades genéricas; sem pedestres/veículos em movimento.
- FPS e memória em GPU real e celular físico **não medidos** (SwiftShader ≈ 0,3–1 qps com o território inteiro; ~660k triângulos e ~500 draw calls no plano da rede/cidade em qualidade econômica).
- Estádio e curral sem ilustração 2.5D própria no modo sem WebGL (usam o poster do ato).
- Leitor de tela não testado.

### Próximo passo (máx. 3)
[P1] Medir em GPU real (desktop + celular médio) e criar LOD por zona (ocultar cidade/campo fora do plano; reduzir instâncias no tier baixo).
[P1] Substituir peças-chave por GLB licenciado/autoral com LOD (inversor, eletrocentro, gado) mantendo a hierarquia técnica.
[P2] Veículos/pedestres sutis na cidade e áudio opcional (sem autoplay).

### Deploy (autorizado pelo usuário: “faz tudo que falta e sobe com tudo feito”)
- Produção: https://set77-solar-engine.vercel.app — deployment `dpl_2kzgwe3REPEdmBhhjvHmB949iiu1`, commit `b95dded`, branch `claude/gracious-brahmagupta-lylah0`, estado READY.
- Verificado após o deploy: HTML V0.6 servido, posters 200, `PRIVATE_REFERENCES/` 404; teste na página pública (cidade, T 5,6): 0 erros de console, fluxo visível, desvio 0. Captura: `qa_evidence/v06/producao_cidade.png`.
- Versão anterior (V0.5) segue disponível para rollback: `dpl_2kL8AVnUUnRLXivgXrKcmfVT9ytn`.
