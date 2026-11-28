# 06 | ARQUITETURA V0.4→V0.5: EVOLUIR SEM REWRITE

## Existente confirmado no GitHub
`app/` Vite + TypeScript + Three 0.187. `src/core/solar-engine.ts`, `catalog.ts`, `industrial-layout.ts`, `store.ts`, `time.ts`; `src/ui/sections.ts`, `explorer.ts`, `iso25d.ts`; `src/scene/stage.ts`, `world.ts`, `daylight.ts`, `flow.ts`, `textures.ts`, `hotspots.ts`; `src/styles/main.css`. Não mover esses módulos sem testes. `prototype/` = legado V0.3.

## Arquitetura alvo de mínimo impacto
```
app/src/experience/
  film-director.ts       // tempo e estados: film | inspect | configure; sem DOM
  shot-table.ts          // t0/t1/eye/target/fov/lookAt/lighting/dof e transições
  camera-rig.ts          // amostra interpolada da trilha; mobile lens composition
  world-transitions.ts   // match cuts/bridges/LOD/hidden swap
  narrative-cues.ts     // texto e ações por tempo, dados e a11y
app/src/scene/          // world, stage, daylight etc. existentes, adaptados
app/src/ui/             // DOM acessível que responde ao estado
```
Arquivos acima são **proposta**, ainda não existem. Claude deve confirmar layout real antes de criá-los.

## Contrato de câmera
```ts
export type ShotKey = {t:number; eye:[number,number,number]; target:[number,number,number]; fov:number; aperture?:number; lightPreset?:string};
export type FilmMode = 'film'|'inspect'|'configure';
export type FilmState = { t:number; mode:FilmMode; activeShot:string; selectedHotspot:string|null; quality:'high'|'balanced'|'lite' };
```
Derive `t` do progresso do container/ScrollTrigger ou scroll nativo, com suavização por deltaTime; não use `setState` de UI em cada frame. Pré-carregue próximo LOD. Câmera adapta ao aspect ratio (não escala imagem desktop no mobile). Manter campos textuais e CTAs no DOM semântico.

## Formas de transição
- Hero → explorer: MESMA cena e geometria, apenas outra pose de câmera, potência da luz e interface em modo inspeção.
- Macro: LOD/close shot de painel realista e mesmo rumo de câmera, se necessário passagens de máscara autorizadas por história.
- Flow: cabos visíveis/estudo técnico de medição e inversor com trilha causal.
- Configurador: filme estabiliza; painel de UI aparece em contraste acessível sem takeover permanente.
- Carport/EV e baterias: mudar ambiente em ato 05 com match cut intencional e rotulagem demonstrativa.

## Governança de dependências
Evitar migrar para Next/R3F/React apenas porque SIMFLY usa. Se houver razão medível, documentar custo, alternativa e regressão. Escolher uma única biblioteca de controle de scroll. Preferir render on demand no modo livre, lazy WebGL, poster para LCP e fallback 2.5D.
