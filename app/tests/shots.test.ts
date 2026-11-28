import test from 'node:test'; import assert from 'node:assert/strict';
import { ACTS, SHOTS, LIGHT_CUES, FLOW_CUES, FILM_END, fovForLens, keysFor, segmentAt, hourAt, flowAt, actAt, veilAt, lensAt, modulesFollowStateAt } from '../src/experience/shots.ts';
import { FLOW_ORDER } from '../src/core/solar-engine.ts';

test('8 atos contínuos, holds dentro do próprio ato', () => {
  assert.equal(ACTS.length, 8); assert.equal(FILM_END, 8);
  ACTS.forEach((a, i) => { assert.equal(a.index, i); assert.ok(a.hold >= i && a.hold < i + 1, a.id); assert.ok(a.title.length > 8 && a.title.length < 48); });
});
test('shot table: T estritamente crescente, cobre 0..8 e cada ato tem ao menos uma chave', () => {
  for (let i = 1; i < SHOTS.length; i++) assert.ok(SHOTS[i].T > SHOTS[i - 1].T, `T ${SHOTS[i].T}`);
  assert.equal(SHOTS[0].T, 0); assert.equal(SHOTS[SHOTS.length - 1].T, 8);
  for (let a = 0; a < 8; a++) assert.ok(SHOTS.some((k) => k.T >= a && k.T < a + 1), `ato ${a}`);
});
test('lentes plausíveis (18–120 mm) e câmera nunca abaixo do solo', () => {
  for (const asp of [16 / 9, 390 / 844]) for (const k of keysFor(asp)) { assert.ok(k.lens >= 18 && k.lens <= 120); assert.ok(k.eye[1] > 0.5, `eye y ${k.eye}`); }
});
test('fovForLens segue a regra de setFocalLength (filme de 35 mm na maior dimensão)', () => {
  assert.ok(Math.abs(fovForLens(35, 1) - 53.13) < 0.05);
  assert.ok(fovForLens(28, 390 / 844) > fovForLens(28, 16 / 9));
  assert.throws(() => fovForLens(0, 1));
});
test('segmentAt é contínuo e monotônico em u', () => {
  let prev = -1; for (let T = 0; T <= 8; T += 0.01) { const { u } = segmentAt(T); assert.ok(u >= prev - 1e-9); prev = u; }
  assert.equal(segmentAt(-5).u, 0); assert.equal(segmentAt(99).u, 1);
  assert.ok(Math.abs(lensAt(2.69, 16 / 9) - 38) < 1e-9);
});
test('luz cenográfica: tarde no galpão, noite na cidade, manhã no campo (relógio 0–24, contínuo)', () => {
  for (let T = 0; T <= 5.0; T += 0.05) { const h = hourAt(T); assert.ok(h >= 16 && h <= 17.5, `T=${T} h=${h}`); } // geração FV visível: sol alto o bastante
  assert.ok(hourAt(5.9) > 18.5, 'cidade acende já de noite'); assert.ok(hourAt(6.0) >= 19 || hourAt(6.0) < 5.5, 'noite atravessada no voo');
  for (let T = 6.2; T <= 8; T += 0.05) { const h = hourAt(T); assert.ok(h >= 5.5 && h <= 9.5, `campo de manhã T=${T} h=${h}`); }
  for (let T = 0; T <= 8; T += 0.01) { const h = hourAt(T); assert.ok(h >= 0 && h < 24); }
  assert.equal(hourAt(0), LIGHT_CUES[0].hour);
});
test('fluxo do ato 03 segue a ordem física módulo → CC → inversor → consumo', () => {
  const order = FLOW_CUES.map((c) => c.step);
  assert.deepEqual(order, FLOW_ORDER.slice(1));
  for (let i = 1; i < FLOW_CUES.length; i++) assert.equal(FLOW_CUES[i].T0, FLOW_CUES[i - 1].T1);
  assert.deepEqual(flowAt(1), { visible: false, step: null }); assert.equal(flowAt(3.7).step, 'inversor');
  assert.equal(flowAt(4.6).visible, true); assert.equal(flowAt(2.5).visible, false); // automático, sem clique; oculto durante a explosão
  assert.equal(flowAt(5.5).visible, true); assert.equal(flowAt(6.6).visible, true); assert.equal(flowAt(7.5).visible, false); // rede, cidade e campo
});
test('filme legível sem véu até o epílogo; módulos seguem o estado só na estação de decisão', () => {
  for (let T = 0; T < 7.0; T += 0.05) assert.equal(veilAt(T), 0);
  assert.ok(veilAt(7.6) > 0.4); assert.equal(actAt(6.5).id, 'campo'); assert.equal(actAt(7.5).id, 'decidir');
  assert.ok(modulesFollowStateAt(7.5)); assert.ok(!modulesFollowStateAt(2.5)); assert.ok(!modulesFollowStateAt(5.5));
});
