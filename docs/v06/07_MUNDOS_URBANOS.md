# CIDADE, ESTÁDIO, CASA, POSTO E CARPORT

## Cidade vista de cima
Panorama urbano reconhecível (malha de quadras, vias, edificações com silhuetas variadas, postes de distribuição, subestação abstrata realista, iluminação pública e céu). O estado inicial desaturado deve parecer cinematográfico, NÃO cidade sem textura. A saturação/iluminação se propaga por proximidade de nós de rede, sem flashes de tela.

## Escola, casa, edifícios
Casas distintas por volumetria, telhados e jardins; um telhado com módulos fotovoltaicos visíveis. Ao entrar: inspeção adequada ao cenário (painel CC, inversor, medidor/conexão CA, cargas). Não forçar a mesma geometria do galpão nas casas; reutilizar somente contratos, câmera e UI.

## Estádio de futebol
Gramado retangular com marcações, arquibancadas em anel, refletores, acessos, telhado de arquibancada com FV quando aplicável; no close: painéis, estrutura, inversores e quadro. Se estádio noturno com refletores acesos, não alegar geração direta noturna do FV sem armazenamento e fonte documentada.

## Posto, estacionamento e recarga
Estrutura de cobertura de posto com bombas e veículos em circulação baixa; carport solar separado com vagas, pilares, inclinação, cabos de recarga/EVSE; quando recarga selecionada, mostrar energia como configuração ilustrativa e não produto comercial de empresa específica.

## Modo inspeção universal
`enterWorld(worldId, anchorId)` pausa progress story e carrega mundo; mesmo padrão de `orbit`, `zoom`, `hotspots`, `layers`, `daylight`, `return`, `lite` adaptado a cada cena. Usar `WorldDescriptor` tipado por cenário e ponto de entrada. Não entregar botão ‘Explorar’ que só abre imagem, nem modal com texto como substituto da navegação pedida.

## Life simulation
Trafego leve em spline com speeds naturais, pedestres discretos, estádio com pequena atividade contextual, luz das janelas mudando com hora. Independência da simulação temporal do scroll: progresso do filme determinístico, microvida em loop desacoplado; ao pausar a câmera, ambiente pode continuar vivo sem prejudicar interação.
