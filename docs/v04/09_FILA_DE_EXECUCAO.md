# 09 | EXECUTION TRACKER V0.5

Definições: FEITO (evidência), PARCIAL, PENDENTE, BLOQUEADO. P0 no máximo três tarefas em paralelo. A prioridade não é quantidade de features, mas acabamento da passagem principal.

| ID | Tarefa | Critério de aceite verificável | Estado inicial |
|---|---|---|---|
| P0-A | Baseline QA/git, screenshots 1440×900/390×844, listar defects | build e testes com logs, screenshot do estado atual, git status e rollback | PENDENTE validação atual |
| P0-B | Hero editorial e instalação sem maquete | 3 capturas em diferentes tempos, materiais convincentes, tipografia e CTA legíveis; poster LCP | PENDENTE |
| P0-C | Ligação câmera HERO → MÓDULO → INVERSOR | um progresso único, transição contínua ou match cut justificável, scroll reversível, hotspots e reset | PENDENTE |
| P1-D | Reescrever UI minimalista explorador | um painel técnico por vez, sem barras redundantes, acessibilidade equivalente | PENDENTE |
| P1-E | Dia/noite do mesmo mundo | geometria idêntica, luz coerente, controles contextualizados, notas técnicas | PARCIAL na V0.4 |
| P1-F | Configurador integrado à narrativa | 3 etapas, sem introduzir dashboard permanente, testes de estado e export JSON | PARCIAL funcional |
| P1-G | Cases e categorias em transição por escala | versão conceitual clara, portfolio real apenas autorizado; sem grid de 3 cards padrão | PARCIAL funcional |
| P1-H | Lighthouse/perf e mobile device | LCP/CLS/INP quando medível, FPS em hardware, degradadores, sem WebGL | PENDENTE |
| P2-I | Serviços adicionais e cenas | aprovar cada módulo com asset e prova técnica, sem scope creep | PENDENTE |
| P2-J | Modos white-label | configurações por tenant com schema e isolamento, depois de filme próprio | PENDENTE |

## Iteração de execução exigida
1. Hipótese visual de 2 frases; base visível antes.
2. Alterar somente os arquivos necessários, com commit reversível.
3. Capturar nova imagem dos mesmos frames; submeter testes.
4. Comparar ao roteiro, limpar poluição, validar com QA.
5. LOGBOOK: arquivos, evidência, performance, bloqueio, próximo ato.

## Não-fazer nesta rodada
Não mexer em preços, CRM, login, back-end real, browser scraping, prospecção, conteúdo fictício de clientes ou nova stack sem depender do resultado da história visual.

---

## Estado após o ciclo 1 de execução (28/11/2026, branch `claude/gracious-brahmagupta-lylah0`)
Evidência: `qa_evidence/v05/` (QA Playwright contra build de produção) e `logs/LOGBOOK.md`.

| ID | Estado | Evidência / observação |
|---|---|---|
| P0-A | **FEITO** | Testes 19/19 → 27/27, build, screenshots V0.4 (`qa_evidence/v04/`) usados como "antes"; defeitos listados no LOGBOOK |
| P0-B | **FEITO (procedural)** | Horizonte contínuo, fachada grafite nervurada, vegetação com oclusão, módulos com reflexo de céu, AgX, sombras de contato; poster LCP = 1º quadro do filme. Ainda não é fotorrealismo de pipeline Blender/GLB |
| P0-C | **FEITO** | `experience/shots.ts` + `film-director.ts` + `scene/camera-rig.ts`: um progresso, 8 atos, macro da célula por dolly contínuo (sem corte), caminho até inversores; reversibilidade e retorno do modo explorar medidos no QA |
| P1-D | **PARCIAL** | Modo explorar sob demanda (controles só ao assumir a câmera); falta reduzir ainda mais a barra inferior no mobile |
| P1-E | **PARCIAL** | Luz cenográfica contínua 16,4→17,65 h no filme; dia/noite completo no modo explorar |
| P1-F | **PARCIAL** | Configurador sobre o mundo; cobertura ao fundo reflete módulos do cenário industrial; outras tipologias ainda em 2.5D |
| P1-G | **PARCIAL** | Aplicações em índice editorial e cases em linhas (sem grade de cards); match cut para outras tipologias 3D pendente |
| P1-H | **PENDENTE** | Métricas apenas de laboratório (SwiftShader); hardware real não medido |
| P2-I / P2-J | PENDENTE | — |
