# SET77 SOLAR ENGINE V2.4 — MONUMENTAL CINEMATIC POSTER

## Referência visual escolhida
O usuário enviou dois renders gerados e solicitou implementação fiel no site de produção. A versão escolhida é a **primeira: display tipográfica sólida, superpesada e condensada "SOLAR / ENERGY"**, não o serif fino da segunda. A referência retrata simultaneamente um filme de golden hour com painéis no telhado, o galpão em primeiro plano e a frase PT à esquerda.

## Limitação técnica honesta
Uma imagem renderizada por IA não contém geometria, materiais, fontes licenciáveis, animação ou modelos de fábrica. Portanto, não é possível garantir igualdade visual pixel a pixel preservando a instalação 3D procedural existente. Este PR implementa os elementos equivalentes *de verdade*, sem exibir a imagem como fundo falso nem substituir a interatividade por uma tela estática. Não usar as fontes pagas Druk/Nofex: usar Anton sob SIL OFL, ajustada para o aspecto da referência.

## Implementação
- `hero-lettering-plan.ts`: Anton 400, estiramento horizontal de 18%, entrelinhamento 0.985, largura 52m dentro da fachada de 54m.
- `index.html`: Google Fonts Anton (carregamento assíncrono, mantendo fonte padrão como fallback). Marca, menu, navegação, links, conteúdos e hierarquia sem alteração.
- `hero-backtype.ts`: renderização com CanvasTexture sRGB, métricas reais de glifos e escala horizontal de 1.18; sem duplicação de mesh, sem renderOrder forçado e com oclusão pelo telhado.
- `hero-editorial.ts`: a copy PT continua em tela quando SOLAR ENERGY surge (T=.74-.93) como na referência. A copy sai em T=.923-.971 e o letreiro recolhe atrás do galpão em T=.934-.97, sem vazado. As animações de entrada opostas anteriores permanecem governadas por scroll e toque.
- `main.css`, `main.ts`, `index.html`: headline à esquerda em Instrument Serif Regular/Italic, com `A energia` em marfim, `tem` e `arquitetura.` em dourado. Linha auxiliar em itálico; posição segura no céu. No mobile, copy some antes do letreiro para evitar colisão; modo reduced-motion sem flash.
- `stage.ts`: ajuste de tons do céu e reflexos do clerestório exclusivamente na seção hero. Não altera dados da geração, sistemas elétricos, módulos, superfície ou outros capítulos.
- `hero-letter-burst.ts`: glint central/horizontal curto no clímax, preservando intensidade máxima de 0.38 da versão anterior.

## Aferição e QA
- T=.0 abre limpo, T=.2 primeira frase chega da esquerda, T=.35 segunda da direita, T=.84 frases PT e texto 3D juntos, T=.91 luz dourada atinge clímax, T=.97 ambos saem.
- Testar desktop 16:9/16:10, móvel 390x844, scroll reversível, redução de movimento e inspeção do browser/WebGL.
- Passagem dos testes, tsc e build não é equivalente à aprovação estética de captura WebGL real.
- A referência está no chat, não como recurso executável incorporado ao site.
