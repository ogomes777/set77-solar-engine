# GATES DE QUALIDADE — NÃO ACEITAR “FICOU BONITO” COMO TESTE

**G0 Código e fonte:** branch preservada, testes existentes executados, assets licenciados, referências privadas isoladas, baseline registrado.

**G1 Continuidade industrial:** screenshot/film de telhado sem flicker no left side, energia animada visível no ato, contorno de cabos e parede coerente, nada atravessando geometria.

**G2 Exploded module:** fase 0/0.25/0.5/0.75/1 e reverse, transform original restaurado, 6 camadas corretas, clamping sem jitter. No mobile labels legíveis, no hover-only.

**G3 Rede/cidade:** efeito alcança entrada da cidade, 15+ segmentos de rota ou topologia equivalente configurada (quantidade ilustrativa), a cidade começa desaturada e muda por grafo, cada bairro acionável por input, o efeito narrativo não depende de botão. Night ≠ PV generated.

**G4 Estádio/casa:** cidade reconhecível, estádio com arquibancadas/campo/telhado, casa claramente residencial; inspeção dos objetos reais e retorno ao mesmo ponto de filme.

**G5 Rural:** fazenda com plantio, usina sobre solo e curral funcional reconhecível com cobertura FV; inspeção em ambos, transição por estrada.

**G6 Prova:** 1440x900, 390x844, 360x780 e tablet; teclado, touch, reduced motion, sem WebGL; QA unitário+E2E+tipo+build; CLS, long tasks, WebGL memory; bug matrix com vídeos antes/depois.

## Alvos de desempenho, não resultados declarados
Meta 60 FPS em desktop referência e experiência estável por tier no mobile; degradação elegante por qualidade sem perder conteúdo, medir FPS real, tempo de compilação shader e custo GPU. Não prometer 60 FPS não medidos. Limitar draw calls, triângulos, sombras, resolução, efeitos. Limitar memoria WebGL, verificar dispose a cada troca de zona e 10 visitas.

## Acessibilidade
CTA HTML sem WebGL, skip link, foco visível, Ctrl+scroll não sequestrado, teclado, Escape, reduced motion e alternativa não WebGL. Nenhum conteúdo desaparece ao desligar JS.
