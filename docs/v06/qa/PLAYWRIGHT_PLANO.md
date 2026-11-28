# QA visual programado
1. Suba `cd app && npm ci && npm run dev`.
2. Use o helper `qa/capture-scroll.mjs http://127.0.0.1:5173 desktop`. Ele cria um diretório de frames, captura checkpoints de scroll e console errors se Playwright disponível (`npm install -D playwright` e browser chromium).
3. Use `mobile` para 390×844. Realize três capturas nos beats BUG-01..04 com 100 ms ou menos entre frames; helper genérico captura apenas 24 steps, então refine em script da app para ranges 1.5..4.3.
4. Abra os PDFs/MP4 de usuário apenas para referência privada; compare com o resultado sem copiar mídia. Não afirmar frame-perfect de Giallo sem gravação.
5. Teste `?lite=1`, `?nowebgl=1`, `prefers-reduced-motion`, teclado e hover/touch.

## Checar nas gravações
`film.t` contínuo, `camera.position` sem saltos (fora de mask cuts); luz pulsa nos cabos e em todos os segmentos até cidade; módulos macro não flicker; art direction igual desktop/mobile; sem quedas de framerate anormais ou crescimento de GPU memory.
