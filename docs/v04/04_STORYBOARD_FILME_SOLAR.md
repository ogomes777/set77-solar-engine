# 04 | FILME INTERATIVO SOLAR — 8 ATOS, UM MUNDO

**Tratamento cinematográfico.** A câmera e o ambiente formam uma cena única, mesmo que tecnicamente distribuída em segmentos com troca de LOD e carregamento progressivo. Projetos e equipamentos inicialmente demonstrativos. Atmosfera editorial mineral: alvorada, luz rasante, céu neutro, aço, vidro, silício, vegetação realista discreta. Não obrigar 180 segundos de animação; o usuário controla o scroll.

| Ato / Progresso orientativo | História | Ação de câmera e costura | Texto curto / UI | Prova visual de aceite |
|---|---|---|---|---|
| 00 · 0–12% O LUGAR | De um horizonte realista emerge uma estrutura industrial fotovoltaica. | Plano geral 24–35mm equivalente, drone desce em arco extremamente suave; céu ilumina telhado; não usar montagem flutuante sem motivo. | H1 `A energia tem uma arquitetura.` CTA `Explorar`. | Primeira pintura sem WebGL, H1 legível em 390px, sem maquete low-poly dominante. |
| 01 · 12–24% A SUPERFÍCIE | Terreno, cobertura e módulos ganham escala concreta. | Travelling lateral que progride para um módulo específico; mesma orientação de telhado; máscara de tipografia não interrompe cena. | `Tudo começa aqui.` | Não existe quebra de seção; posição e rotação do sol correspondem ao ato anterior. |
| 02 · 24–35% A CÉLULA | Vemos materialidade do painel e sua composição sem inventar estrutura. | Dolly macro (pode usar LOD/shot de detalhe independente conectado por match cut de uma célula). Destacar vidro, moldura, células e fixação com proporções verdadeiras. | `Precisão que se multiplica.` | Macro nítido com textura e materiais PBR; sem ícone técnico genérico. |
| 03 · 35–49% O CAMINHO | Explicar percurso da energia fotovoltaica. | A câmera acompanha cabos/infraestrutura de forma didática, transição dentro do cenário para inversor/quadros; se topologia não coincidir, usar corte técnico explícito. | `Da luz ao uso.` | CC → inversor → CA → consumo/rede conforme arquitetura; legenda `representação conceitual`, por técnico. |
| 04 · 49–60% CONTROLAR | Usuário assume controle sobre horário, camada e equipamentos. | Congelar a câmera em um hero shot bonito; permitir órbita contida e hotspots de componentes; retornar à mesma posição no filme. | `Explore por dentro.` | Nenhum salto ao sair do modo exploração; teclado e touch equivalentes; reset confiável. |
| 05 · 60–72% OUTRAS ESCALAS | A infraestrutura muda de aplicação sem virar um catálogo. | A câmera afasta até ver território; transição de forma/escala para casa, indústria, campo, estacionamento, armazenamento conceitual. Em versão 1, implementar UM match cut convincente antes de expandir. | `Cada lugar, uma possibilidade.` | Não trocar objetos inexplicavelmente nem prometer serviço de cliente. |
| 06 · 72–87% CONFIGURAR | Visitante escolhe cenário e parâmetros reais de intenção. | A cena se estabiliza e a UI aparece como superfície editorial limpa contextual; o modelo reflete o cenário conforme possibilidade técnica. | `Comece pelo seu cenário.` | 3 passos funcionais; resumo com premissas visíveis; não usar economia inventada. |
| 07 · 87–100% DECIDIR | Solução personalizada e contato SET77. | A câmera volta ao plano geral com a mesma direção de luz, mostrando o mundo que o visitante compreendeu; CTA aparece uma vez. | `Veja o que seu projeto pode ser.` | CTA operacional (briefing local enquanto sem backend) + direitos e disclaimers. |

## Pilares de montagem
- Um eixo espacial orientador e uma linha de luz guia. Nunca teletransportar câmera sem motivação.
- O mundo e suas regras de escala permanecem consistentes. Se macro usar cena separada, match cut de cor, direção e textura como passagem intencional.
- Cenas podem ter durações de scroll diferentes no desktop; mobile reorganiza os beats sem exigir 8 telas de 100vh.
- Som é OPCIONAL e inicialmente mudo; respeitar autonomia do visitante. Não criar autoplay sonoro.
- Uma interação profunda (explorar) substitui dez efeitos decorativos.

## Gramáticas visuais por ato
Aproximação (00–01) → reconhecimento (02) → compreensão (03) → controle (04) → amplitude (05) → decisão (06–07). Usar intenção dramática antes de escolher easing.
