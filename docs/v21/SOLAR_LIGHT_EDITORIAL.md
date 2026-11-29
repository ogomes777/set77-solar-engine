# SET77 SOLAR ENGINE V2.1 | SOLAR LIGHT EDITORIAL

## Direção de arte
Substituir a leitura verde ambiental/azul-ciano por grafite quente, marfim e dourado como **luz**. Não transformar a landing em fundo amarelo. Manter vegetação e placas realistas, evitando colorização artificial de modelos e simulações.

## Paleta
- Base grafite: #15120E
- Copy marfim: #F8F1E5
- Acento champanhe: #E8C889
- Acento cobre: #CFA05B
- Espectro tipográfico: #FFF9ED → #FFF0CC → #EFC87F → #CC9856 → #F1D6A3

## Implementação
1. src/styles/main.css: nova identidade global em botões, navegação, controles, destaques editoriais, configuração e overlay. Variável legado '--lime' mantém compatibilidade CSS, mas agora vale champanhe; '--ac' agora é cobre e rótulos de CC/CA permanecem.
2. A headline PT 'A energia tem uma arquitetura.' recebe gradiente de luz, incluindo a transição existente de preenchimento para outline no scroll.
3. scene/hero-backtype.ts: gradiente diretamente no canvas da tipografia SOLAR ENERGY, via createLinearGradient + SOLAR_LIGHT_SPECTRUM. Material 3D branco neutro impede que marfim uniforme neutralize a textura. Oclusão pelo depth buffer real inalterada.
4. experience/hero-lettering-plan.ts: cinco stops de espectro tipados; 'LETTERING.color' permanece como fallback.
5. public/favicon.svg: grafite e ouro de identidade.

## Guardrails
- Sem alteração de geometria, câmera, tempo de scroll, modelos de fazenda/cidade e cálculo fotovoltaico.
- Não substituir a cor natural das plantas por amarelo.
- Não introduzir CTAs ou divisórias.
- Respeitar reduced-motion e modo de alto contraste.

## QA
- Frames T=0, .35, .59, .82, .93, .97.
- Build Node/TypeScript/Vite e testes.
- Visualização desktop/mobile e FPS requerem navegador WebGL; não declarar aprovação visual sem inspeção real.
