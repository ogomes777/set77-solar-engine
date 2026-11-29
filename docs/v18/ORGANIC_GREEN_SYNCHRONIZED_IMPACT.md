# SET77 SOLAR ENGINE — V1.8 | ORGANIC GREEN + SYNCHRONIZED IMPACT

## Motivo
Na V1.7, as raízes verdes entravam atrasadas, a explosão não casava com o clímax e o vazado ficava visualmente sujo. Pedido do usuário: executar no projeto atual, sem mudar câmera, galpão ou capítulos seguintes.

## Direção
- No começo do momento SOLAR ENERGY (T=.74), as raízes já aparecem assim que as letras emergem. O primeiro frame do site continua limpo, como previsto na introdução cinematográfica original.
- T=.805: verde orgânico ocupa todas as letras. O desenho é mascarado pelos próprios glifos, não surge no céu.
- T=.856–.909: raízes acumulam calor.
- T=.908–.929: explosão nasce do texto e cresce com o carregamento. Clímax cerca de T=.93, com título intacto.
- T=.934–.970: palavra sólida afunda atrás do telhado. Não existe mais fase vazada, fade quebrado ou contorno irregular.
- O pulso visual agora utiliza a máscara das letras para conectar brilho e geometria, respeitando o depth buffer da cena real.
- Reduced motion sem explosão e scroll/touch inteiramente reversível.

## Escopo técnico
- Nenhuma alteração nos modelos do galpão ou cenário, navegação, cidade, campo, curral, cálculos, vídeos ou dependências.
- Material principal permanece opaco e depth-tested. A onda aditiva usa apenas um plano do letreiro e desenha um brilho branco quente breve.
- Textura interna mineral e verde sálvia/floresta preservados.

## QA
Conferir abertura T=0, verde T=.755, raízes T=.815, carregamento T=.89, clímax T=.93, recolhimento T=.96 e saída T=.975. Testar desktop, mobile, modo reduced-motion, scroll reversível, shader, console e build. Não afirmar qualidade visual ou FPS físico sem evidência.
