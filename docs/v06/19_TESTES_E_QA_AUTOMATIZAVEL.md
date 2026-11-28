# PLANO DE TESTES — CÓDIGO + VISUAL + TEMPO

## CLI de referência
`cd app && npm ci && npm test && npm run build`; adaptar somente se `package.json` atual divergir. Validar qualidade no navegador com `app/qa/qa-full.cjs` e os scripts existentes, sem assumir sucesso não observado.

## Screenshots/frames
Desktop 1440×900 e 1920×1080; mobile 390×844 e 360×780; opcional tablet. Capturar a cada 5% do progresso global e em cada intervalo de explodir. Reproduzir no mínimo duas vezes ida/volta, verificar screenshot diff com máscara para ‘vida de cena’ (carros/árvores que se movem). Vídeo com FPS estimado, fonte e GPU reportados.

## Testes unitários sugeridos
- `explodeAt(p)` determinístico: p0 e p1 identidades de matriz corretas; `explodeAt(p)` reversível e independente da direção do scroll.
- `energyGraph.validate()`: grafo conectado nos trechos visuais, nenhuma transição DC→CA fora do inversor, endpoints consistentes e checkpoints.
- `cityActivation(p)` monotônico para avanço e reversível para retorno; brilho nunca > 1; não acende sem progressão em mode reduced.
- `filmDirector`: T↔scroll inclusive jump, inspector retoma T, resize retrato, velocidade de câmera limitada.
- `worldZones`: enter/exit/dispose idempotentes, sem recursos acumulados.

## E2E essenciais
(1) scroll do hero ao módulo; (2) módulo abre e fecha; (3) câmera acompanha conduto até cidade; (4) energia chega visualmente a nós de 3 bairros; (5) entrar casa e voltar; (6) entrar estádio e voltar; (7) ir até agro/curral e entrar; (8) voltar ao início sem artefato; (9) reduced motion; (10) no WebGL; (11) formulário preservado; (12) sem erro console.

## Telemetria
Média e p95 de frame time, memory, draw calls, triângulos, texturas, tempo de primeiro frame WebGL, long tasks, CLS, LCP, INP quando medíveis. Documentar ambiente e se rendering é software; não extrapolar para GPU mobile real.
