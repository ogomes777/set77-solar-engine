# SET77 SOLAR ENGINE | ENERGIA VIVA V0.8

## Decisão visual
Não criar túnel arquitetônico nem corredor formado por aros. A travessia deve parecer a própria corrente energética carregando a câmera, com movimento, tensão, compressão e expansão, sem perder a estética editorial SET77.

## Código realmente implementado
- src/scene/energy-field.ts: campo elétrico autoral com 9/5 feixes assimétricos (high/low), núcleo e halo de material emissivo, 25/11 arcos irregulares, partículas e pulsos instanciados, frente luminosa e luz local.
- src/scene/cinematic-network.ts: anéis físicos retirados, mantendo o sistema urbano de ondas e cursor.
- src/experience/network-effects.ts: câmera com micro-inércia um pouco mais presente (ainda determinística).
- Efeito contínuo via FilmDirector, reversível ao voltar o scroll. Sem alteração em formulários, configurador, hotspots, simuladores e outros atos.

## Física e semântica
Representação cenográfica da energia, não arcos reais de alta tensão dentro de cabos. O circuito narrativo industrial→rede→cidade continua didático, não promessa de abastecimento exclusivo da cidade por uma usina.

## Quality gates
- npm test, tsc --noEmit, vite build;
- Desktop (1440x900), mobile (390x844), scroll ida/volta em T 4.2–4.9; entradas e saídas sem pop;
- Perfil low e reduced-motion devem ocultar a travessia sem bloquear conteúdo;
- Medição de FPS, draw calls e memória WebGL em dispositivos físicos continua pendente.
- Não publicar assets privados Giallo.
