# CÂMERA, PROGRESSO E ORIENTAÇÃO

## O contrato atual a preservar
`app/src/experience/film-director.ts` é o único dono do progresso de história (T global), `app/src/scene/camera-rig.ts` interpola eye+target+lens, `app/src/ui/film.ts` faz ponte para DOM e Three. O novo capítulo não cria segundo scroll driver ou múltiplos ScrollTriggers concorrentes.

## T proposto
Mantém t em unidade de atos, agora com 16 beats. Progresso global `T in [0,16)` e `zoneT`; `scrollY -> source T -> dampedTs`, com histerese de reentrada nas zonas. Para cenas interativas: `mode='inspect'` congela T e câmera, `mode='returning'` interpola de forma curta e retorna a mesma pose; `mode='film'` continua no mesmo T; `mode='lite'` troca por stills do mesmo enquadramento.

## Câmera de verdade
Shot deve conter `zoneId`, `anchorId`, `eye`, `target`, `focalLength`, `rollMax`, `easePolicy`, `hold`, `cutMask`, `portraitPose`, `subjectBBox`, `clearanceMeters` e `note`. Camera deve bater com os elementos-chave: painel, cabo, inversor, poste, cidade, estádio, fazenda. Para estrada: travelling segue tangent do caminho, com look-ahead 5–20m e roll quase zero; sem atravessar poste/cobertura.

## Anti-clipping
Checar colliders simples (AABB, esfera, cápsula, triângulos para telhados) para impedir atravessar parede ou painel. Near/far dinâmicos por zona; aumentar precisão do depth buffer local, evitar far=100000 com near 0.01. Em close de módulo, near ≈ 0.025–0.05 é plausível, mas validar Z-fighting e precisão do buffer; use layers e render target em macro se necessário.

## Microcinematografia
Curva de velocidade `slow-in/slow-out` onde há revelação e `accelerate` no deslocamento da estrada. A câmera nunca gira sem motivação; cada alteração de perspectiva deve mostrar um componente/resultado. `reduced motion`: still por beat, sem deslocamento forçado; teclado permite pular beats.

## Testes
Atos 1..16 forward/reverse, scroll rápido, swipe mobile, rota via âncora, reentrada após inspeção, resize, pausa de aba, contexto WebGL perdido, `devicePixelRatio` alternado. O objeto ancorado nunca cruza câmera/frustum. Registrar timecodes por screenshot e vídeo comparável.
