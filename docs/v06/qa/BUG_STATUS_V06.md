# Status dos bugs V0.6 — 28/11/2026 (atualizado com G3–G6)

Base: `baseline-v0.5` = 32bd030 (local). Evidência em `qa_evidence/v06/` (renders próprios, Chromium + SwiftShader; sem GPU real).
Legenda: **corrigido** = causa identificada, correção no código, prova automatizada + antes/depois · **parcial** · **não iniciado**.

| ID | Status | Causa (medida ou lida no código; inferências marcadas) | Correção | Prova |
|---|---|---|---|---|
| BUG-01 painéis da esquerda falham na aproximação | **corrigido** | a spline Catmull-Rom entre as chaves 2.12→2.5 passava **abaixo do plano da cobertura** (olho dentro dos módulos/telha); a sombra do sol foi testada e descartada | chaves do ato 2 refeitas + restrição física `clampEyeAboveRoof` no rig (folga 1,0 m) | `tests/exploded.test.ts` amostra T=0→8 a cada 0,002 em paisagem e retrato: olho sempre ≥ telha + 1 m; antes/depois ida e volta |
| BUG-02 linha de luz na cumeeira | **corrigido** | na V0.5 a rota do fluxo era abstrata: tubo emissivo de 0,07 m flutuando 0,55 m acima da cumeeira, sem eletrocalha correspondente (lido no código de `baseline-v0.5`) | fluxo passa a usar o **grafo de condutores** (`world.conductors`): trechos retos sobre a eletrocalha da cumeeira (telha + 0,085 m) | `flowMaxDeviation` = 0 (pulsos medidos contra a polilinha do condutor) |
| BUG-03 linha “teleporta” na lateral | **corrigido** | V0.5: `TubeGeometry` com 160 amostras uniformes sobre a polilinha **chanfrava os cantos**, enquanto os pulsos passavam pelo canto exato → pulso fora do tubo nas quinas (lido no código; a ligação com o print é inferência) | pulsos andam por **comprimento de arco** na mesma polilinha do tubo; cantos exatos com juntas | `flowMaxDeviation` = 0 em todos os quadros do QA |
| BUG-04 luz vaza pela parede | **corrigido** | V0.5: descida abstrata a 0,55 m da fachada, sem eletroduto modelado; a ligação exata com o vazamento do print é inferência | descida externa por eletroduto (x = parede − 0,62 m) até stringboxes, inversores e quadro CA; eletroduto CA modelado | antes/depois T 3,6–3,85 |
| BUG-05 casas/usinas estáticas | **corrigido (procedural)** | aplicações eram ilustrações 2.5D em cards | mundos 3D no MESMO território: cidade com casas FV, estádio com cobertura FV, carport com recarga, usina em solo e curral solar com gado — todos exploráveis pelo mesmo contrato de inspeção (`ZONES`, `hotspotsForZone`) | `tests/territory.test.ts`; QA `zones.*` (entra, hotspots, Esc volta à pose) |
| BUG-06 configurador como página separada | **corrigido** | configurador e briefing eram capítulos próprios | estação de decisão única no epílogo (ato 7), sobre o território aéreo velado; cada cenário aponta para o seu lugar na cena (“Ver na cena”) | QA `14_decidir_config`, `15_decidir_briefing`, briefing JSON |
| BUG-07 energia para no 2º poste | **corrigido** | rota CA terminava em x ≈ −148 | grafo contínuo: `ac_grid` (todos os postes) → `ac_sub` (pórtico/transformador da subestação) → `ac_city_feeder` + 10 ramais urbanos → `ac_rural` até usina e curral; à noite os trechos de rede invertem (a rede supre as cargas) | `flowMaxDeviation` 0 com todos os condutores; `mainLineXs()` termina na subestação (teste) |
| BUG-08 fluxo só com clique | **corrigido** | `flowOn` manual = false | janela narrativa `FLOW_WINDOW` 2,97–4,98 liga o fluxo sozinho; entrar em Explorar também liga; botão só desliga/religa | `tests/exploded.test.ts` (fluxo automático 3,0–4,9) + QA `flowAutoInInspect` |
| extra — fluxo FV à noite | **corrigido** | em Explorar às 19,6 h o fluxo CC continuava saindo dos módulos (herdado da V0.5) | sem sol (elevação ≤ 0,01) somem CC e saída dos inversores; a rede passa a suprir a carga (sentido invertido, sem promessa de exclusividade) | QA `nightFlow.producing = false` |

