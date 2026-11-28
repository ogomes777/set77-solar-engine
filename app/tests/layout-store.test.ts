import test from 'node:test'; import assert from 'node:assert/strict';
import { computeRooftopLayout, modulesShownFor, INDUSTRIAL_SPEC } from '../src/core/industrial-layout.ts';
import { MODULE_GEOMETRY, estimateSolar } from '../src/core/solar-engine.ts';
import { createStore } from '../src/core/store.ts';

const L = computeRooftopLayout();
test('layout industrial: contagem determinística e potência por aritmética explícita', () => {
  assert.equal(L.columnsPerBlock, 14);
  assert.equal(L.modules.length, 2 * 3 * 4 * 14); // 336
  assert.equal(L.strings, 24);
  assert.ok(Math.abs(L.modules.length * 580 / 1000 - 194.88) < 1e-9);
});
test('layout industrial: módulos dentro da cobertura com recuos e sem sobreposição', () => {
  const s = INDUSTRIAL_SPEC, w = MODULE_GEOMETRY.widthM;
  for (const m of L.modules) {
    assert.ok(m.x - w / 2 >= -s.lengthM / 2 + s.edgeSetbackM - 1e-9 && m.x + w / 2 <= s.lengthM / 2 - s.edgeSetbackM + 1e-9);
    assert.ok(Math.abs(m.z) < s.widthM / 2 && m.y > s.eaveHeightM && m.y <= s.eaveHeightM + L.ridgeHeightM);
  }
  const key = new Set(L.modules.map((m) => `${m.slope}${m.block}${m.row}${m.col}`)); assert.equal(key.size, L.modules.length);
  // corredores entre blocos ≥ walkway
  const n = L.blockBounds.filter((b) => b.slope === 'N');
  for (let i = 1; i < n.length; i++) assert.ok(n[i].x0 - n[i - 1].x1 >= s.walkwayM - 1e-9);
});
test('layout industrial: água norte preenchida primeiro, 4 inversores com strings distribuídas', () => {
  assert.ok(L.modules.slice(0, 168).every((m) => m.slope === 'N' && m.z < 0));
  const inv = new Set(L.modules.map((m) => m.inverter)); assert.equal(inv.size, 4);
});
test('módulos exibidos acompanham a potência e sinalizam excedente', () => {
  const p = estimateSolar(280).panelCount; // 483 > 336
  assert.deepEqual(modulesShownFor(p, L), { shown: 336, exceeds: true, occupancy: 1 });
  const q = modulesShownFor(estimateSolar(100).panelCount, L); assert.equal(q.shown, 173); assert.equal(q.exceeds, false);
});
test('store: troca de modo redefine potência padrão e normaliza passo', () => {
  const st = createStore(); const seen: string[][] = []; st.subscribe((_, c) => seen.push([...c]));
  st.set({ mode: 'residencial' }); assert.equal(st.get().capacityKWp, 12);
  st.set({ capacityKWp: 7.3 }); assert.equal(st.get().capacityKWp, 7.5);
  st.set({ capacityKWp: 7.5 }); assert.equal(seen.length, 2); // sem notificação redundante
});
