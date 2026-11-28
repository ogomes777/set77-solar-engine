# DIREÇÃO CRIATIVA SENIOR | SET77 SOLAR ENGINE

## Uma frase de produto
“Energia que você pode explorar.” A engenharia ganha narrativa espacial; o visitante entende a instalação, configura um cenário e vira oportunidade comercial.

## Arquitetura da experiência (uma jornada, não uma colagem)
1. **ENTRADA / HERO:** cena ampla solar com luz realista e movimento suave, textos editoriais grandiosos em off-white e acento mineral verde. Navegação discreta. CTA 'Explorar sistema', segundo CTA 'Soluções'. O hero não pode depender de GPU: imagem LQIP/poster e tipografia funcionam sem JS.
2. **SOLUÇÕES / MODOS:** tipos de aplicação: residencial, comercial, industrial, fazenda/agronegócio, usina em solo, carport, EV charging, baterias, operação e manutenção, monitoramento, microrede e sistemas híbridos. Algumas são conceitos de expansão, nunca 'serviços prestados' por empresa real.
3. **SHOWCASE / PORTFÓLIO CONCEITUAL:** 3 cases de demonstração SET77 identificados 'Cenário demonstrativo'. Card editorial full-bleed, informações sem números fabricados; click abre estudo do caso com topologia, componentes, público-alvo e CTA 'Explorar o conceito'. Futuro ingestão de case real com consentimento.
4. **EXPLORADOR 3D:** começar por um telhado industrial exemplar ou micro-usina com arquitetura repetível. Orbit control contido, hotspots 'módulos', 'inversores', 'estrutura', 'proteção/medição'; selecionar componente realça peça e abre explicação. Orbit limitado, botão redefinir câmera, controle por teclado, alternativa textual. Não usar 3D ornamental sem função.
5. **DIA/NOITE:** controle 06–18h visual (NÃO correlacionar diretamente a economia) e três presets amanhecer/meio-dia/fim de tarde; câmera fixa na comparação para evidenciar sistema.
6. **ENERGIA POR DENTRO:** explicação progressiva com animação de fluxo CC → inversor → CA → consumo/rede conforme arquitetura, sem desenho de ligação executiva.
7. **CONFIGURADOR:** primeiro 3 passos simples: cenário → consumo/potência estimada → resumo 'ilustrativo'. Explicitar premissas, não confundir energia gerada com economia na conta. Futuro integração PVGIS/INPE com dados, latitude/longitude, perdas, série mensal e revisão.
8. **ENGENHARIA + SUSTENTABILIDADE:** fotos licenciadas, recorte editorial, materialidade, ESG com evidência, apresentação operacional e manutenção. Nunca usar 'carbono evitado' sem metodologia.
9. **CONVERSÃO:** CTA de demonstração/projeto para SET77. Exportação JSON local enquanto não há CRM com aceite e LGPD. Futuro convite para reunião, prova de resultados e orçamento adaptado ao cliente.

## Linguagem visual
- Elegância editorial, branco mineral `#F0F0E9`, verde petróleo `#0A1511`, lima discreto `#D7EC96`, cinza orgânico. A paleta é direção inicial, não cópia de concorrente.
- Uso de design tokens; uma família grotesca bem calibrada + serif itálica apenas em acentos; hierarquia extremamente forte. Preferir 2 ou 3 tipos de interações consistentes.
- Grids amplos, margens generosas, apenas 1 foco por viewport; microanimações intencionais de 200–600ms; evitar scroll preso e parallax em mobile fraco.
- Frames com detalhes técnicos reais e geometria coerente; não esconder problemas sob glow ou vidro.
- Motion: `intenção → resposta → repouso`. Nunca fazer autoplay grande sem pausa/reduced-motion.

## De referência a implementação
| Referência | Princípio desejado | Decisão original SET77 |
|---|---|---|
| VERSO 360 | imersão/profundidade | planta solar / natureza como ambiente base, UI própria |
| Zênite | arquitetura como protagonista | usina/telhado industrial flutuante apenas em concept art; opção real com terreno na cena final |
| Solar dia/noite | comparativo temporal | o mesmo objeto com direção do sol e iluminação visual |
| Mapa hotspots | descoberta contextual | component inspection + fichas por subsistema |
| Simulador isométrico | autonomia do usuário | dados de cena e estimativas claramente fictícias |
| Alterna / cases | credibilidade comercial | cases com fontes, fotos licenciadas, indicadores auditáveis |

## Storyboard para pitch em 180s (não duração de carregamento)
0–20s: hero revela infraestrutura e frase-mãe; 20–50s: seleção do cenário; 50–95s: inspecionar módulos/inversores, mostrando valor técnico; 95–125s: dia/noite e fluxo elétrico; 125–155s: cases editoriais e outros serviços; 155–180s: parametrizar intenção e mostrar lead/briefing. A demo pode ser navegada em qualquer ordem pelo cliente.

## Antipadrões
- Não usar imagens de baixa resolução esticadas, fotografia de terceiro sem licença, cena em loop infinito que rouba CPU, SVG/emoji fingindo ser modelo 3D final, ou grids de features com títulos vazios.
- Não criar “energia ao vivo”, IA de dimensionamento nem economias percentuais com premissas inventadas.
- Não copiar 1:1 um concorrente nem reconstruir sua marca.
