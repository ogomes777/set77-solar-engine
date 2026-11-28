# Status dos bugs V0.6 — 28/11/2026

Base: `baseline-v0.5` = 32bd030 (local). Evidência em `qa_evidence/v06/` (renders próprios, Chromium + SwiftShader; sem GPU real).
Legenda: **corrigido** = causa identificada, correção no código, prova automatizada + antes/depois · **parcial** · **não iniciado**.

| ID | Status | Causa (medida ou lida no código; inferências marcadas) | Correção | Prova |
|---|---|---|---|---|
| BUG-01 painéis da esquerda falham na aproximação | **corrigido** | a spline Catmull-Rom entre as chaves 2.12→2.5 passava **abaixo do plano da cobertura** (olho dentro dos módulos/telha); a sombra do sol foi testada e descartada | chaves do ato 2 refeitas + restrição física `clampEyeAboveRoof` no rig (folga 1,0 m) | `tests/exploded.test.ts` amostra T=0→8 a cada 0,002 em paisagem e retrato: olho sempre ≥ telha + 1 m; antes/depois ida e volta |
| BUG-02 linha de luz na cumeeira | **corrigido** | na V0.5 a rota do fluxo era abstrata: tubo emissivo de 0,07 m flutuando 0,55 m acima da cumeeira, sem eletrocalha correspondente (lido no código de `baseline-v0.5`) | fluxo passa a usar o **grafo de condutores** (`world.conductors`): trechos retos sobre a eletrocalha da cumeeira (telha + 0,085 m) | `flowMaxDeviation` = 0 (pulsos medidos contra a polilinha do condutor) |
| BUG-03 linha “teleporta” na lateral | **corrigido** | V0.5: `TubeGeometry` com 160 amostras uniformes sobre a polilinha **chanfrava os cantos**, enquanto os pulsos passavam pelo canto exato → pulso fora do tubo nas quinas (lido no código; a ligação com o print é inferência) | pulsos andam por **comprimento de arco** na mesma polilinha do tubo; cantos exatos com juntas | `flowMaxDeviation` = 0 em todos os quadros do QA |
| BUG-04 luz vaza pela parede | **corrigido** | V0.5: descida abstrata a 0,55 m da fachada, sem eletroduto modelado; a ligação exata com o vazamento do print é inferência | descida externa por eletroduto (x = parede − 0,62 m) até stringboxes, inversores e quadro CA; eletroduto CA modelado | antes/depois T 3,6–3,85 |
| BUG-05 casas/usinas estáticas | **não iniciado** | — | G4/G5 | — |
| BUG-06 configurador como página separada | **não iniciado** | — | G6 (epílogo/estação de decisão) | — |
| BUG-07 energia para no 2º poste | **parcial** | rota CA terminava em x ≈ −148 | `ac_grid` segue o condutor central da catenária por **todos** os postes até o horizonte (x ≈ −1300); **cidade ainda não existe** (G3) | render T 4,3–4,8 |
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
