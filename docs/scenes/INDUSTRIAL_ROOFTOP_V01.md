# CENA `industrial_rooftop_v01` — ESPECIFICAÇÃO (V0.4)

**Status:** implementada como cena procedural WebGL (Three.js) em `app/src/scene/`. Conceito demonstrativo, **não** projeto executivo.
Layout paramétrico testado em `app/src/core/industrial-layout.ts` (`app/tests/layout-store.test.ts`).

## Topologia representada
Luz → módulos (CC) → strings (14 módulos em série, ilustrativo) → eletrocalha na cumeeira → descida em fachada oeste → caixas de proteção CC (string box) → 4 inversores string → quadro CA (QGBT) → cargas internas / cabine de medição → rede.
Nunca há cabo CC indo direto à rede. Potência CA dos inversores **não especificada** (não inventamos equipamento).

## Proporções (metros, Y para cima, −Z = norte)
| Elemento | Valor | Observação |
|---|---|---|
| Galpão | 54 × 26 m, pé-direito 9 m | genérico, sem cliente |
| Telhado | duas águas, 10 % (~5,7°), cumeeira ao longo de X | telha metálica trapezoidal |
| Módulo | 2,278 × 1,134 × 0,035 m, classe 580 Wp | mesma premissa didática do motor |
| Arranjo | 2 águas × 3 blocos × 4 fileiras × 14 colunas = **336 módulos** | coplanar, retrato |
| Recuos | 1,2 m oitão · 1,0 m beiral · 0,8 m cumeeira · corredores de 1,2 m | escolha visual plausível, não norma |
| Potência representada | 336 × 580 Wp = 194,88 kWp (aritmética) | ilustrativa |

Ordem de preenchimento: água **norte** primeiro (hemisfério sul). O slider de potência mostra `min(módulos estimados, 336)` e sinaliza quando excede a cobertura.

## Equipamentos e nós nomeados
`roof`, `walls`, `modules` (InstancedMesh), `rails`, `tray_dc`, `stringbox_*`, `inverter_*`, `qgbt`, `cabin_metering`, `office`, `trees`, `vehicles`, `flow_dc`, `flow_ac`.

## Câmera
FOV 30°, presets: `overview` (3/4 sudeste), `roof`, `equipment` (fachada oeste), um por hotspot. Órbita limitada (ângulo polar 0,22–1,32 rad, distância 22–170 m, alvo preso ao terreno). Intro aérea de ~3 s, omitida com `prefers-reduced-motion`. Teclado: setas orbitam, +/− aproximam, R redefine.

## Iluminação
Sky físico (Three `Sky`) + sol direcional com sombra + hemisférica, keyframes por horário (05–21 h). Trajetória solar **visual e genérica** (latitude −20°, equinócio) — não usada em nenhum cálculo. Noite: céu art-directed, estrelas, janelas e luminárias emissivas, lua fria. Ambiente PMREM regenerado com throttle.

## Hotspots (HTML acessível projetado da posição 3D)
Módulos FV · Estrutura de fixação · Cabeamento CC · Proteção CC · Inversores · Quadro CA e medição. Cada um: botão focável, foco de câmera, destaque da peça, texto e nota de segurança.

## LOD / desempenho
Instancing (módulos, trilhos, árvores, veículos). Tier `low` (ponteiro grosso, ≤4 núcleos ou tela < 900 px): DPR 1,25, sombra 1024, menos árvores, PMREM 128. Renderização sob demanda (loop só durante movimento/transição/fluxo), pausa fora da viewport e com aba oculta. Three é carregado só quando o explorador se aproxima da viewport.

## Fallback
Sem WebGL / perda de contexto / modo leve: poster (render próprio) + lista textual dos hotspots + visualização 2.5D portada da V0.3.

## Bloqueios para virar cena "real"
Planta 1:1, inventário real de equipamentos, responsável técnico, assets licenciados/fotogrametria. Até lá: **conceito**.
