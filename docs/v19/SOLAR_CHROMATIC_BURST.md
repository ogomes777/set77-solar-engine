# SET77 SOLAR ENGINE — V1.9 | SOLAR CHROMATIC BURST

## Objetivo
O estouro do letreiro "SOLAR ENERGY" precisa parecer luz do sol, não luz genérica. Não alterar geometrias, rolagem, paleta de raízes antes da carga, nem os capítulos da cidade, campo, curral, indústria ou cálculos.

## Mudanças propostas para produção
- Um único mapa cromático em \`experience/solar-burst-colors.ts\`:
  - hotspot #FFF8E8
  - núcleo #FFF1C2
  - dourado #F6DE8A
  - feixes solares #F2C14E
  - anel âmbar #E8A63A
  - residual #FFE7A3
- \`scene/hero-letter-burst.ts\`: cromatismo dependente de distância ao núcleo, mantendo a máscara real das letras e uma coroa de calor direcionada; brilho limitado (alpha máximo .90); depthTest=true, depthWrite=false.
- \`scene/hero-organic-texture.ts\`: raízes continuam verdes no começo do título e aquecem para dourado e marfim APENAS durante carga e pulso.
- \`scene/hero-backtype.ts\`: o letreiro sólido recebe luz refletida dourada e branco-quente no pico; preserva saída por oclusão do telhado (não reintroduzir outline ou vazado).
- O material é ancorado no mesmo plano 3D da palavra. NÃO afeta as placas solares nem faz luz nascer das plantas.

## Timeline preservada da V1.8
- T≈.74: raízes verdes já nas letras
- T≈.856–.909: calor solar cresce
- T≈.908–.929: explosão cresce, junto ao carregamento
- T≈.93: núcleo solar e anel dourado no auge
- T≈.94–.97: onda se dissipa e palavra continua sólida enquanto desce atrás do galpão

## QA requerido
- Build + testes TypeScript.
- No navegador, comparar T=.76, .89, .93, .95 e .975 com a V1.8.
- Explosão visivelmente branca/dourada/âmbar e sem azul/ciano; sem saturar o galpão ou esconder palavra inteira; imagem visual e FPS em GPU física dependem de verificação real.
- Testar mobile / reduzir movimento / scroll inverso e runtime WebGL.
