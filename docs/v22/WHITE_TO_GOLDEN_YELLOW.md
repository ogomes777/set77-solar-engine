# SET77 SOLAR ENGINE | V2.2 WHITE → GOLDEN YELLOW

## Pedido
O usuário considerou a V2.1 dourado-bege demais e solicitou aproximação ao amarelo-luz: SOLAR ENERGY começa branco e migra para amarelo dourado, mantendo estilo cinematográfico limpo.

## Intervenção
1. Espectro 3D original substituído por branco óptico #FFFFFF, porcelana #FFFDF5, amarelo claro #FFF39A, amarelo solar #FFE25B, ouro solar #F5C342.
2. Uma única geometria para SOLAR ENERGY; o MeshBasicMaterial existente recebe um uniforme GLSL uSolarBlend por onBeforeCompile. O resultado mistura branco real com o degradê já desenhado em CanvasTexture. Nasce branco ao emergir do telhado (T≈.74–.77), passa por aquecimento em T≈.84 e fica dourado-amarelo em T≈.895, durante a carga que antecede o pulso.
3. Sem adicionar outro mesh de letra, animação autônoma, sprite ou glow novo. Respeita o depth buffer e a saída sólida atrás do galpão. Pulso sutil V2.0 é preservado.
4. Interface: grafite quente mantido, acentos --lime e --solar-gold agora amarelo solar #FFD447; gradientes editoriais e favicon também aquecidos. Base neutra e cores realistas das plantas/placas intocadas.
5. Cena, câmeras, scroll original, configurador, cálculos de energia, campo/curral e cidade sem mudanças.

## Validação
- npm run build (testes node + tsc + vite).
- Checar T=.74 branco, T=.84 mistura, T=.90 ouro-amarelo, T=.93 clímax discreto, T=.975 sem letras.
- Verificar modo de movimento reduzido, mobile e oclusão.
- Não alegar inspeção estética nem FPS real sem navegador GPU físico.
