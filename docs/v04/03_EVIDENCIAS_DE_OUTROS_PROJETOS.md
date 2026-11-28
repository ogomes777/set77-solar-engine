# 03 | RETRÔ TRANSVERSAL COM EVIDÊNCIA REAL

Leitura de arquivos do GitHub em 28/11/2026. URLs de produção listadas como referência pública declarada nos READMEs, **não** como captura de navegador validada nesta sessão.

## SIMFLY / 777 LABS AVIATION
Repo: https://github.com/ogomes777/777-labs-aviation (main, README.md, CLAUDE.md).
Arquivos verificados: `src/experience/cameraPath.ts`, `src/experience/director.ts`.
README descreve 9 capítulos: atmosfera → limiar → aeronave/hangar → frota → anatomia → interior → cabine → destinos → contato, uma trajetória contínua. `cameraPath.ts` usa keyframes de `eye,target,fov` e curvas `THREE.CatmullRomCurve3`, com adaptação portrait. `director.ts` mantém progresso de quadro contínuo fora de renders de React, estados discretos na store, quality/motion tiers e transições (`veil`).
**Transfira o PRINCÍPIO, NÃO o código:** filme dirigido por `scroll`, mesmo objeto visto em escalas diferentes, troca de ambiente por aproximação/corte justificado, interior e anatomia sob demanda, qualidade adaptativa. Proposta para Solar: drone/telhado → célula → inversor → rede → nova escala.
Deploy declarado: https://777-labs-aviation.vercel.app/ (não validado visualmente neste momento).

## AURA RESIDENCE
Repo: https://github.com/ogomes777/777-labs-imobiliario/tree/empreendimento-aura-residence , arquivo `AURA-RESIDENCE-README.md` verificado.
Projeto autoral fictício focado em uma torre: abertura, fachada, 5 perspectivas coerentes do mesmo edifício, 3D por camadas, portal imersivo, interiores/tour. Mesmo `aura-residence-tower.png` utilizado no hero e no preenchimento do 777 vazado. Princípio central: **continuidade do mesmo ativo/arquitetura entre sessões e enquadramentos**, sem redesign a cada cena. Curadoria: torre e imagens referenciadas com cuidado de direitos.
Memória de decisões: 'Viver em outra altura' visual sobre fachada; scroll lento sem divisórias; avião e nuvens conectando sessões; apartamentos/planta/interiores coerentes. Estes detalhes são histórico de briefing, não atestado de produção atual.
**Transferência para Solar:** uma usina/telhado físico coerente atravessa todo o filme; assets e hotspots usam a mesma topologia, proporção e cenário. Cada etapa revela camada em vez de trocar o prédio.

## 777 IMOBILIÁRIO
Repo: https://github.com/ogomes777/777-labs-imobiliario (main, README verificado).
README documenta tipografia editorial, loader por recorte, caracteres revelados, galeria cinemática, 3D por sete camadas, tour com WASD e planta, transições por máscara, colagem e fotografia editorial. **Mas** também declara dependências de assets/referências externos com limitações de licença e falta de validação GPU visual na sua data; não copiar código nem assumir 100% de aprovação.
**Transfira:** apresentação de imóvel/obra como lugar navegável com camadas exploráveis; o projeto Solar torna a infraestrutura um lugar e não um gráfico estático. Tour não é obrigação para toda instalação, e só se justifica se houver percurso útil.

## NUTRISTOCK
Repo: https://github.com/ogomes777/nutristock-set77-landing (README, docs/ANTI_PATTERNS.md, docs/cinema/SISTEMA_GLOBAL.md, docs/cinema/MATRIZ_GLOBAL.md lidos).
Camada de motion global `cinema/system.js` e cena WebGL específica `cinema/director.js`; gramáticas diferentes por capítulo, transição de luz, objeto revelado pela iluminação, máscara, plot/focus/climb, mesma âncora na troca de variantes. README ressalta cenas e status parciais. Anti-patterns proíbem hero médio central, 3 cards genéricos, emoji/ícones de decoração e textos cliché.
**Transferência:** cada capítulo muda linguagem de câmera/luz segundo o contexto, mas preserva a direção do filme. No Solar, variação de configuração deve manter geometria e âncora quando comparar duas escolhas. Não aplicar todos os efeitos simultaneamente.

## CONFLITOS ENTRE REPOS
- SIMFLY escolhe Lenis em desktop; NutriStock optou por scroll nativo em função da estabilidade. Solar deve decidir por comportamento medido e testes, não por copiar biblioteca.
- Alguns projetos têm materiais externos ou de terceiros, não importar automaticamente. Referência técnica/visual não é licença de redistribuição.
- Implementações de outros sites são pistas, não prova de qualidade visual final; fazer benchmark local próprio.
