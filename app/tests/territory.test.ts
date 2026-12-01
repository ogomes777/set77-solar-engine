import test from 'node:test'; import assert from 'node:assert/strict';
import { CITY, AGRO, SUBSTATION, STADIUM, CARPORT, HOUSE, PLANT, BARN, PADDOCK, ROAD, ZONES, flatMask, treeBlocked, cityOrder, cityLife, cityWaveAt, cityClearance, mainLineXs, ruralLineXs, zoneForT, inRect } from '../src/experience/territory-plan.ts';
import { createCameraRig, createPose } from '../src/scene/camera-rig.ts';
import { HOTSPOTS, hotspotsForZone } from '../src/scene/hotspots.ts';

test('mundo único: galpão → linha → subestação → cidade → linha rural → campo, sem sobreposição', () => {
  const xs = mainLineXs(); assert.equal(xs[0], -56); assert.ok(xs.at(-1)! >= SUBSTATION.x + 10 && xs.at(-1)! - SUBSTATION.x < 60, 'linha principal termina na subestação (BUG-07)');
  const rx = ruralLineXs(); assert.ok(rx[0] < SUBSTATION.x && rx.at(-1)! < CITY.x0 && rx.at(-1)! <= PLANT.x1, 'linha rural atravessa a cidade e chega ao campo');
  assert.ok(CITY.x1 < SUBSTATION.x && AGRO.x1 < CITY.x0, 'zonas em sequência ao longo da via');
  for (const r of [STADIUM, CARPORT, HOUSE]) assert.ok(inRect(r.x, r.z, CITY), 'estádio, carport e casa ficam na cidade');
  assert.ok(inRect(BARN.x, BARN.z, PADDOCK) && inRect(BARN.x, BARN.z, AGRO), 'curral dentro do piquete, no campo');
  assert.ok(PLANT.z1 < ROAD.z0 && PADDOCK.z0 > ROAD.z1, 'usina ao norte e curral ao sul da via');
});
test('terreno plano nas zonas construídas e na faixa da via; sem mata dentro delas', () => {
  for (const [x, z] of [[-560, 0], [-649, -118], [-980, -120], [-955, 112], [SUBSTATION.x, SUBSTATION.z], [-200, 46], [-800, 46]]) { assert.equal(flatMask(x, z), 1, `${x},${z}`); assert.ok(x > -300 || treeBlocked(x, z) || Math.abs(z - 46) < 10); }
  assert.ok(flatMask(400, -600) < 0.05, 'relevo livre longe das zonas');
});
test('onda da cidade parte da subestação, é monotônica e reversível com o scroll', () => {
  assert.ok(cityOrder(SUBSTATION.x - 20, SUBSTATION.z) < cityOrder(STADIUM.x, STADIUM.z));
  assert.equal(cityWaveAt(4.9), 0); assert.equal(cityWaveAt(6.0), 1);
  let prev = -1; for (let T = 4; T <= 8; T += 0.01) { const w = cityWaveAt(T); assert.ok(w >= prev - 1e-12); prev = w; }
  assert.equal(cityLife(0.5, 0), 0); assert.equal(cityLife(0.9, 1), 1);
});
test('trajetória crua da câmera nunca atravessa prédios da cidade (paisagem e retrato)', () => {
  const rig = createCameraRig(); const pose = createPose();
  for (const asp of [16 / 9, 390 / 844]) for (let T = 4; T <= 8; T += 0.002) {
    rig.sample(T, asp, pose, true); const c = cityClearance(pose.eye.x, pose.eye.z);
    assert.ok(pose.eye.y >= c - 0.5, `T=${T.toFixed(3)} asp=${asp.toFixed(2)} eye=${pose.eye.toArray().map((v) => v.toFixed(1))} folga=${c}`);
  }
});
test('cada zona explorável tem hotspots, câmera inicial e limites coerentes', () => {
  for (const z of Object.values(ZONES)) {
    assert.ok(hotspotsForZone(z.id).length >= 3, z.id); assert.ok(z.minDist < z.maxDist);
    const d = Math.hypot(z.view.pos[0] - z.view.target[0], z.view.pos[1] - z.view.target[1], z.view.pos[2] - z.view.target[2]); assert.ok(d >= z.minDist && d <= z.maxDist, `${z.id} distância ${d.toFixed(0)}`);
  }
  assert.equal(new Set(HOTSPOTS.map((h) => h.id)).size, HOTSPOTS.length);
  for (const h of HOTSPOTS) assert.ok(!/\d+\s?(kWh|MWh|R\$|%)/.test(h.body), `sem número de resultado inventado: ${h.id}`);
  assert.equal(zoneForT(3.5), 'industrial'); assert.equal(zoneForT(5.35), 'casa'); assert.equal(zoneForT(5.6), 'estadio'); assert.equal(zoneForT(6.49), 'curral'); assert.equal(zoneForT(6.78),'aeroporto'); assert.equal(zoneForT(6.94),'porto');
});
