# PROMPT MESTRE | CONTINUAÇÃO V0.6 — REDE VIVA

Você está retomando o repositório `ogomes777/set77-solar-engine` no estado REAL mais recente. O ZIP V0.6 está anexado. **Não reinicie o projeto; não recrie `app/`; não sobrescreva a sessão anterior.**

## PAPEL
Atue como liderança técnica de uma equipe especialista em direção cinematográfica para web, Three.js, engenharia elétrica/fotovoltaica, motion, design editorial, desenvolvimento front-end, performance e QA. Realize implementação, não só recomendações.

## 0. ABRIR E PROTEGER
Leia `START_HERE.md`, `CLAUDE_V06_ADDENDUM.md`, `docs/00_FONTE_DA_VERDADE.md`, `docs/01_DIAGNOSTICO_REPO.md` e `docs/12_BUG_MATRIX.md`. Leia depois o restante dos `docs/`, agentes e skills conforme a tarefa. Extraia pacote em pasta temporária, reconcilie com o código atual; nunca substitua `app/`, `CLAUDE.md`, `package.json` ou arquivos existentes sem diff/backup. Referências privadas ficam fora do Git e da Vercel.

Antes de editar: mostre `pwd`, `git status --short`, branch, HEAD; confirme `app/` e testes, preserve commit/branch recuperável. Não confunda a V0.4 de docs antigos com a V0.5 observada no código.

## 1. OBJETIVO ABSOLUTO
Transformar a SET77 Solar Engine em uma experiência fílmica contínua, limpa e plausível, percorrendo a infraestrutura energética através de 16 beats descritos em `docs/03_STORYBOARD_REDE_VIVA.md`. A pessoa visita galpão, módulos solares, condutores, inversores, rede de distribuição, estrada, cidade, casas, estádio, fazenda, usina em solo e curral com geração fotovoltaica.

Não quero seções separadas por cards e copies. Quero o **scroll levando uma câmera pelo mundo**. A evolução precisa parecer fisicamente contínua, rica em detalhes, com uma gramática própria de iluminação e materialidade. Não copiar scripts/assets de https://giallostudio.it/en/the-experience; usar apenas a gramática narrativa: cidade que acende, linha que orienta e travessia subterrânea/urbana, com execução original SET77.

## 2. PONTOS EXATOS PEDIDOS PELO USUÁRIO
1. Ao chegar ao módulo escolhido no telhado: o MESMO módulo se solta e flutua; se abre em vidro, encapsulante, células, encapsulante, backsheet/vidro posterior, moldura, caixa de junção; callouts discretos explicam função de cada peça. Desmonte e remontagem são totalmente ligados ao scroll e reversíveis; o módulo retorna à matriz exata do telhado sem flash, teleporte ou duplicação.
2. Corrigir glitch nos painéis da esquerda durante aproximação e na linha iluminada sobre telhado/lateral do galpão. Diagnosticar com fotos, logs e repro, não mascarar com fade.
3. Fluxo elétrico deve ser visível automaticamente quando a narrativa explica CC→CA. O usuário NÃO precisa apertar ‘Explorar por dentro’ ou ‘Fluxo de energia’; esses controles ficam opcionais para inspeção adicional.
4. O percurso não termina no segundo poste. Acompanhar a rede AC e estrada com travelling acelerado, cruzar território até cidade. Representar contribuição à rede, não abastecimento exclusivo de casas.
5. Cidade inicialmente desaturada, depois luz/saturação expandem por quarteirões, ruas, casas e estádio de maneira interativa pelo scroll e pointer/touch. Microrrotinas de vida, veículos/pessoas, sem excesso de efeitos.
6. Casa, estádio e demais instalações devem ser realmente reconhecíveis e **exploráveis**, com inspector coerente com suas arquiteturas; não usar apenas imagens isométricas ou modais substitutos.
7. Viaja de volta pela rede até fazenda com usina em SOLO, lavoura, pastagem, curral coberto por FV, cercas, gado e equipamento rural. Curral reconhecível como tal e ambos exploráveis.
8. Configurador e conversão continuam funcionando, mas reencenados como epílogo/estação de escolha, não uma página isolada que interrompe o filme.
9. Texto editorial em poucos momentos, sem labels numerados e CTA repetido todo tempo; sem grades de card genéricas, divisórias, emoji ou HUD cheio de controles.

## 3. FONTE DE VERDADE NO CÓDIGO
`app/src/experience/shots.ts`, `film-director.ts`, `scene/camera-rig.ts`, `ui/film.ts`, `scene/world.ts`, `scene/flow.ts`, `scene/stage.ts`, `ui/sections.ts`. Já há timeline, single director, inspect state, LOD/fallback. Não colocar 2 diretores dirigindo a mesma variável. Confirme estado do repositório em vez de presumir que os caminhos e commits continuam iguais.

## 4. GATES DE IMPLEMENTAÇÃO
**G0:** baseline, branch, testes, screenshots, bug reproduzido.
**G1:** corrigir artefatos BUG-01..04; fluxo automático e continuidade CC/CA local. Vídeos antes/depois.
**G2:** exploded module original em 1 instância, camadas corretas, retorno bit a bit coerente, forward/reverse e mobile.
**G3:** corredor rede/estrada até cidade e ativação por bairros; grafo AC, fluxo contínuo; casa real explorável.
**G4:** estádio e outras aplicações urbanas com modelagem reconhecível.
**G5:** farm/ground-mount/curral, animados e exploráveis.
**G6:** performance, reduced motion, no WebGL, testes, UI/copy final, replay e integração comercial.

**Não marcar um gate como concluído só porque escreveu MD, gerou screenshots estáticos ou criou placeholders.** Executar antes um corte vertical completo com assets proxy honestos, depois refinar materialidade/qualidade em cenas principais.

## 5. ENGENHARIA
Solar CC apenas antes do inversor; AC após o inversor e na rede; noite sem geração FV, salvo armazenamento explicitamente retratado. Iluminação urbana é uma narrativa da rede interligada, não promessa de que um galpão abastece toda a cidade. Simuladores ficam didáticos, sem dados empresariais inventados. Respeitar autorias e contratos comerciais.

## 6. QUALIDADE, DESEMPENHO, EVIDÊNCIA
Realismo com parcimônia: PBR, UV, sombras, composições, fauna/edificações coerentes, ruas e infraestrutura. A cena inteira não deve ficar viva na GPU simultaneamente: streaming de zonas, instancing, LOD, frustum culling, controles de DPR, GPU memory e fallback. Metas 60 FPS desktop e degradação elegante no mobile, mas medir de verdade.

Rode `npm test`, `npm run build` (após confirmar scripts), capturas desktop/mobile, reduced motion, retorno scroll, acesso por âncora, zoom. A cada entrega registrar SHA/branch, arquivos alterados, testes PASS/FAIL reais, evidência visual, bugs fechados, limitações e próximo P0. Atualizar LOGBOOK. Não publicar em produção sem autorização explícita.

## 7. ORDEM IMEDIATA
Comece AGORA: G0 e investigação BUG-01..04, com correção funcional verificável. Depois inicie G2. Não me devolva só uma roadmap. Execute, prove e preserve o código.