## G2 — módulo explodido (protótipo funcional, não asset final)
- O **mesmo** módulo da matriz (água sul, bloco leste, fileira do beiral, 1ª coluna) é um grupo próprio na **matriz exata** da sua instância; essa instância tem escala zero — nunca há dois módulos no mesmo lugar.
- Camadas: vidro · EVA · células · EVA · filme traseiro · moldura (4 barras que se afastam no plano) · caixa de junção com cabos CC e conectores.
- `explodeAt(p)` é pura e dirigida só pelo scroll (p = ts − 2): flutua 0,12–0,28 · abre 0,24–0,46 · leitura camada a camada 0,40–0,78 · recompõe 0,78–0,90 · encaixa 0,88–0,97.
- Remontagem: `heroDeviation` = 0 (máx. distância de qualquer vértice-pivô à matriz original) fora da janela; testes de identidade, ordem, continuidade e reversibilidade.
- Legenda discreta ancorada na camada (desktop); lista de camadas no texto do ato (todas as larguras); oculta em Explorar.

## Limitações
- Espessuras de camada exageradas para leitura; não é especificação de fabricante.
- Vidro/EVA são aproximações PBR; sem transmissão física real.
- “5 ciclos sem flicker” do BUG-01 foi provado por amostragem determinística da trilha (teste) e por uma ida/volta na página real, não por 5 ciclos manuais.

## G3–G6 — território “Rede Viva” (procedural, autoral; não são assets GLB licenciados)
- **Rede → cidade**: linha aérea termina na subestação; cidade em grade com prédios, casas (≈60% com FV na água norte), ruas, árvores, iluminação pública e rede de distribuição urbana.
- **Cidade dessaturada que acende**: shader por instância (`aOrder` = distância de rede a partir da subestação). Em repouso (cinza) na chegada; acende por onda dirigida pelo scroll (`cityWaveAt`, reversível); ponteiro/toque antecipa a luz localmente (não move a cidade). Copy: geração **soma** à rede, não abastece sozinha.
- **Casa** explorável: FV, inversor (anti-ilhamento explicado), medidor bidirecional, ramal, cargas. **Estádio**: arquibancada elíptica, campo, cobertura com fileiras de módulos, sala de inversores, refletores. **Carport**: três fileiras cobertas, vagas, carregadores, inversor.
- **Campo**: usina em solo (mesas 2P voltadas ao norte, eletrocentros, cabine de conexão, cerca), lavouras; **curral solar** (FV na água norte, gado zebuíno sob a sombra, cocho, bebedouros, ventilação, inversor, ramal à linha rural).
- **Posto** com cobertura FV sobre as bombas, recarga e inversor na loja; **bateria (BESS)** junto à cabine de conexão da usina — explicada como armazenamento, sem prometer autonomia.
- **História por scroll** (gramática da referência, sem copiar código/assets): viagem colada nos fios → zoom brusco na cidade em preto e branco → a onda acende a partir da subestação → **explosão de luz** quando a cidade fecha (pico T≈5,86) → a noite passa no voo → **amanhece no campo**. Física preservada: ao anoitecer somem CC e saída dos inversores; a cidade acesa à noite é abastecida pela rede.
- **Clique direto** (mouse) em casa, estádio, carport, posto, usina, curral ou galpão durante o filme abre a mesma exploração; no toque, os botões do texto (evita entrar sem querer ao rolar).
- **Módulo explodido**: flutua e pulsa enquanto está fora do encaixe (2,5 cm, só no filme, desligado em movimento reduzido); legendas com seta até a camada.
- **Câmera**: trajetória crua testada contra `cityClearance` (nunca dentro de prédios) além do telhado; sol e frustum de sombra acompanham o ponto de interesse; céu centrado na câmera.

## Limitações honestas (G3–G6)
- Geometria procedural estilizada; sem pedestres/veículos em movimento; cidade e propriedades genéricas.
- Desempenho medido só em SwiftShader (software); GPU real e celular físico não medidos.
- Estádio/curral no modo sem WebGL usam o poster do ato (não há ilustração 2.5D própria).
