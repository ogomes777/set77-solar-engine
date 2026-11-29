import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroFrameAt, heroPanelFloatAt, letteringPose } from '../src/experience/hero-editorial.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const stage=read('../src/scene/stage.ts');
const film=read('../src/ui/film.ts');
const backtype=read('../src/scene/hero-backtype.ts');
const css=read('../src/styles/main.css');
const html=read('../index.html');

test('abertura limpa, SOLAR ENERGY primeiro e copy surge depois de longa permanência',()=>{
  const blank=heroFrameAt(0), title=heroFrameAt(.42), copy=heroFrameAt(.68), together=heroFrameAt(.84);
  assert.equal(blank.backdrop,0); assert.equal(blank.first,0);
  assert.equal(title.backdrop,1); assert.equal(title.rise,1);
  assert.equal(title.first,0); assert.equal(title.second,0); assert.equal(title.note,0);
  assert.ok(copy.first>0); assert.ok(copy.second>0);
  assert.equal(together.first,1); assert.equal(together.second,1); assert.equal(together.note,1);
  assert.equal(together.backdrop,1);
  assert.equal(letteringPose(heroFrameAt(.996)).visible,false);
});

test('único módulo sobe junto ao letreiro, paira e some com ele antes do capítulo seguinte',()=>{
  for(const T of [0,.10,.995,1,1.52,2,2.25])assert.equal(heroPanelFloatAt(T),0);
  for(const T of [.18,.27,.43,.69,.91])assert.ok(heroPanelFloatAt(T)>0);
  assert.ok(heroPanelFloatAt(.305)>.99);
  assert.ok(heroPanelFloatAt(.90)>.99);
  assert.ok(heroPanelFloatAt(.945)>0 && heroPanelFloatAt(.945)<1);
  assert.ok(heroPanelFloatAt(.975)<heroPanelFloatAt(.945));
  // Mesmo envelope do letreiro, antes da entrada da primeira linha.
  assert.ok(heroFrameAt(.3).backdrop>0);
  assert.equal(heroFrameAt(.3).first,0);
  for(let i=0;i<=200;i++){
    const T=i/100;
    const x=heroPanelFloatAt(T);
    assert.ok(x>=0&&x<=1);
    assert.equal(x,heroPanelFloatAt(T));
  }
  assert.ok(film.includes('stage.setHeroPreviewLift(heroPanelFloatAt('));
  assert.ok(stage.includes('const h = world.macro;'));
  assert.ok(stage.includes('h.lifter.position.set(motion.x'));
  assert.ok(stage.includes('h.lifter.scale.setScalar(motion.scale'));
  assert.ok(stage.includes('h.lifter.rotation.set(motion.pitch, motion.yaw, motion.roll'));
  assert.ok(stage.includes('for (const [k, obj] of Object.entries(h.layers))'));
  assert.ok(stage.includes('heroPanelMotionAt(v, (now - t0) / 1000, heroPointerValue.x, heroPointerValue.y)'));
  assert.ok(stage.includes('cells.clearcoatRoughness ='));
  assert.ok(stage.includes('cells.envMapIntensity ='));

  assert.ok(!stage.includes('cloneHeroModule'));
});

test('mesma placa não desmonta na abertura e respeita reduced-motion',()=>{
  for(const T of [0,.88,.96,1.1,1.5,2])assert.equal(heroPanelFloatAt(T,true),0);
  assert.ok(stage.includes('setExplode(p: number)'));
  assert.ok(stage.includes('setHeroPreviewLift(value: number)'));
  assert.match(stage,/if \(h\.cable\) h\.cable\.visible = !pose\.detached && heroPreviewLift < \.005/);
});

test('textura 3D mais nítida e gradiente vivo sem trocar o cenário por imagem',()=>{
  assert.match(backtype,/drawLettering\(px: number, maxTextureSize: number\)/);
  assert.match(backtype,/maxTextureSize \/ Math\.max\(w, h\)/);
  assert.match(stage,/createHeroBacktype\(quality === 'high' \? 1000 : 680/);
  assert.match(backtype,/tex\.anisotropy = 16/);
  assert.match(css,/#ffe000/i);
  assert.match(css,/font-family: 'Inter'/);
  assert.match(html,/family=Inter:wght@900/);
  assert.ok(!html.includes('data-reference-climax'));
  assert.ok(!html.includes('solar-hero-reference.jpg'));
  assert.match(html,/class="hero-energy-word story-glow" data-text="energia" data-glow="energia"/);
  assert.match(css,/\.act-0 \.hero-energy-word \{/);
  assert.match(css,/\.hero-energy-word::after/);
  assert.match(css,/background-position: var\(--energy-glow-x, 100%\)/);
  assert.match(film,/--energy-glow-x/);
  assert.match(film,/--energy-glow-visible/);
});
