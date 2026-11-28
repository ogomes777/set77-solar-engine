# SET77 SOLAR ENGINE™ — `app/` (V0.4)

Experiência demonstrativa autoral SET77 Labs. **Conceito**: dados ilustrativos, sem cliente, sem CRM, sem envio de dados.
A base anterior (`../prototype/`, V0.3) permanece intacta como referência de regressão — sua lógica foi portada para cá.

## Rodar
```bash
cd app
npm install
npm test            # 19 testes (motor didático, catálogo, layout da cena, estado)
npm run dev         # http://127.0.0.1:5173
npm run build       # typecheck + build estático em dist/
npm run preview     # serve dist/ em http://127.0.0.1:4174
```

## Arquitetura
| Pasta | Responsabilidade |
|---|---|
| `src/core/` | **Lógica pura testada**: motor didático (`solar-engine.ts`, porta 1:1 da V0.3), catálogo e cases (`catalog.ts`), layout paramétrico da cena (`industrial-layout.ts`), estado da jornada (`store.ts`), horários (`time.ts`). Sem DOM, sem three. |
| `src/tenant/` | Identidade white-label (`set77.ts`). Novas marcas só após contrato. |
| `src/ui/` | Seções e controladores DOM: `explorer.ts` (3D sob demanda + hotspots + fallback), `sections.ts` (nav, hero, soluções, portfólio, configurador, briefing), `iso25d.ts` (ilustração 2.5D portada da V0.3). |
| `src/scene/` | **Chunk WebGL lazy** (three 0.187): `stage.ts` (renderer, câmera, órbita, luz, loop sob demanda), `world.ts` (cena procedural), `flow.ts` (fluxo CC/CA), `daylight.ts` (keyframes de luz), `textures.ts` (texturas geradas em runtime), `hotspots.ts` (conteúdo). |
| `public/renders/` | Renders **próprios** da cena (hero/poster/case), regeráveis com `qa/render-posters.sh`. |
| `qa/` | Scripts Playwright de QA e de render. `render.html` (raiz) é harness de render só para dev — não entra no build. |

### Decisões
- **Vite + TypeScript + Three.js**, sem React/R3F/GSAP nesta etapa: a página é majoritariamente conteúdo e a cena é imperativa; vanilla mantém o JS crítico em ~16 KB gzip. Reavaliar React/R3F quando houver múltiplas cenas com estado compartilhado complexo.
- **Three nunca no caminho crítico**: importado dinamicamente quando o explorador se aproxima (após `load` + ocioso) ou ao clicar no CTA. LCP = imagem própria do hero.
- **Renderização sob demanda**: o loop WebGL só roda durante movimento/transição/fluxo, pausa fora da viewport e com aba oculta.
- **Fallbacks**: sem WebGL / perda de contexto / “Modo leve” → ilustração 2.5D + todos os componentes acessíveis por botões. `prefers-reduced-motion` desliga intro, ciclo do hero e partículas.
- **Fontes auto-hospedadas** (Manrope, Instrument Serif — OFL), zero requisições a terceiros.

### Parâmetros de QA
`?nowebgl=1` força o fallback · `?lite=1` abre em modo leve · `?q=high|low` força o tier de qualidade.
