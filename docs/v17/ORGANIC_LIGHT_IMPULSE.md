# SET77 SOLAR ENGINE | V1.7 ORGANIC LIGHT IMPULSE

## Direção
O usuário pediu que raízes/terra e verde se intensifiquem **DENTRO da palavra SOLAR ENERGY**, culminando numa explosão de luz cinematográfica. Não adicionar feixes sobre as placas nem energia saindo de vegetação. Plantas são metáfora de sustentabilidade, não fonte de energia elétrica.

## Implementação
- Manter arquitetura, localização real do letreiro, câmera, copies e capítulos existentes.
- hero-editorial.ts: progresso único e reversível do scroll para raízes, carga, pulso, onda, vazado e saída.
- hero-organic-texture.ts: veios que recebem brilho quente e ficam mais visíveis durante carga/pulso.
- hero-letter-burst.ts: apenas 1 plano WebGL com núcleo solar, coroa, raios direcionais delicados e onda de choque curta, com profundidade real e blending aditivo controlado.
- hero-backtype.ts: mesma geometria física e transformações do lettering, sem sprites externos.
- Não acrescentar timers, partículas no céu, vídeos, dependências, bloom global ou simulação fictícia.
- reduced-motion: sem título animado, flash ou explosão.

## Progressão no ato 0
T=0: sem letreiro
T=.775-.884: raízes crescem
T=.847-.897: energia se concentra nas letras
T=.894-.916: explosão cresce
T=.916-.933: clímax
T=.933-.968: dissipação e saída por trás do telhado
T>=.975: cena limpa

## QA
Validar T=0,.84,.89,.925,.95,.975 em desktop e reversão. Conferir compilação WebGL shader, ausência de erros JS, fallback mobile/reduced motion, sem alterações em agro, curral, cidade e simulação energética. Não declarar desempenho real em GPU física sem aferição.
