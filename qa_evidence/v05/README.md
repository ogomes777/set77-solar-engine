# Evidência QA V0.5 — 28/11/2026 (ciclo 1: P0-A/B/C)

Gerada por `app/qa/qa-film.cjs` contra o **build de produção** (`npm run build && npm run preview`) em Chromium headless (Playwright), WebGL via **SwiftShader (software)**. Antes = `qa_evidence/v04/` (mesma ferramenta, HEAD `c6ebe9c`).

- `ANTES_DEPOIS_desktop.jpg`, `ANTES_DEPOIS_mobile.jpg`: comparativos nos mesmos pontos da jornada.
- `report.json`: métricas e checks (desktop 1440×900, mobile 390×844, 360×800, reduced-motion, sem WebGL).
- `*_briefing.json`: briefing exportado de verdade pelo fluxo (dados de teste fictícios).
- Capturas por ato: `*_00_lugar_poster` (LCP, sem WebGL) → `*_01_lugar_live` → `02_superficie` → `03_celula` → `04/05_caminho` → `06_explorar` → `07–10_inspect` → `11_aplicacoes` → `12/13_portfolio` → `14_configurar` → `15_decidir`; `m360_*`, `reduced_*`, `nowebgl_*`. `mobile_07b_inspect_topbar_corrigido.jpg`: correção pós-QA da barra superior do modo explorar no mobile.

**Limites:** FPS (≈1) reflete renderização por software, não GPU real. LCP/CLS são de laboratório local, sem throttling. Não testado: leitor de tela, Safari/iOS, Firefox, dispositivos físicos.
