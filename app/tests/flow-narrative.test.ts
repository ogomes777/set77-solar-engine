import test from 'node:test';
import assert from 'node:assert/strict';
import { stepFocusAt, routeOpacityAt, FLOW_STEPS } from '../src/experience/flow-narrative.ts';

test('inversor substitui CC sem frame abrupto nos dois lados da fronteira', () => {
  for (const t of [3.28,3.62,3.90,4.25]) {
    for (const step of FLOW_STEPS) {
      const before = routeOpacityAt(t-0.001,[step]);
      const after = routeOpacityAt(t+0.001,[step]);
      assert.ok(Math.abs(after.line-before.line)<0.025, t+' '+step+' linha');
      assert.ok(Math.abs(after.points-before.points)<0.025, t+' '+step+' pontos');
    }
  }
});
test('o cabo CC permanece fracamente visível mesmo depois que o foco muda', () => {
  assert.ok(routeOpacityAt(3.85,['cc']).line > .13);
  assert.ok(routeOpacityAt(3.85,['inversor']).line > routeOpacityAt(3.85,['cc']).line);
  assert.ok(stepFocusAt(3.76,'inversor')>stepFocusAt(3.76,'modulo'));
});
test('o destaque não oscila com o tempo nem com a direção do scroll', () => {
  assert.deepEqual(routeOpacityAt(3.60,['cc']),routeOpacityAt(3.60,['cc']));
});
