import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';
import { LETTERING as L, WAREHOUSE as W, warehouseOccludes } from '../src/experience/hero-lettering-plan.ts';
import { createCameraRig, createPose } from '../src/scene/camera-rig.ts';
import { cameraBreath } from '../src/experience/network-effects.ts';

const rig = createCameraRig(); const pose = createPose();
const eyeAt = (T: number, asp: number) => { rig.sample(T, asp, pose); const b = cameraBreath(T); return [pose.eye.x + b[0], pose.eye.y + b[1], pose.eye.z + b[2]] as [number, number, number]; };
/** amostras da face visível do letreiro (linhas de altura relativa h ∈ [0,1]) na pose do quadro */
const samples = (T: number, rows: number[]) => { const p = letteringPose(heroFrameAt(T)); const w = L.width * p.scale, hgt = L.width * L.aspect * p.scale; const out: Array<[number, number, number]> = [];
  for (const r of rows) for (let i = 0; i <= 16; i++) out.push([L.centerX - w / 2 + (w * i) / 16, p.base + hgt * r, L.z]); return out; };
const ASPECTS = [['desktop 16:10', 1440 / 900], ['mobile 390×844', 390 / 844]] as const;

test('ZERO: página abre com o galpão, sem headline nem letreiro', () => {
  const h = heroFrameAt(0); assert.equal(h.first, 0); assert.equal(h.second, 0); assert.equal(h.note, 0); assert.equal(h.backdrop, 0);
  assert.equal(letteringPose(h).visible, false);
});
test('composição aprovada: copy PT e SOLAR ENERGY dividem o quadro apenas no clímax', () => {
  const a = heroFrameAt(.22), b = heroFrameAt(.45), c = heroFrameAt(.61), d = heroFrameAt(.80);
  assert.equal(a.first,0); assert.equal(a.second,0); assert.equal(a.backdrop,1); assert.ok(a.rise>0);
  assert.equal(b.first,0); assert.equal(b.second,0); assert.equal(b.note,0); assert.equal(b.rise,1);
  assert.ok(c.first>0); assert.equal(c.second,0); assert.equal(c.backdrop,1);
  assert.equal(d.first,1); assert.equal(d.second,1); assert.equal(d.note,1);
  assert.equal(d.backdrop,1); assert.equal(d.exit,1);
  assert.ok(heroFrameAt(.92).exit > .98);
  assert.ok(heroFrameAt(.95).exit < 1);
  assert.ok(heroFrameAt(.975).exit>0 && heroFrameAt(.975).exit<1);
  assert.equal(heroFrameAt(.993).exit,0);
});
test('letreiro nasce e termina TOTALMENTE oculto pelo volume real do galpão (sem clip-plane)', () => {
  for (const [label, asp] of ASPECTS) for (const T of [.108, .97]) {
    const eye = eyeAt(T, asp);
    for (const q of samples(T, [0, .5, 1])) assert.ok(q[1] <= 0 || warehouseOccludes(eye, q), `${label} T=${T} ponto ${q.map((v) => v.toFixed(1))} visível`);
  }
});
test('no pico, o galpão oculta a parte de baixo e a parte de cima fica legível acima da cobertura', () => {
  for (const [label, asp] of ASPECTS) {
    const T = .87, eye = eyeAt(T, asp);
    const low = samples(T, [0.05]).filter((q) => warehouseOccludes(eye, q)).length / 17;
    const top = samples(T, [0.95]).filter((q) => !warehouseOccludes(eye, q)).length / 17;
    assert.ok(low === 1, `${label}: base deve ficar atrás do telhado (${low})`); assert.ok(top === 1, `${label}: topo legível (${top})`);
  }
});
test('enquadramento: letreiro dentro da silhueta do galpão e da área segura (sem atravessar extremos)', () => {
  const cam = new THREE.PerspectiveCamera(30, 1, .3, 4000);
  for (const [label, asp] of ASPECTS) for (const T of [.8, .87, .93]) {
    rig.sample(T, asp, pose); const b = cameraBreath(T); cam.aspect = asp; cam.setFocalLength(pose.lens); cam.position.set(pose.eye.x + b[0], pose.eye.y + b[1], pose.eye.z + b[2]); cam.lookAt(pose.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const sx = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).project(cam).x * 0.5 + 0.5;
    const bx = [W.x0, W.office.x1].flatMap((x) => [W.z0, W.z1].map((z) => sx(x, 0, z))); const b0 = Math.min(...bx), b1 = Math.max(...bx);
    const p = letteringPose(heroFrameAt(T)); const w = L.width * p.scale;
    const t0 = sx(L.centerX - w / 2, p.base + L.width * L.aspect, L.z), t1 = sx(L.centerX + w / 2, p.base + L.width * L.aspect, L.z);
    assert.ok(t0 >= b0 && t1 <= b1, `${label} T=${T}: letreiro [${t0.toFixed(2)}..${t1.toFixed(2)}] fora do galpão [${b0.toFixed(2)}..${b1.toFixed(2)}]`);
    assert.ok(t0 > 0.05 && t1 < 0.95, `${label} T=${T}: fora da área segura`);
  }
});
test('largura proporcional ao galpão e plano paralelo ao eixo longo (base herda a perspectiva do telhado)', () => {
  assert.ok(L.width * L.scaleTo <= (W.x1 - W.x0) && L.width >= 0.85 * (W.x1 - W.x0), 'proporcional ao corpo do galpão');
  assert.ok(L.z < W.z0 && L.z > -25, 'logo atrás da parede norte, antes da faixa onde árvores podem nascer');
  assert.ok(!/#c6e99b|#ebf8d1|gradient/i.test(L.color) && L.fontWeight >= 400 && L.fontWeight <= 900, 'cor única, sem gradiente verde-amarelado');
});
test('subida e recolhimento monotônicos, escala discreta, determinístico e reversível', () => {
  let prev = -Infinity; for (let T = .74; T <= .86; T += .002) { const b = letteringPose(heroFrameAt(T)).base; assert.ok(b >= prev - 1e-9); prev = b; }
  prev = 1e9; for (let T = .895; T <= .968; T += .002) { const b = letteringPose(heroFrameAt(T)).base; assert.ok(b <= prev + 1e-9); prev = b; }
  for (const T of [0, .14, .43, .61, .77, .94, 1]) { assert.deepEqual(heroFrameAt(T), heroFrameAt(T)); for (const v of Object.values(heroFrameAt(T))) assert.ok(v >= 0 && v <= 1); }
  const s = letteringPose(heroFrameAt(.95)).scale; assert.ok(s >= L.scaleFrom && s <= L.scaleTo && L.scaleTo / L.scaleFrom < 1.1);
  assert.equal(heroFrameAt(.84).hollow, 0); assert.equal(heroFrameAt(.963).hollow, 0); // sem vazado: saída por oclusão arquitetônica
  assert.equal(heroFrameAt(1).backdrop, 0); assert.equal(heroFrameAt(1.05).backdrop, 0);
});
test('movimento reduzido: abertura limpa, headline estática após avançar, sem letreiro animado', () => {
  const before = heroFrameAt(0, true), after = heroFrameAt(.75, true);
  assert.equal(before.first, 0); assert.equal(before.backdrop, 0);
  assert.equal(after.first, 1); assert.equal(after.second, 1); assert.equal(after.note, 1); assert.equal(after.backdrop, 0); assert.equal(after.outline, 0);
});
