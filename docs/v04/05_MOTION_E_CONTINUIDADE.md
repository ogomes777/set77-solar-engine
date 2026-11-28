# 05 | GRAMÁTICA DE MOTION E COSTURAS INVISÍVEIS

### Regras
- `scroll` dirige tempo de filme normalizado 0..1; input não controla cada componente individualmente. UI lê `FilmDirector`.
- `intenção → movimento → desaceleração → repouso`. Dar à cena tempo para ser compreendida.
- Mesma fonte de verdade para câmera, horário cenográfico, materiais, tipografia e visibilidade de controles. Dependências com thresholds explícitos.
- Não sobrepor GSAP, Motion, CSS animating e render loop para a MESMA propriedade. Preferir um orchestrator; animação de entrada UI pode ser CSS/GSAP, mas sem conflito de ownership.
- Scroll ágil em mouse, touch e teclado; sem roubo total do scroll nem animação obrigatória longa.

### Recursos com função
**Dolly:** muda a escala do objeto para ensinar. **Orbit curta:** revela volume e construção. **Rack focus:** chama atenção entre plano técnico e contexto, sem tornar texto ilegível. **Match cut:** troca tipologia preservando posição/orientação/forma. **Light bridge:** luz próxima aparece ainda na cena anterior, evitando corte cromático. **Occlusion reveal:** objeto passa na frente da cena para ocultar o corte. **Typographic mask:** palavra nasce do espaço negativo, sem competir com componentes. **Temporal hold:** sustenta o plano para leitura de dados.

### Proibido por padrão
Progress bars visíveis em todo bloco, parallax em tudo, glitch, glow de neon contínuo, streaks constantes, sprays de partículas sem causa, seis tipos de easing no mesmo plano, quatro botões onde um basta, tab bar técnica cobrindo 3D, fog exagerado que mascara baixa qualidade.

### Reversibilidade
- Scroll de volta reproduz a cena de forma reversível e sem flashes.
- Ao clicar hotspot, `pauseFilm()` guarda `filmT` e pose; modo explora controla câmera; `resumeFilm()` interpola de volta para pose exata em tempo curto previsível.
- Se o usuário pular pela navegação, interpolar para o início do beat com destino visível, sem revelar cena errada no meio.
- Reduced-motion: mostrar estados finais legíveis, acesso aos mesmos dados e links, sem pin/scroll custom.

### QA mínimo
Rolagem lenta/rápida, reversão 20 vezes, resize durante dolly, retorno de hotspot, tabs em background, 360/390/768/1440, Chrome, Safari quando possível, teclado, media query de movimento reduzido. Zero objetos presos em estado invisível.
