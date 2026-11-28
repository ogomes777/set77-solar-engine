# 07 | ASSETS E PRODUÇÃO 3D PARA NÃO PARECER LOW POLY

## Arte/engenharia necessárias
- Coerência geométrica entre módulos, cobertura, vão, montantes, estrutura, eletrocalhas, conduítes, inversores, quadros, transformador (só se topologia exigir), estacionamento e paisagismo. Validação de engenharia antes da publicação.
- Painel típico: vidro com refração/reflexo contidos, textura de células, linhas de metalização, moldura anodizada, fixação plausível. Não usar detalhe elétrico em escala errada por estética.
- Construção: textura de telha/chapas, quinas com bevel plausível, roughness orientada, dirt maps discretas, imperfeições controladas, soleiras e sombra de contato. Evitar plástico liso e árvores arredondadas de jogo.
- Luz: HDRI/ambiente físico, key sun correlacionado à hora ilustrativa, área lights coerentes, tonemapping e white balance constantes. Nunca pintar valores de geração mudando apenas luminosidade.

## Pipeline Blender/Tripo (se necessário)
1. `Reference board` próprio/licenciado + planta e dimensões ilustrativas identificadas.
2. `Blockout`: lentes, orientação solar, escala, câmera e 3 posições principais.
3. `Topology pass`: modelar componentes com modularidade; instancing para centenas de painéis.
4. `Lookdev`: PBR com referências físicas; textura 1K/2K conforme proximidade, sem inventar 8K em objeto distante.
5. `LOD`: proximidade macro com detalhes; industrial distante com instâncias e atlas. Implementar meshes compartilhadas, occlusion e frustum culling.
6. `Export`: glTF/GLB, compressão meshopt/Draco quando compatível, KTX2/Basis para textura, normal/tangent consistentes, unidades em metros.
7. `QA`: glTF validado; tamanho, triângulos, draw calls, GPU e qualidade em mobile real. Atribuição/licença no manifest.

## Assets atuais
Os GLBs procedurais antigos V0.3 eram ponto de partida conceitual, não qualidade final. O `app/src/scene/world.ts` da V0.4 gera geometria procedural em Three. Preservar seus hotspots/instalação mas reconstruir ou aprimorar a aparência com pipeline acima, sem bloquear o primeiro paint.

## Gate de qualidade
Um único still do hero visto sem interface deve parecer imagem editorial de arquitetura energética. Se ainda parece diorama isométrico, foco em geometria, materiais, enquadramento e luz, não em animação. Não criar imagens falsas de projeto real.
