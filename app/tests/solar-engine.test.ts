import test from 'node:test'; import assert from 'node:assert/strict';
import { MODES, MODE_IDS, powerFromRange, rangeFromPower, estimateSolar, formatNumber, kWpForMonthlyConsumption, snapPower, MODULE_GEOMETRY, FLOW_ORDER, ENERGY_FLOW } from '../src/core/solar-engine.ts';

// — Portados 1:1 de prototype/tests/solar-engine.test.mjs —
test('todos os cenários com defaults nos limites', () => { for (const name of MODE_IDS) { const m = MODES[name]; assert.ok(m.default >= m.min && m.default <= m.max); assert.ok(powerFromRange(name, rangeFromPower(name, m.default)) >= m.min); } });
test('estimativa reproduz relação entre potência e energia', () => { const a = estimateSolar(10); const b = estimateSolar(20); assert.equal(b.yearlyKWh, 2 * a.yearlyKWh); assert.equal(a.yearlyKWh, 10 * 4.7 * 365 * .78); assert.equal(a.panelCount, 18); assert.equal(a.status, 'illustrative-only'); });
test('rejeita inputs inválidos', () => { for (const bad of [0, -5, NaN, Infinity]) assert.throws(() => estimateSolar(bad)); assert.throws(() => estimateSolar(10, { performanceRatio: 1.5 })); assert.throws(() => powerFromRange('inexistente' as never, 50)); });
test('format pt-BR', () => { assert.equal(formatNumber(12345), '12.345'); });

// — Novos V0.4 —
test('inversa didática consumo→kWp é coerente com a regra direta', () => {
  const kwp = kWpForMonthlyConsumption(1000);
  assert.ok(Math.abs(estimateSolar(kwp).monthlyKWhAverage - 1000) < 1e-9);
  assert.ok(Math.abs(kwp - (12000 / (4.7 * 365 * .78))) < 1e-12);
  for (const bad of [0, -1, NaN, Infinity, 9e9]) assert.throws(() => kWpForMonthlyConsumption(bad));
});
test('snapPower respeita limites e passo de cada modo', () => {
  assert.equal(snapPower('industrial', 10), 50); assert.equal(snapPower('industrial', 9999), 800); assert.equal(snapPower('industrial', 283), 280);
  assert.equal(snapPower('residencial', 7.3), 7.5);
});
test('área de módulos é aritmética explícita sobre geometria declarada', () => {
  const e = estimateSolar(5.8); // 10 módulos de 580 Wp
  assert.equal(e.panelCount, 10);
  assert.ok(Math.abs(e.moduleAreaM2 - 10 * MODULE_GEOMETRY.lengthM * MODULE_GEOMETRY.widthM) < 1e-9);
});
test('fluxo de energia segue a ordem física sol→módulo→CC→inversor→consumo', () => {
  assert.deepEqual(FLOW_ORDER, ['sol', 'modulo', 'cc', 'inversor', 'consumo']);
  for (const k of FLOW_ORDER) assert.ok(ENERGY_FLOW[k].title && ENERGY_FLOW[k].description);
  assert.match(ENERGY_FLOW.inversor.tag, /CC → CA/);
});
