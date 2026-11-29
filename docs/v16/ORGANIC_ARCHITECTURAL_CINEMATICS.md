# SET77 SOLAR ENGINE V1.6 — ORGANIC ARCHITECTURAL CINEMATICS

## Problema real
O usuário rejeitou a V1.5 porque adicionou luz sobre as placas fotovoltaicas, quando a intervenção pedida era no lettering "SOLAR ENERGY". Também deseja mais tempo para contemplar o título e menos verde artificial. Planta/raízes são uma metáfora de sustentabilidade, não a fonte de eletricidade.

## Direção executada
1. Preservar galpão, câmera e demais capítulos; a primeira abertura continua completamente sem textos.
2. Aumentar o percurso físico do scroll no ato 0 em 50% (desktop: 210svh → 315svh, mobile: 170svh → 255svh), sem alterar duração do restante do filme.
3. Letreiro monumental em Manrope 700, marfim mineral #E6E4D8; detalhes vegetais internos em verde floresta #304C3D e sálvia #899C79. Sem verde-limão ou feixes no céu.
4. Raízes finíssimas, ramificações e brotos originais desenhados proceduralmente **dentro do contorno das letras**, recortados pela máscara da tipografia, em uma única textura construída após o carregamento da fonte. Nenhuma planta flutuante no galpão, sem alterar ativos do projeto.
5. A revelação da textura usa shader GLSL com uniforme uReveal determinado por scroll; sem animação automática por relógio e sem alocações por frame. Desaparece com a mudança da letra cheia para contorno e a retirada atrás da cobertura.
6. REMOVER os feixes extras incidentes da V1.5 no Hero (desligados do render loop e removidos da cena). Os circuitos didáticos e os demais módulos de captação fora do Hero continuam intactos.

## Critérios
- T=0: só arquitetura; sem lettering orgânico ou luz decorativa
- T≈0.81: título marfim sobe atrás do telhado, padrão orgânico começa a nascer **dentro das letras**
- T≈0.89: crescimento vegetal de linhas finas atinge o ápice, sem poluir a composição
- T≈0.93–0.97: texto passa ao vazado e volta para trás da cobertura; a textura desaparece
- T≥1: zero resíduo. Scroll inverso traz a mesma evolução em ordem contrária
- red. motion: sem partículas/raízes animadas
- QA: testes automatizados, TypeScript, Vite, inspeção em navegador WebGL, mobile e fallback, console sem falhas
- Não alegar FPS certificado em hardware real sem medição

## Proteção contra regressões
- Cor do H1 em português e o fluxo/roteiro da cidade não são alterados
- A geometria do lettering permanece nas coordenadas físicas validadas da V1.4, sem rotação artificial, clipping externo ou renderOrder 1000
- Nenhum asset externo/PNG novo, apenas material orgânico original de baixo custo.
