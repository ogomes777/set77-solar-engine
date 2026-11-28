# COBERTURA DAS REFERÊNCIAS | AUDITORIA V0.3

**Origem:** 14 vídeos MP4 e 12 imagens recebidos do usuário em 27–28/11/2026. Arquivos indexados em `references/visual_audit/manifest.json`; no FULL, originais em `references/private_originals/`. Não são assets de publicação.

**Estados:** `B` = base parcial V0.1, `P` = planejado e não entregue; a linha inteira só é `A` se testada e evidenciada em código e screenshot. Nenhuma referência está 100% reproduzida.

## Vídeos (correspondência completa)

| ID | Duração | Observação real | Funcionalidade autoral | Estado | Ticket |
|---|---:|---|---|---|---|
| V01 | 29.4s | Hero 3D com ecossistema flutuante, arte editorial, movimento e atmosfera. | Abertura contemplativa, profundidade em camadas, linguagem tipográfica. | P | P0-02 |
| V02 | 5.6s | Hero limpo com ilustração de parque eólico, contexto renováveis. | Área Energy Lab com soluções adjacentes, sem prometer que integradoras solares instalam eólicas. | P | P2-07 |
| V03 | 35.0s | Uma mesma instalação residencial passa da luz diurna à noturna e destaca narrativa de economia. | Comparador temporal no mesmo objeto e luz visual parametrizada; evitar promessa de economia. | B/P | P0-06 |
| V04 | 19.0s | Edificação flutuante cinematográfica, tipografia larga, câmera orientada. | Showpiece arquitetônico solar com movimento contido e texto legível. | P | P0-02 |
| V05 | 14.7s | Mapa aéreo da instalação com hotspots que abrem detalhes. | Explorador de usina/planta com hotspots ancorados, foco teclado e cards informativos. | P | P0-04 |
| V06 | 37.1s | Cards isométricos, etapas de seleção e retorno com indicadores numéricos. | Configurator multi-etapas, parâmetros validados, resumo e exportação. | B/P | P0-05 |
| V07 | 21.3s | Casa, placas, veículos e mudança de luz em maquete 3D estilizada. | Casos residenciais e carport; cena 3D navegável progressiva. | B/P | P0-03 |
| V08 | 18.9s | Vídeo de energias renováveis com transições de imagens eólico/elétrico. | Tratamento visual de transições e interfaces de equipamento. | P | P2-07 |
| V09 | 22.3s | Social de produto com close-up de módulo e microdetalhes. | Card técnico e modo explodido com especificações verificadas. | P | P1-04 |
| V10 | 40.0s | Vídeo vertical com detalhes de células e estrutura de painéis. | Microscopia visual de materiais, trilhas metálicas e montagem conceitual. | P | P1-04 |
| V11 | 16.6s | Vídeo vertical com dispositivo de monitoramento e números comerciais. | Dashboard fictício explicitamente sinalizado; futuro telemetria autorizada. | P | P1-07 |
| V12 | 6.8s | Social de vários projetos/equipamentos e dispositivos. | Grid de serviços, narrativa compacta de benefícios e CTAs. | P | P1-02 |
| V13 | 9.6s | Rede social com menus, imagens, transições e microinterações. | Microinterações simples, cards responsivos e social proof consentido. | P | P2-03 |
| V14 | 9.8s | Cena ecológica e arquitetura UI com transições, 3D e profundidade. | Reforço de imersão, transições espaciais coerentes, modo de baixa GPU. | P | P0-02 |

## Imagens (correspondência completa)

