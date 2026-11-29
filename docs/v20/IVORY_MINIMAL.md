# SET77 SOLAR ENGINE | V2.0 — IVORY MINIMAL

## Pedido e direção
O usuário avaliou a V1.9 como excessiva e pediu: sem o efeito verde dentro da copy "SOLAR ENERGY" e menos explosão, com acabamento mais clean.

## Alterações
- Remove fisicamente a camada de renderização de raízes/verde do `hero-backtype.ts`, sem reaproveitar shader/folhagem na tipografia. O texto continua marfim `#E6E4D8`, sem gradiente verde.
- `heroFrameAt` mantém `organic: 0` por compatibilidade com outras partes da timeline, inclusive modo reduzido.
- O material de impulso solar preserva tons quentes e máscara do letreiro, mas usa `uIntensity: 0.38` e alfa final máximo `0.38`, além de ondas de choque, raios e resíduo mais suaves.
- Reflexo da própria letra recebe dourado e branco-quente com influência reduzida, mantendo material opaco.
- A saída continua por oclusão real do galpão, sem outline/vazado.
- Não alterou câmera, tempo de scroll, layout, cidade, campo, curral, módulos ou simulação elétrica.

## Testes e pendências
- Unitários de narrativa/cores/opacidade/scroll; `npm test`, `tsc --noEmit`, `vite build`.
- Captura visual WebGL e FPS físico requerem ferramenta de browser habilitada; NÃO declarar inspeção visual aprovada só pelo build.
