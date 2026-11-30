import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGHT_BEACONS } from '../src/scene/light-beacons.ts';
import { HOTSPOTS } from '../src/scene/hotspots.ts';
import { ZONES } from '../src/experience/territory-plan.ts';

test('cada região interativa tem farol próprio ligado a um hotspot 3D verdadeiro', () => {
  const expected = Object.keys(ZONES).sort();
  const actual = [...new Set(LIGHT_BEACONS.map((b) => b.zone))].sort();
  assert.deepEqual(actual, expected, 'nenhuma das sete zonas fica sem farol');
  assert.equal(new Set(LIGHT_BEACONS.map((b) => b.id)).size, LIGHT_BEACONS.length, 'IDs únicos');
  for (const b of LIGHT_BEACONS) {
    assert.ok(HOTSPOTS.some((hs) => hs.id === b.anchor && hs.zone === b.zone), `âncora de inspeção existente: ${b.id}`);
    assert.ok(b.from >= 0 && b.to <= 8 && b.from < b.to, `janela de filme válida: ${b.id}`);
    assert.ok(b.lift > 0 && b.label.trim(), `lâmpada acima da geometria, com nome acessível: ${b.id}`);
    if (b.focus) assert.ok(HOTSPOTS.some((hs) => hs.id === b.focus && hs.zone === b.zone), `foco verdadeiro: ${b.id}`);
  }
});
test('lâmpadas também cobrem recarga elétrica, BESS e mansão', () => {
  for (const id of ['mansao', 'empresa', 'futebol', 'estacionamento', 'posto', 'recarga', 'recarga_posto', 'usina', 'baterias', 'curral']) {
    assert.ok(LIGHT_BEACONS.some((b) => b.id === id), id);
  }
  assert.equal(ZONES.casa.label, 'Mansão solar');
  assert.equal(LIGHT_BEACONS.find((b) => b.id === 'baterias')?.zone, 'usina', 'bateria é representada onde de fato está modelada');
});
