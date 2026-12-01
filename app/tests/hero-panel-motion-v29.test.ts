import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroPanelMotionAt } from '../src/experience/hero-panel-motion.ts';
import { heroPanelFloatAt } from '../src/experience/hero-editorial.ts';

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');
const stage = read('../src/scene/stage.ts');

test('módulo volta exatamente à matriz base ao sair, sem resíduo físico', () => {
  for (const t of [0, 1.2, 3.5, 20]) {
    const p = heroPanelMotionAt(0, t);
    assert.equal(p.x, 0); assert.equal(p.y, 0); assert.equal(p.z, 0);
    assert.equal(p.pitch, 0); assert.equal(p.yaw, 0); assert.equal(p.roll, 0);
    assert.equal(p.scale, 1); assert.equal(p.frameGlow, 0); assert.equal(p.cellGlow, 0);
  }
  assert.equal(heroPanelFloatAt(0), 0);
  assert.equal(heroPanelFloatAt(1), 0);
});

test('placa ganha movimento real mesmo com o scroll parado', () => {
  const frames = Array.from({length: 49}, (_,i) => heroPanelMotionAt(1, i * .125));
  const span = (name: keyof (typeof frames)[number]) => {
    const data = frames.map(f => f[name]); return Math.max(...data) - Math.min(...data);
  };
  assert.ok(span('y') > .50, 'deslocamento vertical precisa ser perceptível');
  assert.ok(span('x') > .45, 'deriva lateral contínua');
  assert.ok(span('pitch') > .14, 'balanço em pitch');
  assert.ok(span('roll') > .12, 'balanço em roll');
  assert.ok(span('yaw') > .10, 'micro rotação em yaw');
  assert.ok(span('scale') > .16, 'pulsação da respiração');
  assert.ok(span('frameGlow') > .16, 'pulso luminoso na moldura');
  assert.ok(span('cellGlow') > .07, 'pulso das células');
});

test('sem descontrole: material técnico preservado, movimentos limitados e sem efeito fora do hero', () => {
  for (let i=0; i<=150; i++) {
    const t = i * .12;
    for (const amount of [0, .01, .2, .5, .9, 1, 2, -1, NaN]) {
      const p = heroPanelMotionAt(amount,t);
      for(const n of Object.values(p)) assert.ok(Number.isFinite(n));
      assert.ok(p.scale >= 1 && p.scale <= 3.23);
      assert.ok(Math.abs(p.y) <= 8.35);
      assert.ok(Math.abs(p.x) <= 11.8);
      assert.ok(Math.abs(p.roll) <= .25);
      assert.ok(p.frameGlow >= 0 && p.frameGlow <= .36);
      assert.ok(p.cellGlow >= 0 && p.cellGlow <= .16);
    }
  }
  assert.match(stage, /if \(\(heroPose\?\.detached \|\| heroPreviewLift > \.001\) && mode === 'film' && !reducedMotion\)/);
  assert.match(stage, /if \(next <=|heroPreviewLift = next;/);
  assert.ok(stage.includes('setHeroPreviewLift(value: number)'));
  assert.ok(stage.includes('applyHeroModulePose(now)'));
  assert.ok(!stage.includes('cloneHeroModule'));
});

test('movimento respeita scroll e reduced-motion, sem desmontagem antecipada', () => {
  for (const t of [.2, .5, .75, .9]) {
    assert.ok(heroPanelFloatAt(t)>0);
    assert.equal(heroPanelFloatAt(t,true),0);
  }
  assert.equal(heroPanelFloatAt(.1),0);
  assert.equal(heroPanelFloatAt(.995),0);
  assert.ok(stage.includes("for (const [k, obj] of Object.entries(h.layers))"));
  assert.match(stage, /cells\.clearcoatRoughness/);
  assert.match(stage, /cells\.envMapIntensity/);
});
