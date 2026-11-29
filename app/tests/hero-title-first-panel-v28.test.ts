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
  assert.equal(letteringPose(heroFrameAt(.975)).visible,false);
});

test('único módulo sobe inteiro na saída, paira no capítulo seguinte e volta antes da desmontagem',()=>{
  for(const T of [0,.5,.84,1.52,2,2.25])assert.equal(heroPanelFloatAt(T),0);
  assert.ok(heroPanelFloatAt(.96)>0);
  assert.ok(heroPanelFloatAt(1.11)>.98);
  assert.ok(heroPanelFloatAt(1.35)>0);
  for(let i=0;i<=200;i++){
    const T=i/100;
    const x=heroPanelFloatAt(T);
    assert.ok(x>=0&&x<=1);
    assert.equal(x,heroPanelFloatAt(T));
  }
  assert.ok(film.includes('stage.setHeroPreviewLift(heroPanelFloatAt('));
  assert.ok(stage.includes('const h = world.macro;'));
  assert.ok(stage.includes('h.lifter.position.y = (heroPose?.lift ?? 0) + next * 4.6'));
  assert.ok(stage.includes('h.lifter.position.x = -6.0 * next'));
  assert.ok(stage.includes('for (const [k, obj] of Object.entries(h.layers))'));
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
});
