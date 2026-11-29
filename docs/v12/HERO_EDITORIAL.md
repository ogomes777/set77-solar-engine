# SET77 Solar Engine — Hero Editorial V1.2

## Decisão e fontes
Pedido de 29/11/2026: hero cinematográfico na linguagem dos trabalhos AURA Residence e 777 Labs Imobiliário, com marca demonstrativa e CTA removidos; narrativa em português; primeiro frame arquitetônico sem headline; revelação por scroll/touch; headline passa para contorno vazado; tipografia "SOLAR ENERGY" posicionada atrás do galpão.
Referência técnica examinada no repositório Aura, branch empreendimento-aura-residence: dist/aura-masked-hero-v25.js e dist/aura-hero-reference-v28.js. O padrão de *camada de arquitetura real + texto progressivo* foi adaptado com autoria SET77, sem copiar assets/fontes.

## Implementação
- index.html: um h1 semântico em português ("A energia tem uma arquitetura."), apoio conciso ("Do telhado ao território."); sem kicker ou botão no hero.
- experience/hero-editorial.ts: fases puras da narrativa via progresso T do FilmDirector, reversíveis no scroll.
- ui/film.ts + styles/main.css: revelação das linhas em etapas, color fill → outline, saída da headline e continuidade para o ato 01.
- scene/hero-backtype.ts + stage.ts: textura original desenhada em canvas e aplicada a um plano no mundo Three.js fisicamente atrás do galpão. O teste de profundidade do próprio WebGL oculta letras onde a arquitetura passa na frente. Não é um PNG estático achatado; reproduz o efeito de recorte transparente de forma responsiva e explorável.
- Sem WebGL, o poster do mesmo galpão permanece e exibe uma inscrição editorial sem impedir leitura.
- reduced-motion apresenta a headline estática e legível; headline é H1 real, o letreiro 3D é decorativo.
- Português é o idioma inicial; estrutura de conteúdo pode receber dicionários de i18n no futuro sem alterar timeline.

## Garantias
- Não modificar a geometria nem o comportamento 3D existente do galpão.
- Não adicionar novos CTAs, cards, divisores ou painéis ao hero.
- Fazer testes automáticos de timeline, build Vite, QA desktop/mobile, console sem exceções, reversão de scroll e ausência de regressão dos atos seguintes.
- Não prometer FPS fixo sem medir em GPU física.
