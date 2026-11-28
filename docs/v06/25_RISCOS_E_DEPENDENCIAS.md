# RISCOS, BLOCKERS E DEPENDÊNCIAS

| Risco | Probabilidade | Tratamento |
|---|---|---|
| Escopo 16 atos vira 16 projetos isolados | alta | corte vertical por camada: primeiro proxy de filme inteiro, depois assets premium progressivos |
| Produzir 3D realista de estádio/curral demais para browser | alta | LOD, glTF otimizado, instancing, baking, 1 zona ativa por vez |
| Câmera atravessar geometria e as rotas bugarem | alta | anchors físicos, depth precision, testes frame-by-frame, zone directors |
| Narrativa sugerir alimentação direta da cidade pelo galpão | alta | grafo AC e legenda pedagógica clara; engenheiro valida |
| Cidade iluminar de noite por 'solar em tempo real' | média | mostrar contribuição à rede/armazenamento, nunca produção solar noturna |
| Vercel receber mídias privadas ou assets sem licença | alta | `.gitignore` e verificação em staged diffs/CI, `git ls-files` |
| Claude sobrescrever código existente por prompt | alta | extração temporária e merge manual, branch/commit antes |
| Performance piorar drasticamente | alta | quality tier + resource lifecycle + testes reais |
| Site ficar cheio de copy/cards após adicionar mundos | média | controle de mensagens por beat e design review como gate |
| Giallo não acessível no DevTools | média | usar somente evidências públicas, registrar limitação, não inventar implementação interna |
