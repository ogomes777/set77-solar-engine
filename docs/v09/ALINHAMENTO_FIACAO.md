# SET77 Solar V0.9 — Alinhamento real com a fiação e chegada à cidade

## Diagnóstico fundamentado
Os screenshots do usuário mostram o campo cenográfico à esquerda/fora da linha física, e terminando antes do primeiro poste urbano. O problema vinha de energy-field.ts usar pos(u,lane) com coordenadas fixas -108..-352, y~12.6, z~44, enquanto a linha física nasce em (-56,10.45,28), segue aproximadamente sobre z=37 com catenária de 1.4 m e termina junto à subestação e ao alimentador da cidade. Não era problema de ângulo da câmera.

## Mudanças implementadas
- wire-route.ts constrói a polilinha diretamente dos condutores existentes ac_grid, ac_sub, ac_city_feeder e polePts. O ponto final é o PRIMEIRO poste do alimentador urbano, não um endpoint inventado.
- energy-field.ts removeu o eixo fictício. Os filamentos, arcos e partículas são posicionados a partir da amostra no cabo e offsets no plano normal ao cabo. O feixe central passa pelo fio (a menos de 6 cm).
- O líder luminoso percorre a polilinha real e termina no topo do primeiro poste urbano.
- cinematic-network.ts recebe o world construído no stage.ts. Não altera nem duplica a geometria dos cabos existentes.
- envelope em network-effects.ts mantém a luz até o trecho de entrada da cidade e funde com a onda urbana.
- O brilho de sprites foi reduzido para preservar a leitura do cabo no interior do campo, evitando a nuvem branca dos prints anteriores.

## Engenharia, sem falsidade física
A cena é metáfora artística de fluxo de energia. A continuidade dentro da subestação é uma travessia conceitual pelo ponto de conversão/distribuição, não um arco real de alta tensão. Cabeamento da cena continua como referência para a posição; não alteramos topologia real para enganar a imagem.

## QA para liberação
- npm test + tsc --noEmit + vite build;
- Unitários garantem começo/fim, ortogonalidade dos offsets e distância zero da amostra central ao condutor.
- Conferir perspectiva frontal e lateral desktop; observar o fio centralizado na travessia, inclusive curva/flecha.
- Scroll até entrada da cidade: líder e filamentos chegam ao primeiro poste.
- Reversão do scroll, reduced-motion e mobile. Verificar GPU física, FPS e WebGL fallback quando disponível.
- Publicação só com deploy READY verificado.
