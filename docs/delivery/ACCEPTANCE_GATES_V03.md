# QUALITY GATES | testes e provas

**Gate 0: referências.** Cada V01–V14/I01–I12 mapeado na matriz; cada claim visual com fonte ou “conceito”. Nenhum arquivo privado em pasta pública.

**Gate 1: demo estável.** Carrega com/sem rede (font fallback), viewport 390/768/1440, navegação e CTAs funcionais, sem erro JS. Tentar teclado Tab, Enter, Escape; legenda nos elementos interativos.

**Gate 2: animação.** Reduced motion torna site utilizável e reduz canvas; controle de luz com três valores; 3D só monta quando ativado/visível, fallback se WebGL falhar; HUD não bloqueia scroll.

**Gate 3: técnica.** kWp, kWh, módulos, consumo e tarifas separados; nenhum ROI sem dados, nenhum dado fictício com rótulo “real”; teste de unidades e limites; requer revisão de engenheiro para qualquer publicação comercial.

**Gate 4: conteúdo.** Cases demonstrativos com rótulo visível; marcar serviços que são de plataforma e não do prospect. Não usar foto de terceiro, nem logo ou nome em demo pública sem autorização.

**Gate 5: performance.** Lighthouse e perf em mobile hardware real são metas; registrar comandos/prints, não inventar 60FPS. Observar INP, CLS, LCP reais; sem fazer loop fora do viewport.

**Gate 6: handoff.** README atualizado, planos claros, logs com status, prompts para Claude verificáveis, versão reproduzível, código e mídia licenciada identificados.
