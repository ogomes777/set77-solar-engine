import test from 'node:test';
import assert from 'node:assert/strict';
import { conduitEnvelope, urbanBurstEnvelope, districtActivation, cameraBreath } from '../src/experience/network-effects.ts';
test('passagem audiovisual surge e se dissipa sem salto', () => {
  assert.equal(conduitEnvelope(3.9), 0);
  assert.ok(conduitEnvelope(4.57) > 0.5);
  assert.ok(conduitEnvelope(5.2) > 0);
  assert.equal(conduitEnvelope(5.42), 0);
});
test('onda urbana é temporal, progressiva e reversível', () => {
  assert.equal(urbanBurstEnvelope(4.9), 0);
  assert.ok(urbanBurstEnvelope(5.6) > 0);
  assert.equal(urbanBurstEnvelope(6.2), 0);
  assert.ok(districtActivation(5.45, 0) > districtActivation(5.45, 1));
  assert.equal(districtActivation(5.8, 0.1), districtActivation(5.8, 0.1));
});
test('micro-inércia é determinística e restrita ao percurso', () => {
  assert.deepEqual(cameraBreath(3.5), [0, 0, 0]);
  assert.deepEqual(cameraBreath(4.55), cameraBreath(4.55));
  assert.ok(cameraBreath(4.55).every((v) => Math.abs(v) < 0.20));
});
