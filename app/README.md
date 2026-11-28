# SET77 SOLAR ENGINE™ — `app/` (V0.5 · filme interativo)

Experiência demonstrativa autoral SET77 Labs. **Conceito**: dados ilustrativos, sem cliente, sem CRM, sem envio de dados.
A base anterior (`../prototype/`, V0.3) permanece intacta como referência de regressão — sua lógica foi portada para cá.

## Rodar
```bash
cd app
npm install
npm test            # 27 testes (motor didático, catálogo, layout da cena, estado, shot table)
npm run dev         # http://127.0.0.1:5173
npm run build       # typecheck + build estático em dist/
npm run preview     # serve dist/ em http://127.0.0.1:4174
```

## Arquitetura (V0.5 — um mundo, uma câmera, um progresso)
| Pasta | Responsabilidade |
|---|---|
| `src/core/` | **Lógica pura testada**: motor didático (`solar-engine.ts`), catálogo/cases, layout paramétrico da cobertura, estado da jornada (`store.ts`), horários. Sem DOM, sem three. |
| `src/experience/` | **Direção do filme**: `shots.ts` (8 atos, keyframes `{T, eye, target, lens}` com enquadramento próprio em retrato, luz cenográfica, fluxo didático, véu — puro e testado); `film-director.ts` (scroll nativo → T contínuo em unidades de ato → `ts` amortecido; modos filme/explorar; sem re-render de DOM por quadro). |
| `src/scene/` | **Chunk WebGL lazy** (three 0.187): `stage.ts` (renderer AgX, sol/sombras, céu art-directed, modos filme/explorar, retorno exato de câmera, render sob demanda), `camera-rig.ts` (Catmull-Rom centrípeta), `world.ts` (cena procedural: horizonte contínuo, fachada grafite, vegetação com oclusão, módulo macro de alta definição), `flow.ts`, `daylight.ts`, `textures.ts` (texturas e normal maps gerados em runtime), `hotspots.ts`. |
| `src/ui/` | `film.ts` (aplica o diretor à câmera/luz/fluxo/legendas/véu; posters por ato sem WebGL; modo explorar com hotspots, inspetor, luz, fluxo, potência, modo leve, teclado), `sections.ts` (navegação por capítulos, aplicações em índice editorial, portfólio, configurador ligado ao mundo, briefing local), `iso25d.ts` (ilustração 2.5D portada da V0.3). |
| `public/renders/` | Renders **próprios** por ato (`act-N-1600/portrait.webp`) gerados da própria shot table — LCP e modo sem WebGL — e `case-industrial.webp`. |
| `qa/` | `qa-film.cjs` (QA funcional/visual do filme), `render-acts.cjs` (posters por ato), `render-shot.cjs` + `render-case.sh`, `audit-v03-baseline.cjs`, `cls-sources.cjs`. `render.html` (raiz) é harness de render só para dev (`?T=` amostra o filme) — não entra no build. |

### Decisões
- **Vite + TypeScript + Three.js** mantidos. Sem React/R3F/GSAP/Lenis: um único dono por propriedade (diretor → câmera; CSS → legendas por `--vis`); scroll nativo (estável em touch, sem sequestro).
- **Three nunca no caminho crítico**: o LCP é o poster do primeiro quadro do filme; o chunk 3D entra após `load` + ocioso e faz crossfade sobre o mesmo plano.
- **Renderização sob demanda**; pausa com aba oculta; tier `low` automático; near plane dinâmico (macro a centímetros).
- **Fallbacks**: sem WebGL/perda de contexto → posters da mesma cena por ato + 2.5D no modo explorar; `prefers-reduced-motion` → cada ato assume seu plano representativo, sem travelling.
- **Fontes auto-hospedadas** (Manrope, Instrument Serif — OFL), zero requisições a terceiros.

### Parâmetros de QA
`?nowebgl=1` força o fallback · `?lite=1` abre em modo leve · `?q=high|low` força o tier de qualidade. QA: `node qa/qa-film.cjs <saida> http://127.0.0.1:4174/` após `npm run build && npm run preview`.
