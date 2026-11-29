import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lightAt } from '../src/scene/daylight.ts';

const read=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8');
const backtype=read('../src/scene/hero-backtype.ts');
const stage=read('../src/scene/stage.ts');
const world=read('../src/scene/world.ts');
const html=read('../index.html');

test('hero recebe direção de arte no horário real da sequência inicial', () => {
  const now=lightAt(16.6);
  assert.ok(now.top.r<.2 && now.top.g<.2,'azul-ardósia escuro no topo');
  assert.ok(now.horizon.r>now.horizon.b,'horizonte quente de golden hour');
  assert.ok(now.exposure<.65,'exposição controlada');
});
test('SOLAR ENERGY é um volume WebGL real com sombra, bisel e reflexo procedural',()=>{
  assert.match(backtype,/solar_energy_letter_depth/);
  assert.match(backtype,/edge\.geometry = mesh\.geometry/);
  assert.ok(!backtype.includes("'#4a302a'"));
  assert.match(backtype,/solar_energy_worldspace_sun_glint/);
  assert.match(backtype,/new THREE\.ShaderMaterial/);
  assert.match(backtype,/depthTest: true/);
  assert.match(backtype,/g\.strokeText/);
  assert.match(backtype,/solarFlare\.visible =/);
  assert.ok(!html.includes('data-reference-climax'));
  assert.ok(!html.includes('solar-hero-reference.jpg'));
});
test('materiais do galpão refletem fisicamente e copa permanece integrada ao mundo',()=>{
  assert.match(world,/envMapIntensity: 2\.25/);
  assert.match(world,/new THREE\.IcosahedronGeometry\([\s\S]*?hi \? 2 : 1/);
  assert.match(world,/const leaf = std\(/);
  assert.match(stage,/renderer\.toneMappingExposure = L\.exposure \* 1\.55 \* \(1 - \.16 \* k\)/);
  assert.match(stage,/mix\(3\.25, 11\.0, heroMood\)/);
});
