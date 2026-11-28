# 10 | GATES DE ACEITE: NÃO É 'PRONTO' POR TIRAR PRINT BONITO

| Gate | Critério de aprovação |
|---|---|
| Q1 Première | Tela inicial legível e forte como still de cinema com WebGL OFF, sem conteúdo essencial escondido |
| Q2 Composição | Sem hero central genérico, sem poluição de ícones/cards, espaço negativo intencional |
| Q3 Materialidade | Painéis, telhado, cenário, luz e sombras têm referências, escala e materiais plausíveis |
| Q4 Filme | Hero → explorer → técnico tem continuidade temporal/espacial, scroll reversível e sem saltos |
| Q5 Funcionalidade | Hotspots, reset, CTA, configurador, export local e menu funcionam; no fake interactions |
| Q6 Mobile | 390×844 e 360×800 com composição própria, sem texto cortado ou sobreposição de UI |
| Q7 A11y | H1, alt/poster, teclado, foco, botão de fechar, label, contraste e reduced-motion |
| Q8 Performance | Bundle/build e métricas reais; GPU guard, modo leve, pause hidden, sem supor 60fps |
| Q9 Engenharia | Unidades e premissas corretas; dados ilustrativos explícitos, sem oferta falsa |
| Q10 Evidência | screenshots nomeados, testes logs, arquivos/diff, limitações e logbook atualizados |

### Roteiro QA recomendado no repositório existente
```bash
git status -sb
git rev-parse HEAD
cd app
npm ci || npm install
npm test
npm run build
npm run dev -- --host 0.0.0.0
```
Se houver scripts Playwright `app/qa/qa-full.cjs`, execute-os após ler o próprio código e confirme parâmetros. Rodar captura desktop+mobile do hero, 25% da jornada, 55% e configurador. Repita sem WebGL (`?nowebgl=1`) e motion reduzido. Verificar links, console e CSS overflow.

### Scorecard interno (não benchmark de mercado)
Composição (20), materialidade/cenário (20), narrativa/continuidade (20), interação (15), UX/copy (10), mobile/performance (10), acessibilidade/integridade (5). Um resultado >=85/100 ainda exige todos gates críticos Q5/Q6/Q7/Q9, não prova ser 'o melhor do mundo'.
