# SET77 SOLAR ENGINE V2.3 | CLÍMAX AMARELO + REVELAÇÕES OPOSTAS

## Direção solicitada (prints de 29/11/2026)
1. SOLAR ENERGY fica mais amarelo e solar no trecho ANTES da explosão; manter a explosão pequena e limpa da V2.2.
2. Copy "A energia tem" entra horizontalmente da esquerda para a direita.
3. Copy "uma arquitetura." entra horizontalmente da direita para a esquerda.
4. "Do telhado ao território." mantém a revelação simples existente (opacidade + leve deslocamento vertical).
5. Sem remover cenas, sem reiniciar o storytelling, sem alterar câmera ou material físico do galpão.

## Implementação
- hero-editorial.ts: novo parâmetro puro e reversível heat entre T=.815 e .908, desaparecendo entre .94 e .965. O flash/burst original NÃO foi intensificado. first/second/note mantêm seus tempos atuais.
- hero-backtype.ts: material existente recebe, em onBeforeCompile, uniforms uSolarHeat, uSolarLemon (#FFEC48) e uSolarGold (#FFD21F). No trecho de carregamento aplica um reforço cromático gradiente que alcança 60% apenas no clímax. Mantém primeira entrada branca, mapa CanvasTexture, material principal opaco e oclusão real do galpão. Não há terceira geometria, objeto de glow, render extra, nem timer.
- styles/main.css: máscara direcional e pequenos deslocamentos opostos de até 190px desktop / >=56px mobile em ambas as linhas. Custom properties existentes do scroll governam tanto clip quanto posição, sem animação autônoma. Strap permanece vertical. Reduced-motion neutraliza as translações/máscaras.
- stage.ts: interface de frame inclui heat.

## Conferência
- T=.15: primeira linha entra da esquerda; segunda ainda oculta.
- T=.25: primeira quase completa, segunda vem da direita.
- T=.45: ambas completas e strap revelado.
- T=.835: SOLAR ENERGY começa a ganhar calor amarelo.
- T=.89: ainda ANTES do burst, letras já mais amarelas.
- T=.91: saturação máxima, pulso começa; o estouro não fica maior.
- T=.97: título desaparece por oclusão, sem fase vazada.

## Restrições
Não modificar capítulos subsequentes (superfície, célula, rede, cidade, campo, configurador), texto visível, geometrias, marca ou cálculos. Não declarar inspeção visual WebGL nem FPS físico sem acesso a navegador GPU.
