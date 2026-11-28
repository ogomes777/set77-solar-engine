# FILA EXECUTÁVEL | PRIORIDADES P0-P3 | ATUALIZAR STATUS COM EVIDÊNCIA

> Estados atualizados em 28/11/2026 (V0.4, `app/`). Evidências: `qa_evidence/v04/`, `logs/LOGBOOK.md`.

## P0 — primeiro alvo: impressionar e poder demonstrar
| Ticket | Entrega | Dependência | Aceite mensurável | Estado inicial |
|---|---|---|---|---|
| P0-01 | Baseline código, smoke test desktop/mobile, screenshot e logs | atual | testes passam, sem erro JS, navegação/CTA funcionam | **Entregue V0.4** — auditoria V0.3 em `qa_evidence/v04_audit_baseline/`; QA V0.4 em `qa_evidence/v04/` |
| P0-02 | Hero cinematográfico SET77 e transição acessível | design assets legais | LCP não depende de 3D; reduced-motion; layout responsivo | **Entregue V0.4** — renders próprios, ciclo dia/noite, LCP = imagem (ver logbook) |
| P0-03 | Cena de telhado industrial/isométrica em WebGL real | P0-01, asset 3D | orbitar, resetar, hotspot, poster fallback, FPS medido | **Entregue V0.4 (procedural)** — FPS só medido em SwiftShader; GPU real pendente |
| P0-04 | Projeto demonstrativo navegável / hotspots | P0-03 | 4 hotspots com explicação e controle por teclado | **Entregue V0.4** — 6 hotspots + chips de teclado + clique na peça |
| P0-05 | Configurador 3 etapas com estado consistente | motor puro | cenário, faixa, resumo, premissas, export JSON | **Entregue V0.4** — potência ou consumo, estado único com cena e briefing |
| P0-06 | Iluminação dia/noite mesma cena | P0-03 | 06:00/12:00/18:00, sem alterar geração estimada | **Entregue V0.4** — 05:30–20:30, 4 presets, transição animada |
| P0-07 | Sistema de serviços e cases conceito | catálogo aprovado | filtros, cards, detalhes com aviso de fictício, mobile | **Entregue V0.4** — QA browser desktop/mobile; cases 02/03 ainda com arte 2.5D |
| P0-08 | QA de narrativa e acessibilidade | P0-02 a P0-07 | desktop, mobile, teclado, motion, console, offline | **Parcial** — automatizado (Playwright/Chromium); leitor de tela, Safari/iOS e GPU real pendentes |

## P1 — profundidade de produto após primeira demo
| Ticket | Entrega | Critério |
|---|---|---|
| P1-01 | 3 cenas adicionais residencial/usina/carport | LOD, controle de câmera e fallback cada uma |
| P1-02 | Catálogo técnico de 10+ soluções com mídia licenciada | Informação de serviços demonstrativos e filtro |
| P1-03 | Estudo de cases real após autorização | fontes, licenças, imagens e métricas auditáveis |
| P1-04 | Exploded view de módulos e inversores | geometria/referência de engenharia revisada |
| P1-05 | Efeito antes/depois de instalação | mesma câmera, aviso de visualização conceitual |
| P1-06 | Três roteiros de pitch por segmento | residencial, indústria, integradora |
| P1-07 | Dashboard conceitual de monitoramento | selo 'simulação', sem dado ao vivo |

## P2 — expansão condicionada
| Ticket | Entrega | Dependência |
|---|---|---|
| P2-01 | PVGIS/INPE e cálculo mensal | profissional e base geográfica, validação |
| P2-02 | BESS/EV com diagramas e scene | licença de modelo e engenharia |
| P2-03 | Reels / motion, marketing social | design original e assets autorizados |
| P2-04 | CRM e LGPD | cliente contratado, termos e backend seguro |
| P2-05 | Tenant/white-label editável | design tokens e esquema conteúdo estável |
| P2-06 | Export de proposta PDF | regras e aprovação de dados comerciais |
| P2-07 | Galeria renováveis/híbridos/eólica | posicionamento e serviços do prospect |

## P3 — futuro não prometido
IoT ao vivo, BIM/IFC, gêmeo digital, editor de string/diagrama unifilar, sombra real e receita financeira regulada, múltiplas organizações, portal do instalador, monitoramento operativo. Só começar se houver cliente e dados.

## Regra de liberação
Uma tarefa só muda para `Entregue` com link/caminho do código, teste executado, captura ou prova verificável, risco conhecido e atualização do logbook. Não declarar conclusão por possuir um `.md` sobre a tarefa.
