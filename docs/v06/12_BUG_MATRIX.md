# MATRIZ DE BUGS DO USUÁRIO — PRIORIDADES P0

| ID | Prova reportada | Reprodução a preparar | Hipóteses (não confirmadas) | Critério de correção |
|---|---|---|---|---|
| BUG-01 | primeiro print, close ao painel; malhas no lado esquerdo falham por frames | scroll lento 1.5→3.0 e reverse, screenshot every 100 ms | near-clip, Z-fighting, instanced matrix, face invertida, geometry overlap | sem flicker, buraco ou duplicação em 5 ciclos |
| BUG-02 | segundo print: linha de luz na cumeeira | 3.0→3.5, camera freeze | tube dentro da cobertura, emissive depth issue | visual seguir conduíte/canaleta sem atravessar telha |
| BUG-03 | terceiro print: à lateral, linha ‘teleporta’/se desconecta | 3.3→4.25, observer em inversor | path endpoint, material order, occlusion, tangente | partícula permanece confinada ao condutor, percurso contínuo |
| BUG-04 | quarto print: parede/cabos e contagem do fluxo falham | close da fachada x=-27 + trace da rota | distância de z-buffer, path atravessa parede, oclusão | nenhum corte aleatório, sem luz vazando pela parede |
| BUG-05 | quinto print: casas e usinas estáticas não parecem os objetos reais | casos e cards 05 | drawIso 2.5D + assets esquemáticos | substituir por mundos reais reconhecíveis exploráveis |
| BUG-06 | sexto print: configurador está no fluxo como página separada | transição cidade/fazenda/CTA | conteúdo DOM sobre mundo em ato fixo | configurador fica em epílogo/estação de decisão; filme contínuo |
| BUG-07 | energia para no segundo poste | seguir `ac_grid` até fim | código de fluxo só vai a x≈−148 | grafo ligado à city input e sequência urbana, com validação de nós |
| BUG-08 | só tem fluxo com clique | inspecionar sem ‘Fluxo de energia’ | estado manual `flowOn` false, FLOW_CUES limitadas | narrativa ativa fluxo automaticamente; controle manual permanece opcional |

## Ferramenta para investigar (Claude)
Playwright captura `video`, screenshots em scroll steps, `pageerror/console`, WebGL lost, e `window.__set77` stats quando disponível. Desligar temporariamente `depthTest`/`depthWrite` apenas em ambiente DEBUG para isolar oclusão; inspecionar wireframe, face normals e curvas. Não publicar render debug.

## Regra de aprovação
Cada bug tem vídeo ANTES/DEPOIS com mesma rota de scroll, tamanhos 1440×900 / 390×844 e resultado dos testes, não apenas print bonito de um frame.
