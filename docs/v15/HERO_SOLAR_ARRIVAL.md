# SET77 SOLAR ENGINE | V1.5 — SOLAR ARRIVAL

## Direção de arte
A imagem de mãos segurando uma planta comunica sustentabilidade e renovação, mas a planta **não é a fonte da eletricidade fotovoltaica**. A energia vem dos fótons solares, absorvidos pelas células dos módulos. O filme usa o fenômeno correto como narrativa visual.

### Hero
- T = 0: apenas o galpão, nenhuma copy, nenhuma partícula sobre as placas
- T ≈ .75: a headline portuguesa já saiu; “SOLAR ENERGY” e a luz incidente começam juntos
- T ≈ .87–1: traços sutis de luz branco-champanhe caem na direção solar e desaparecem na superfície dos módulos, provocando pequenos reflexos
- T ≈ 1.17: nova camada termina e a narrativa existente continua
- Posição das incidências obtida dos módulos originais de world.layout.modules; nenhuma nuvem fluorescente ou energia puxada da vegetação
- A timeline vem exclusivamente do scroll/touch, com reversão determinística
- A luz não altera projeções de kWp, geração ou simulações

### Engenharia e performance
- app/src/experience/hero-solar-story.ts: função pura para intensidade da narrativa, com desligamento noturno
- app/src/scene/hero-solar-arrival.ts: 1 drawcall para os pequenos filamentos, 1 para reflexos; 56 amostras na qualidade alta e 22 na baixa
- Stage usa o mesmo sunDirection e lightAt de todos os capítulos
- BufferGeometry persistente, sem alocação de novos meshes por frame
- reduced-motion e modo poster: camada inativa
- Preserva UI/copy e lettering da V1.4, sem novas fontes ou arquivos externos

### Aceite
- Abrir landing: nenhuma partícula ou feixe prematuro
- Scrollar até entrar SOLAR ENERGY: feixes suaves descem até as placas; NÃO sobem para o sol
- Aumentar o scroll: desaparecem antes dos outros capítulos
- À noite: nada sugere geração fotovoltaica sem sol
- Aprovar desktop, celular, scroll reversível, logs e performance. Não declarar FPS medido em GPU física sem evidência.
