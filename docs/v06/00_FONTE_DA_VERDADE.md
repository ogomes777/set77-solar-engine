# Fontes, evidências e limites de confiança

## Pedidos explícitos do usuário (28/11/2026)
- Manter SET77 original e clean, cinematográfico, menos botão/copy genérica, sem sensação de páginas separadas.
- Módulo específico do telhado se desprende, flutua, abre em camadas corretas, aponta funções e retorna exatamente ao mesmo encaixe. Automático pelo scroll, reversível.
- Corrigir artefato em módulos vizinhos na aproximação, e efeitos elétricos na descida lateral aos equipamentos.
- Fluxo elétrico deve nascer visível na narrativa, sem exigir ‘Explorar por dentro’ ou ‘Fluxo de energia’.
- Continuar pulsos por todas as rotas relevantes da história, até a cidade, não apenas dois postes.
- Travelling seguindo linhas ao longo da estrada, cidade inicialmente dessaturada, luz cresce em bairros de modo interativo, com edifícios exploráveis.
- Estádio, casas com coberturas solares, posto/carport, instalações de armazenamento (quando aplicáveis), usina em solo, agro e curral com cobertura FV; cada objeto relevante deve representar de modo reconhecível o uso.
- Vida cotidiana: carros, pessoas em escala, animais, vegetação coerente, horário e clima visualmente dinâmicos; sempre à serviço da história.
- Preserve menu comercial, simulador, dados demonstrativos identificados, mobile e acessibilidade.

## Verificado no repositório conectado (leitura de código, NÃO teste runtime)
Repo `ogomes777/set77-solar-engine`, branch `claude/gracious-brahmagupta-lylah0` (consultada 28/11/2026).
`app/src/main.ts`: chama `initFilm()` e mantém seções e conversão.
`app/src/ui/film.ts`: diretor de filme + exploração voluntária + luz + controle de fluxo + fallbacks.
`app/src/experience/shots.ts`: 8 atos, [0..8], câmeras e FLOW_CUES 3.0..4.25.
`app/src/scene/camera-rig.ts`: Catmull-Rom centrípeta para eye/target; retrato tem chaves específicas.
`app/src/scene/flow.ts`: 4 rotas, última `ac_grid` termina na posição (-148,10.2,BZ+45), sem cenas de cidade.
`app/src/scene/world.ts`: mundo industrial procedural, módulo macro, postes/estrada/terreno.
`app/src/ui/sections.ts`: catálogo e cases; imagens/canvas 2.5D em cenários sem 3D.
`app/src/scene/daylight.ts`: iluminação artística por hora; não calcula produção FV.
`app/README.md`: 19 testes declarados para V0.4 (podem estar desatualizados; reexecutar).

## Referência externa: Giallo
`https://giallostudio.it/en/the-experience`: texto público confirma cidade em amarelo sob mouse/touch, linha M3 e trabalho que percorre subterrâneo, experiência WebGL com fallback estático. O usuário descreve túnel/scroll/cidade. Sem inspeção autenticada de F12, NÃO foi comprovado seu bundle, tecnologia exata ou keyframes internos. Consultar `docs/02_GIALLO_REFERENCIA.md`.

## NÃO comprovado
- Não assistimos via DevTools cada frame original de Giallo nesta sessão.
- Não temos telemetria, gravação reproduzida, stack trace ou coordenadas exatas dos bugs; os screenshots relatam os pontos de falha.
- Nada foi enviado/alterado no GitHub ou no deployment por este pacote.