| ID | Fonte | O que aparece | Resultado que a SET77 precisa entregar | Status |
|---|---|---|---|---|
| I01 | `WhatsApp Image 2026-11-27 at 22.23.01.jpeg` | Estacionamento solar e estação de recarga / dois cards isométricos com descritivo comercial. | Cards isométricos carport/EV e descrições claras | B/P |
| I02 | `WhatsApp Image 2026-11-27 at 22.34.44.jpeg` | ESG editorial / mãos segurando planta, seção sobre sustentabilidade. | Manifesto ESG com composição autoral e claims sustentados | P |
| I03 | `WhatsApp Image 2026-11-27 at 22.35.27 (1).jpeg` | Serviços / veículo elétrico e infraestrutura de carregamento em cards. | Slider de serviços técnicos com cards | P |
| I04 | `WhatsApp Image 2026-11-27 at 22.35.27 (2).jpeg` | Operação e manutenção / trabalhadores e painéis com subserviços. | Operação/manutenção com conteúdo editorial e fluxo comercial | P |
| I05 | `WhatsApp Image 2026-11-27 at 22.35.27 (3).jpeg` | Fotovoltaico / fotografia de cobertura e atributos técnicos. | Página fotovoltaica com tipologias e atributos | B/P |
| I06 | `WhatsApp Image 2026-11-27 at 22.35.27.jpeg` | Fotovoltaico / segundo quadro de cobertura e opções. | Cases industriais com exploração | P |
| I07 | `WhatsApp Image 2026-11-27 at 22.35.28 (1).jpeg` | Serviços / catálogo com módulos e layout horizontal. | Serviços e categorias integradas | P |
| I08 | `WhatsApp Image 2026-11-27 at 22.35.28.jpeg` | Baterias / sistema containerizado de armazenamento com cartões. | Módulo baterias com seleção (sem simulação química falsa) | P |
| I09 | `WhatsApp Image 2026-11-27 at 22.36.19.jpeg` | Cases / três imagens grandes, nomes de projeto, CTA saiba mais. | Grade de cases com detalhe e evidência | B/P |
| I10 | `WhatsApp Image 2026-11-27 at 23.21.53.jpeg` | Snapshot adicional de vídeo vertical social. | Referência de linguagem de produto e conteúdo social; não copiar. | P |
| I11 | `image(1).png` | Print de conversa: inteligência espacial e infraestrutura computacional. | Diretriz de visão de produto, não funcionalidade comprovada. | P |
| I12 | `image.png` | Print de conversa: usinas, visualização de geração e configuração. | Explorador de usinas e estimativa identificada como didática. | B/P |

## Diferenças que o Claude deve saber

- V0.1 **já tem** 4 cenas Canvas 2.5D, 2 sliders, estimativa didática e exportação local. Não tem 3D interativo, cinematografia com vídeo, carrossel de projetos reais, cards de serviços completos, usina navegável, bateria, eólico, monitoramento real ou CRM.
- V0.3 acrescenta catálogo e cases conceituais interativos no protótipo (veja README e testes), documentação real de automação Claude e a matriz de referências, **não** substitui isso por GLB.
- V09–V13 são referências de comunicação vertical/social, **não** funcionalidades específicas a serem clonadas. V08 é renováveis/eólica, não obrigação de ofertar eólica.
- Screenshots de empresas e textos numéricos do material são referências visuais, nunca fontes para métricas de SET77.
- Nova auditoria: revisar manualmente seis keyframes de cada vídeo, identificar microdetalhes e marcar lacunas antes de proclamar “fidelidade”.
- O propósito é equivalência de *profundidade de experiência*, não réplica literal.

---

## Atualização V0.4 (28/11/2026) — o que a implementação em `app/` atende

Estados: **A** = atendido em código + screenshot (`qa_evidence/v04/`), **B** = base parcial, **P** = pendente. Princípio extraído, nunca cópia de marca, layout ou mídia.

| Ref | Princípio extraído (reanálise de frames em 28/11) | Implementação V0.4 | Estado |
|---|---|---|---|
| V01 | Objeto técnico protagonista, cards sobre a cena, serif editorial | Hero com render próprio + serif itálica; inspetor em vidro sobre a cena 3D | B |
| V03 | Mesmo objeto alternando dia/noite, janelas acesas, névoa | Mesmo galpão 05:30–20:30, 4 presets, janelas/luminárias emissivas, névoa casada ao horizonte; **sem** claims de economia | A |
| V04 | Diorama/ilha arquitetônica, câmera orientada, tipografia larga | Terreno em diorama com base de solo, intro aérea → 3/4, título 152 px | B |
| V05 | Mapa aéreo com hotspots e destaque contextual | 6 hotspots projetados do 3D, foco de câmera, destaque emissivo da peça, clique na peça | A |
| V06 | Diorama isométrico de galpão + configurador que popula a cobertura | Slider de potência preenche módulos na cobertura (água norte primeiro) e sinaliza excedente; configurador 3 passos | A |
| V07 | Maquete estilizada com mudança de luz | Coberta pela cena industrial; residencial/carport 3D seguem pendentes | B |
| V14 | Transições espaciais, profundidade, modo baixa GPU | Tier de qualidade automático, modo leve 2.5D, render sob demanda | B |
| I01 / I03 | Cards de carport/EV | Catálogo e case 03 (arte 2.5D); cena 3D pendente | B |
| I05 / I06 | Cobertura fotovoltaica com atributos | Cena industrial 3D + topologia no estudo do case 01 | A |
| I09 | Grade de cases com CTA | Portfólio de 3 conceitos com diálogo e CTA para 3D/configurador | A |
| I12 | Explorar usina, ver geração, configurar | Cena industrial + fluxo + configurador; usina 3D pendente | B |

Inalterados nesta etapa (P): V02, V08 (renováveis/eólica, P2-07), V09–V13 (linguagem social/vertical), I02 (ESG), I04 (O&M), I07, I08 (BESS), I10, I11.
