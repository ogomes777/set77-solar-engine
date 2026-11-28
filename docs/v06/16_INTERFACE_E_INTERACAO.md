# CONTRATO INTERATIVO — ZERO CLIQUE DESNECESSÁRIO

## Modos
`FILM` (default): scroll avança/volta, fluxo aparece sozinho onde for narrativamente relevante, explodir/remontar é automático.
`INSPECT` (opt-in): pausa a progressão, livre orbit/zoom, select hotspots e explora component/scene, controle dia/noite e corrente manual.
`RETURN`: volta fisicamente à pose exata do filme, retoma T salvo.
`LITE`: posters originais por beat + informação e possibilidade de configurar, sem WebGL.
`REDUCED`: estático/step-by-step sem animação contínua mas com todas as informações.

## Princípios
- Um CTA de inspeção aparece apenas quando a cena está pronta. Inspeção profunda opcional, não trava a narrativa.
- Pressionar scroll de forma normal não pode ‘quebrar’ uma interação obrigatória nem sequestrar o gesto do usuário.
- Se o usuário ignora a inspeção, todo o filme continua e mostra o fluxo automaticamente.
- Cidade acende progressivamente pelo scroll; ponteiro/touch pode antecipar/responder localmente mas não é requisito.
- Mobile não depende de hover; o toque primeiro informa contexto, o segundo só se necessário entra em inspeção.
- Teclado Tab/Enter/Escape/Setas tem estados claros; focar botões não movimenta a câmera inesperadamente.

## UI sobre mundo
Linha de copy máxima 35–45ch em blocos, overlays apenas em zonas com respiro, contraste dinamicamente assistido por scrim local (não sobrepor véu escuro na página toda). Ao mudar de ambiente, legenda fade pela máscara enquanto câmera mantém fluxo; sem linhas ou blocos sinalizando ‘fim da seção’.
