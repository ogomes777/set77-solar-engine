# Giallo — análise de referência e roteiro de inspeção

URL: https://giallostudio.it/en/the-experience
Data de consulta externa: 28/11/2026.

## Evidência observável do HTML público (não inferência)
A página introduz uma janela acesa em Milão, depois apresenta processos automatizados que ‘acendem’ a cidade. Há textos explícitos: ‘Move your mouse: you spread the yellow’ e ‘Touch the city: you spread the yellow’. Em seguida, capítulo ‘M3, the yellow line’: o trabalho viaja abaixo da superfície, de sistema a sistema. Há epílogo noturno, manhã seguinte, CTA comercial e declaração explícita de versão estática quando falta WebGL ou há reduced motion.

## Relato do usuário (não observado frame-a-frame por ferramenta)
Câmera viaja pela cidade, aproxima janela/quarto, passa por fiação e galeria subterrânea, percorre túnel e liga fachadas progressivamente por pointer/touch/scroll. Este relato fundamenta o briefing e deve ser confirmado por gravação/demonstração direta antes de alegar cópia de mecânica idêntica.

## O QUE EXTRair como gramática original, não como clonagem
- Macro → micro → infraestrutura → macro territorial.
- O caminho visual tem propósito: a linha conduz o visitante e revela o serviço.
- Mudanças de iluminação representam transformação de estado.
- Cidade responde a entrada do usuário sem exigir menu complexo.
- Texto é parte da ação, não sobreposto como dashboard.
- Uma única história vende ao final, com acessibilidade sem WebGL.

## Engenharia de inspeção no Claude Code (não intrusiva)
1. Abrir a página em Chromium com Playwright ou navegador, gravando 1440×900 e 390×844; registrar navegador/versão.
2. Capturar frames em 0%, 10%, ... 100% do scroll; registrar progressos e poses; interagir mouse/touch; testar voltar o scroll.
3. DevTools: identificar somente tecnologia visível ao cliente (`canvas`, CSS transforms, WebGL renderer, layout, network assets) para entender viabilidade. NÃO copiar/minificar/redistribuir JS, shaders, modelos, imagens ou fontes protegidos.
4. Comparar com a gramática definida em `03_STORYBOARD_REDE_VIVA.md`; criar movimentos e modelos originais SET77.
5. Registrar limites de inspeção. Não inventar tempos, pacotes ou implementações internas que não viu.

## Outras fontes consultadas
- Comentário externo sobre cena WebGL e sensação de miniatura/DOF: https://webgl.souhonzan.org/entry/?v=3290 (opinião técnica independente, não especificação oficial).
- Diretriz Claude skills/agents: https://claude.com/resources/articles/steering-claude-code-skills-hooks-rules-subagents-and-more
