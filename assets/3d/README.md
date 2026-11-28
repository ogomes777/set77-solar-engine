# Original procedural GLB concept models V0.3

Quatro GLBs produzidos do zero via geração procedural, **não** extraídos de vídeos ou projetos de terceiros. São assets leves *low-poly* para o Claude integrar com R3F e substituir posteriormente por cenas fotorrealistas. **NÃO** são projetos elétricos/estruturais corretos nem representam um cliente real.

Modelos: `industrial_concept_v01.glb`, `residential_concept_v01.glb`, `utility_concept_v01.glb`, `carport_concept_v01.glb`. Malhas nomeadas para `module`, `roof`, `inverter`, `cabinet`, etc. Hotspots sugeridos estão em `manifest.json`; posições são conceituais e precisam ser testadas com conversão de eixo.

## Pipeline de uso
1. Abrir modelos em glTF/GLB viewer e inspecionar unidade/escala, PBR e orientação de eixo.
2. Converter módulos repetidos para instancing em tempo de execução quando relevante; reduzir draw calls.
3. Montar `<Canvas>` R3F sob carregamento diferido; manter poster/Canvas 2.5D para fallback.
4. Criar cena final por modelagem com dados autorizados e revisão especializada.

**Nota de precisão:** glTF normalmente usa Y-up, enquanto o gerador usa Z-up; validar conversão de eixo no visualizador antes de posicionar hotspots.
