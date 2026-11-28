# Auditoria técnica do Solar Engine atual

## NÃO reiniciar a base
Vite + TypeScript + Three.js e DOM leve são suficientes para continuar. O app tem import dinâmico de WebGL, posters por ato, fallback 2.5D, reduzido movimento, estados film/inspect, navegação por teclado, configurações e testes. Conservar essas decisões. Adicionar módulos só se houver necessidade verificada.

## Mapa preciso de arquivos para Claude
| Área | Arquivo | Mudança proposta |
|---|---|---|
| tempo da história | `app/src/experience/shots.ts` | substituir 8 atos por beats de mundo contínuo, contrato de shot metadata, holds, trilha industrial->rede->cidade->agro |
| scroll/state | `app/src/experience/film-director.ts` | normalizar progressos por beat e preservar bidirecionalidade/retorno; jumps e acesso por âncora |
| coordenação DOM/WebGL | `app/src/ui/film.ts` | auto-visibilidade das rotas durante a narrativa, inspeção por contexto, transições sem clique obrigatório |
| trajetórias câmera | `app/src/scene/camera-rig.ts` | transições por trilhas por ambiente, coordenadas locais, look-at estável, collision/camera clipping |
| galpão | `app/src/scene/world.ts` | expor âncoras físicas, tubo e pontos de fixação, garantir precisão em close, vistas ambientais |
| fluxo elétrico | `app/src/scene/flow.ts` | migrar 4 curvas soltas para grafo com nós e continuidade; estabilizar partículas e terminais |
| desenho do mundo | `app/src/scene/stage.ts` | stage manager, render layers, chunk streaming, materiais e efeitos contidos |
| inspeção | `app/src/scene/hotspots.ts` | componente explodido e inspector universal por tipo de cenário |
| aplicações | `app/src/ui/sections.ts` / `core/catalog.ts` | retirar dependência de imagens estáticas como experiência principal; entradas para mundos reais |
| luz | `app/src/scene/daylight.ts` | sincronizar tempo visual com narrativas urbana/agro e preservar explicação técnica |
| CSS | `app/src/styles/main.css` | evitar sobreposição/baixa legibilidade, não adicionar badges decorativos, menos controles visíveis |

## Problemas fundamentados no código
1. `FLOW_CUES` limita a narrativa aos atos 3..4.25; fora disso o fluxo fica oculto. Requisito: narrador elétrico atravessa atos de rede/cidade/fazenda com ritmo visual ligado ao scroll.
2. `buildFlow` define apenas `dc_north`, `dc_south`, `ac_load`, `ac_grid`; `ac_grid` é um segmento curto até x≈−148. Não existe malha urbana no grafo.
3. `group.visible = false` inicia invisível. Em exploração `flowOn` inicia falso e botão ativa o fluxo. Requisito: no filme ligar automaticamente onde pertinente; modo manual permanece opcional para exploração.
4. `caseMedia` desenha `drawIso` onde o case não tem imagem, e `open` oferece ‘Configurar’ para não-industrial; ainda não permite entrar no estádio/casa/fazenda como no galpão.
5. `CameraRig` usa spline sobre chaves indexadas igualmente ao calcular `u`, mesmo com tempos desiguais; testar arcos e velocidade por amostragem de distância real e suavização temporal. Não afirmar que é BUG comprovado sem reproduzir.

## Hipóteses de bugs a reproduzir
Z-fighting entre duas superfícies quase coplanares, polígonos sem depth bias, interseção entre objetos quando a câmera desce, `TubeGeometry` colada à superfície, partículas com renderOrder/opacity inadequados, descontinuidade nos extremos de caminhos, orientação invertida de face de telhado ou níveis de clipping inadequados. Cada hipótese exige captura, reprodução e evidência do diagnóstico.
