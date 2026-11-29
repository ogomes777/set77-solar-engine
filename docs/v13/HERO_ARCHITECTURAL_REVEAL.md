# SET77 SOLAR ENGINE V1.3 — HERO ARQUITETÔNICO

## Problemas verificados nos screenshots de 29/11/2026
1. "SOLAR ENERGY" aparecia já no primeiro frame devido a backdrop inicial 0.88 e fallback HTML visível.
2. O letreiro ficava atrás das árvores porque sua posição se baseava na câmera, a 74 m do galpão.
3. Headline PT e letreiro 3D coexistiam no mesmo frame.
4. A tipografia de fundo não compartilhava a diagonal física do galpão, era um billboard horizontal.
5. Enquadramento solar tinha contraste frio e pouco protagonismo do sol.

## V1.3 implementada
- Abertura no T=0 tem zero headline, zero apoio e zero letreiro, inclusive antes de JS carregar.
- 0.08–0.45: revelação escalonada da headline e apoio em português, em resposta ao scroll/touch.
- 0.50–0.73: headline passa para contorno e sai sem sobrepor letreiro arquitetônico.
- 0.735–0.855: SOLAR ENERGY começa a aparecer, com fonte pesada e gradiente de creme solar para verde claro.
- 0.765–0.955: tipografia cresce; 0.845–0.99: desce no interior do volume do galpão até o telhado ocultar parte das letras. 0.895–0.98: passa gradualmente para outline.
- O plano é ancorado no mundo, próximo à cobertura, em (5,14.6,0.2), e inclinado de acordo com o eixo do galpão. A camada é composta acima da vegetação e limitada por um plano de recorte na altura da cobertura: as letras descem e desaparecem na linha do telhado, evitando árvores sobrepostas. É uma máscara visual editorial, não um depth buffer isolado da arquitetura.
- Pequena acentuação dourada na luz do sol e exposição durante o hero. Sem mudanças nas fórmulas, placas, cidade, usina ou campo.
- Removido o fallback "SOLAR ENERGY" em HTML, que não respeitava profundidade e causava texto sobreposto no modo poster.
- Reduced-motion respeita primeiro frame limpo e revela a headline sem movimento quando o usuário avança.

## QA antes de produção
- npm test, TypeScript e Vite build.
- Desktop: T=0 (sem texto); T=.45 (headline); T=.59 (outline); T=.8 (somente backtype); T=.95 (crescimento, descida e outline); T=1 (sem letreiro).
- Compare navegador em 1440x900 e 390x844, sem overflow e sem exceções JS.
- Conferir ângulo e oclusão do galpão fisicamente; não inferir resultado de build como garantia de composição final.
- A publicação precisa registrar commit e URL de produção exatos.
