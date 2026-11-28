# Evidência V0.6 “Rede Viva” — produzida nesta sessão (28/11/2026)

Ambiente: build de produção (`vite preview`), Chromium + SwiftShader (renderização por **software**, ~1 qps — FPS não representa GPU real).
Comandos: `node qa/qa-film.cjs <out> http://127.0.0.1:4174/` (relatório `report.json`), captura antes/depois por scroll real na página (V0.5 `32bd030` vs V0.6).

- `ANTES_DEPOIS_desktop_1440x900.mp4/.jpg`, `ANTES_DEPOIS_mobile_390x844.mp4/.jpg` — mesma rota de scroll (ida T 2,0→4,8 e volta), lado a lado.
- `desktop_*`, `mobile_*` — atos, zonas exploráveis (`*_zone_*`), estação de decisão, inspeção noturna.
- `m360_*` (360×800), `reduced_*` (movimento reduzido), `nowebgl_*` (sem WebGL: posters + 2.5D).
- `zona_casa_inversor_corrigida.jpg`, `legenda_modulo_corrigida.png` — correções feitas após rodadas anteriores do QA.

Retorno do modo explorar (teste dedicado, espera o fim da transição): indústria 0,04 m · casa 0,15 · estádio 0,41 · carport 0,07 · posto 0,41 · usina 0,21 · curral 0,54 m.
Os valores `zones.*.returnDelta` grandes no `report.json` foram medidos antes do fim da transição (corrida do helper de scroll, corrigida depois no `qa-film.cjs`).
