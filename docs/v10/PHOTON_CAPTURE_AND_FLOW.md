# SET77 SOLAR V1.0 | Fluxo sem pisca + luz solar sobre os módulos

## Origem do bug (dois screenshots enviados pelo usuário em 28/11/2026)
A fachada do galpão apresenta cabeamento DC acendendo/apagando abruptamente entre quadros próximos. O código anterior usava FLOW_CUES com limites T 3.28/3.62/3.90/4.25 e trocava em setFlowStep imediatamente. Esse método zerava o destaque anterior e colocava brilho emissivo na peça seguinte no mesmo frame. A geometria não desapareceu; a intensificação mudou sem transição.

### Solução
- experience/flow-narrative.ts define um foco sobreposto por funções smoothstep centradas em cada limite, mantendo opacidade basal nos cabos.
- scene/flow.ts implementa setNarrativeProgress(T), sem trocar visibilidade de cada objeto.
- ui/film.ts usa este progresso contínuo. A seleção setFlowStep ainda existe no modo explorar.
- stage.ts desliga o highlight de inspeção no retorno ao filme para que ele não contamine a sequência.

## Luz incidindo nos módulos FV
- experience/sun-capture-state.ts contém intensidade visual de dia (elevação do sol, incidência e iluminação) e atenuação pela distância da câmera.
- scene/sun-capture.ts amostra as geometrias fotovoltaicas reais e as instâncias existentes no mundo: telhado industrial, casa, estádio, carport, posto, usina em solo e curral.
- Fótons são fios breves de luz que descem ao módulo pela direção solar; pequenos pontos difusos reagem sobre a superfície; a corrente gerada aparece no fluxo CC que já existia, até os inversores.
- Uso de dois buffers compartilhados de geometrias dinâmicas e materiais: uma draw call para raios e uma para reflexos.
- Somente visível com sol, incidência positiva e câmera próxima. Sem botões, sem textos adicionais e sem luz estourada.
- Em reduced-motion a camada móvel não aparece. Sem WebGL, o site mantém os posters e 2.5D.
- O efeito é didático e artístico. Não representa potência elétrica real, radiação medida nem partículas de eletricidade saindo dos módulos.

## Gates de QA
- npm test, TypeScript e Vite build.
- T 3.61 → 3.63: a luz CC e inversor passa progressivamente; fluxo não deve piscar.
- Centro de captação reage em qualquer categoria PV explorável quando perto e com sol; fora do alcance se dissolve.
- Sol noturno: zero raios/células emissivas; modo de economia sem loop de partículas.
- Conferir desktop e celular, luz de fim de tarde e contraste, flow e desempenho com GPU real. Não publicar antes de build READY.
