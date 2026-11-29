# SET77 SOLAR ENGINE V1.4 — correção do Hero (29/11/2026)

Base: `873d0d0` (V1.3, tag local `baseline-v1.3`). Branch: `claude/solar-v14-hero`. Produção NÃO alterada até validação visual.

## O que causava o defeito reprovado (lido no código V1.3 e reproduzido em screenshot)
- `hero-backtype.ts`: `depthTest:false` + `renderOrder 1000/1001` (o letreiro era desenhado por cima de tudo, inclusive da mata),
  `clippingPlanes` com plano horizontal `y = 10,75` (corte reto sem relação com a silhueta vista pela câmera),
  `rotation.z = −0,07` (inclinação arbitrária), plano 76 × 20,5 m (mais largo que o galpão de 54 m → atravessava a mata e saía do quadro),
  fonte `800` desenhada sem aguardar a fonte e gradiente `#fef5d8 → #ebf8d1 → #c6e99b` (verde-amarelado).
- Headline PT grande demais no terço inferior: invadia o galpão (texto sobre arquitetura).
- Véu de leitura da headline visível no T = 0 depois de mover a headline (detectado na 1ª rodada V1.4 e corrigido).

## O que foi substituído
- **Geometria** (`experience/hero-lettering-plan.ts`, puro e testado): plano vertical em `z = −23`, logo atrás da parede norte
  (`z = −21`), paralelo ao eixo longo do galpão — a linha de base é paralela à cumeeira e herda a MESMA perspectiva do telhado,
  sem rotação. O `world.ts` não planta árvores entre o galpão e `z = −25`: nenhuma árvore fica entre o galpão e as letras; as de trás
  (quebra-vento) ficam atrás das letras opacas. Largura 53 m dentro do corpo do galpão (x −27…27).
- **Oclusão real**: material opaco (`alphaTest` + `alphaToCoverage`), `depthTest/depthWrite` normais; o próprio volume do galpão
  oculta a parte de baixo. Removidos `depthTest:false`, `renderOrder`, `clippingPlanes` e `renderer.localClippingEnabled`.
- **Movimento** (`hero-editorial.ts`, dirigido só pelo scroll/touch): nasce totalmente oculto atrás do telhado (T 0,74),
  sobe até o pico (0,835), vira **contorno vazado** (0,855–0,90, pedido do usuário), cresce 3% e afunda atrás do volume até
  ficar oculto (0,968); some antes do ato 01.
- **Tipografia e cor (pedidos do usuário em 29/11 durante a execução)**: Manrope Variable **800** real (desenhada só após
  `document.fonts.load`), tracking −0,022 em, **duas linhas empilhadas** (SOLAR / ENERGY, bloco 50 × 20,4 m) para ficar “bem maior”
  sem passar da largura do galpão; **verde escuro** sólido (`#4E8F3A`, sem gradiente; pedido “verde mais escuro”). Dourado metálico foi testado e
  reprovado pelo usuário; alternativas renderizadas: céu `#9FD3F0` e sol `#FFC870` (`stage.setLetteringColor`). Observação honesta: o pacote V1.4 recomendava
  peso 500–650 e marfim; o usuário pediu explicitamente fonte “mais grossa ainda” e “sem ser branco, muito prêmio”.
- **Headline PT** movida para o espaço negativo do céu (nunca sobre o galpão), escala 5,5vw, véu só junto do texto.

## Testes geométricos (`tests/hero-editorial.test.ts`)
Projeção pelas câmeras reais do filme (rig + respiração), desktop 16:10 e 390×844:
oculto na entrada (0,745) e na saída (0,97) pelo volume do galpão; no pico a base fica atrás do telhado e o topo legível;
letreiro dentro da silhueta do galpão e da área segura; exclusão temporal headline × letreiro (2001 amostras); monotonia e reversibilidade.
Ferramenta de medição: `app/qa/hero-geometry.ts`.
