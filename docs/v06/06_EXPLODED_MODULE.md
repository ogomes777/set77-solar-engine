# MICRO-HISTÓRIA — MÓDULO FOTOVOLTAICO DESMONTANDO E REMONTANDO

## Restrição principal
O módulo escolhido no primeiro close é *exatamente um* dos que compõem o arranjo real da cena. Não invocar um segundo modelo sobreposto desalinhado. Guardar matriz/instância, retirar somente a instância visível da coleção temporariamente e inserir um hero clone de mesmo pivô, material, orientação e identidade.

## Pilha de camadas representativa
**De fora para dentro (módulo típico cristalino com backsheet):** vidro temperado frontal; encapsulante EVA/POE superior; matriz de células de silício (com ribbons/busbars interligando); encapsulante inferior; backsheet; caixa de junção e diodos de bypass atrás; moldura de alumínio periférica, com cantos e perfis formando um conjunto. Cabos/conectores saem da caixa. Variante bifacial glass-glass troca o backsheet por vidro traseiro; nunca mostrar ambas as variantes como ‘a placa padrão’ ao mesmo tempo.

**A instalação no telhado é um SEGUNDO nível:** grampos, trilhos, suportes/ancoragens, aterramento/equipotencialização e telha. Esses itens não são camadas laminadas do módulo. Se mostrar ambos, diferenciar rótulos ‘módulo’ e ‘montagem’.

## Sequência temporal normalizada (dentro do ato)
- 0.00–0.12: câmera estabiliza em módulo-herói; os vizinhos permanecem imóveis.
- 0.12–0.28: módulo flutua 0,5 a 1,5 m sobre trilho em eixo normal do plano; leve micro-oscilação, sem parecer holograma.
- 0.28–0.62: exploded com offsets graduais ao longo do eixo local, não no Y global; ribbons e caixa permanecem juntos do conjunto correto; callouts entram em stagger conforme camada fica visível.
- 0.62–0.76: pausa de entendimento; zoom/foco ligado ao progresso, hotspots de detalhe opcionais.
- 0.76–0.93: camadas reúnem-se em ordem invertida; sem peças atravessarem as outras.
- 0.93–1.00: conjunto se encaixa exatamente na matriz original, clone desaparece e instância retorna (sem flicker).

## Fonte única de animação
`explodeAt(p)` é função PURA, sempre retorna transform de cada peça para um `p` 0..1. Não iniciar tween separado em cada scroll event. Em reverse, a função devolve a pose anterior, frame-identical.

## Indicadores mínimos
Preferir 2–4 anotações em tela e rótulos sob demanda, ao invés de 9 setas sempre visíveis. Texto de máximo 1 frase por item, numerais discretos. No mobile, trocar callouts para painel contextual legível sem cobrir o modelo.

## QA do módulo
- `matrixWorld` da instância escolhida antes e depois idêntica dentro de tolerância.
- nenhum módulo vizinho duplicado/sumido no close;
- normal correta independentemente de água sul/norte;
- texto não atravessa vidro/células;
- estados 0, .25, .5, .75, 1 testados; de 1 para 0 idem;
- a estrutura não corta a câmera e os grampos ficam nos trilhos.
