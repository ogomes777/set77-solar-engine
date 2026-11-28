# Evidência QA V0.4 — 28/11/2026

Gerada por `app/qa/qa-full.cjs` contra o **build de produção** (`npm run build && npm run preview`, http://127.0.0.1:4174) em Chromium headless (Playwright), WebGL via **SwiftShader (software)**.

- `report.json`: métricas e checks (desktop 1440×900, mobile 390×844, reduced-motion, sem WebGL).
- `*_briefing.json`: arquivo de briefing exportado de verdade pelo fluxo.
- `desktop_*.jpg` / `mobile_*.jpg`: hero, explorador, inspeção, noite + fluxo, etapa inversor, potência parcial, modo leve, soluções, portfólio, diálogo, configurador, briefing, menu; `fallback_nowebgl.jpg`.

**Limites:** FPS (1–5) reflete renderização por software, não GPU real. Métricas de LCP/CLS são de laboratório local sem throttling, não dados de campo. Não testado: leitor de tela, Safari/iOS, Firefox, dispositivos físicos.
