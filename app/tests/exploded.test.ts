import test from 'node:test'; import assert from 'node:assert/strict';
import { explodeAt, LAYERS, STACK_ORDER, LIFT_M } from '../src/experience/exploded.ts';
import { createCameraRig, createPose } from '../src/scene/camera-rig.ts';
import { roofYAt, ROOF, flowAt, ACTS } from '../src/experience/shots.ts';

const zero = (p: number) => { const e = explodeAt(p); return e.lift === 0 && e.explode === 0 && e.frameSpread === 0 && Object.values(e.offsets).every((v) => v === 0) && !e.detached; };

test('módulo-herói: identidade exata (matriz original) antes de soltar e depois de encaixar', () => {
  for (const p of [0, 0.05, 0.12, 0.97, 0.99, 1]) assert.ok(zero(p), `p=${p}`);
  assert.ok(explodeAt(0.5).detached && explodeAt(0.69).explode === 1);
});
test('camadas na ordem física (vidro → encapsulante → células → encapsulante → filme traseiro → caixa de junção) em todo p', () => {
  assert.equal(LAYERS.length, 7);
  for (let p = 0; p <= 1; p += 0.005) {
    const o = explodeAt(p).offsets;
    for (let i = 1; i < STACK_ORDER.length; i++) assert.ok(o[STACK_ORDER[i - 1]] >= o[STACK_ORDER[i]], `p=${p.toFixed(3)} ${STACK_ORDER[i - 1]} vs ${STACK_ORDER[i]}`);
  }
});
test('reversível por construção: mesma pose para o mesmo p, ida ou volta; contínua (sem saltos)', () => {
  let prev = explodeAt(0);
  for (let p = 0.001; p <= 1; p += 0.001) {
    const a = explodeAt(p), b = explodeAt(p);
    assert.deepEqual(a, b);
    assert.ok(Math.abs(a.lift - prev.lift) < 0.02 && Math.abs(a.explode - prev.explode) < 0.02, `salto em p=${p.toFixed(3)}`);
    prev = a;
  }
  assert.ok(explodeAt(0.5).lift <= LIFT_M + 1e-9);
});
test('uma legenda por vez, só durante a abertura/pausa', () => {
  assert.equal(explodeAt(0.2).focus, null); assert.equal(explodeAt(0.8).focus, null);
  const seen = new Set<string>();
  for (let p = 0.4; p < 0.78; p += 0.005) { const e = explodeAt(p); seen.add(e.focus!); assert.ok(e.explode > 0.6, `legenda com camadas ainda fechadas p=${p}`); }
  assert.equal(seen.size, 7);
  // o plano de repouso do ato (reduced-motion/poster) mostra as células, com o módulo totalmente aberto
  const hold = ACTS.find((a) => a.id === 'celula')!.hold; const e = explodeAt(hold - 2);
  assert.equal(e.focus, 'cells'); assert.equal(e.explode, 1);
});
test('trilha da câmera nunca entra na cobertura (paisagem e retrato) — regressão BUG-01', () => {
  const rig = createCameraRig(); const pose = createPose();
  for (const asp of [16 / 9, 390 / 844]) for (let T = 0; T <= 8; T += 0.002) {
    rig.sample(T, asp, pose); const ry = roofYAt(pose.eye.x, pose.eye.z);
    if (ry !== null) assert.ok(pose.eye.y >= ry + ROOF.clearance - 1e-9, `T=${T.toFixed(3)} asp=${asp.toFixed(2)} y=${pose.eye.y.toFixed(2)} telha=${ry.toFixed(2)}`);
    assert.ok(pose.eye.y > 1.2, `abaixo do solo T=${T}`);
  }
});
test('fluxo aparece sozinho no trecho CC→CA (BUG-08) e some enquanto o módulo está aberto', () => {
  for (let T = 3.0; T < 4.9; T += 0.05) assert.ok(flowAt(T).visible, `T=${T}`);
  for (let T = 2.1; T < 2.95; T += 0.05) assert.ok(!flowAt(T).visible);
});
