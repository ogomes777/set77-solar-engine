# 00 | ESTADO VERIFICADO, FONTE DA VERDADE E ORDEM

## Verificado em 28/11/2026
- O screenshot do usuário identifica `ogomes777/set77-solar-engine`, branch `claude/gracious-brahmagupta-lylah0`, e mostra alterações +2249, relatando captura de hero/explorer/fluxo/configurador. O número exato de alterações e o HEAD mudam: confirme em `git status -sb`.
- O repositório acessado por conector GitHub contém **`app/README.md` V0.4**, `app/src/core/`, `app/src/ui/`, `app/src/scene/`, `app/tests/` e Vite/TypeScript/Three. Uma demo já foi implementada; NÃO tratar V0.3 HTML como produto corrente.
- O README V0.4 declara 19 testes e modos sem WebGL/lite. Não reexaminei a UI em navegador com GPU real e não validei o conjunto completo de testes; cabe ao Claude provar.
- Três prints anexados: hero industrial ilustrativo, vista de exploração de cobertura, vista noturna/fluxo/cutaway e configurador. O diagnóstico é visual, não execução de código.
- Fontes de outras experiências foram inspecionadas no GitHub; os endereços de produção não puderam ser renderizados nesta sessão. Não alegar equivalência de pixels nem 100% igual.

## Ordem
1. Backup recuperável + estado git e QA baseline.
2. Script de câmera + direção de luz + composições. Reprovar qualquer melhora que esconda a cena atrás de UI.
3. Implementar o novo HERO com passagem contínua para o explorador; medir o antes/depois.
4. Validar teclado, toque, sem WebGL, reduced motion e no mínimo duas resoluções.
5. Só então aprofundar a engenharia e o configurador.

## Regras de integração
- Preserve `app/src/core/solar-engine.ts`, catálogo e tests; refatorações exigem testes de regressão.
- Não modifique `prototype/` salvo para ler baseline.
- NÃO altere branches/deploys de AURA, SIMFLY, NutriStock ou Imobiliário.
- Pasta `PRIVATE_REFERENCES` exclusivamente local, ignorada pelo Git.
- `CLAUDE_V04_ADDENDUM.md` complementa o CLAUDE.md existente, não o substitui.
- Não operar em produção e não abrir PR sem autorização explícita.
