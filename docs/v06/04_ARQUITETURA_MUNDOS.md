# WORLD GRAPH, ORIGEM FLUTUANTE E ARQUITETURA DE CENA

## Estratégia de renderização
Não construir uma cidade inteira num único `world.ts` monolítico nem manter 100 mil objetos na GPU. Separar `industrial`, `corridor`, `city`, `stadium`, `residential`, `agro`, `barn` como `WorldZone`s leves com preload planejado e troca suave. O observador deve perceber continuidade; a GPU não precisa desenhar tudo ao mesmo tempo.

Contrato conceitual:
```ts
interface WorldZone {
 id: string;
 originWorld: [number, number, number];
 preload(signal: AbortSignal): Promise<void>;
 enter(ctx: {quality: QualityTier}): void;
 update(ctx: {storyT: number; elapsed: number; motion: MotionMode}): void;
 exit(): void;
 dispose(): void;
 anchors: Record<string, [number,number,number]>;
}
interface FilmLocation { zone: string; anchor: string; camera: CameraPose; }
```

## Sem emendas visuais, sem megacena
Transições por elementos diegéticos: borda de painel → superfície/circuito; eletrocalha → tubulação subterrânea; fio de distribuição → poste urbano; pano de fundo urbano → cidade; rede na estrada → linha rural. Permitir cortes apenas quando escondidos por objeto, túnel, flash natural de luz ou mudanças de foco; não usar tela preta genérica.

## Spatial scale
Mundo industrial em metros; corredor de distribuição 200–1.000 m visuais; cidade com LOD e instancing; agro com área em hectares ilustrativos. Usar coordenadas locais por zona; em viagens longas, `floating origin` ou cena substituta de continuidade para evitar jitter de ponto flutuante. Não acrescentar objetos gigantes fora do frustum com shadow maps custosos.

## Geometria realista
- Galpão: telhas, cumeeira, rufos, portas, aberturas, calhas, pilares, tráfego industrial moderado.
- Módulos: vidrio/laminado, frame, células realistas, grampos e trilhos separados.
- Cidade: quadras, ruas, postes/alimentadores, telhados distinguíveis, estádio com gramado arquibancadas e refletores.
- Casa: telhado inclinado, portas, janelas, caixa de entrada, quadro e cargas representados.
- Agro: placas em solo com estrutura de suporte/fundação e manutenção, plantio diferente de gramado urbano.
- Curral: piquetes/cercas, comedouros, bretes, cobertura, ventilação e gado reconhecível; não inventar sombra agrícola crível sem conferir.

## Render budget
LOD por distância, InstancedMesh para repetidos, atlas PBR, lightmaps quando fizer sentido, sombras concentradas no ambiente atual, post-process econômico, orientação retrato encenada e não crop. Texturas 4K só para objetos macro justificados, sem carregar simultaneamente todas no mobile.
