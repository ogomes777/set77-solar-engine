# PLANO DE EXECUÇÃO FASEADO, SEM DISPERSÃO

## Preparar (G0)
- confirmar repo, branch, HEAD, git status, Vercel alvo (não alterar produção sem aprovação), `.gitignore` para PRIVATE_REFERENCES.
- salvar screenshot e teste baseline; copiar docs v06 SEM apagar docs v04/v05.
- rodar `cd app && npm ci && npm test && npm run build` e QA Playwright disponível; registrar resultados efetivos.

## FASE 1 — manter o filme atual e reparar (P0)
1. BUG-01..04 com reproduções slow-scrub e snapshots. 2. ativação automática de fluxo por ato. 3. estender grafo até estrada, com placeholder honesto de cidade. 4. controlar transições sem botões obrigatórios. Gate G1 quando 4 bugs visuais eliminados e fase industrial intacta.

## FASE 2 — módulo explodido (P0)
1. Selecionar ID do módulo (instância) e matrizes. 2. reproduzir módulo com material PBR em alta definição. 3. dividir internamente corretamente, offsets relativos ao normal. 4. regra de desmontagem e remontagem reversível. 5. QA de lateral/flicker. Gate G2 após 5 ciclos forward/reverse sem desvio.

## FASE 3 — rua/rede/cidade (P0)
1. Grafo de alimentadores AC, segmentos e nós topológicos. 2. Corridor zone low fidelity e camera spline curta. 3. Cidade reconhecível e bairro em estado de repouso. 4. Ativação progressiva sem afirmar fornecimento exclusivo. 5. Inspeção real de casa. Gate G3.

## FASE 4 — aplicações premium (P1)
Estádio 3D reconhecível e inspecionável, carport/posto, 2 variações residenciais; cidade com tráfego e iluminação realista. Gate G4.

## FASE 5 — fazenda e agro (P1)
Usina em solo, estrada rural, curral FV com gado e instalações próprias; reaproveitar motor de inspeção com contratos, não geometria errada. Gate G5.

## FASE 6 — refinamento comercial/performance (P1)
Reduzir copy/cards, preservar configurador e briefing, foco CTA, LOD/assets/mobile/reduced motion, documentação técnica e deploy controlado. Gate G6.

## Regra de entrega de Claude
Executar pelo menos um corte vertical que prove filme inteiro em versão proxy antes de polir cada zona final. Mas cada função deve ser real; não afirmar pronto sem 3D explorável. Ao final de cada etapa registrar SHA, branch, arquivos, evidência visual, testes, pendências e critério de aceite.
