import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';

const source=(relative:string)=>readFileSync(new URL(relative,import.meta.url),'utf8');
const css=source('../src/styles/main.css');
const reveal=(css.split('SET77 HERO V2.3 | CONTRAPONTOS EM MOVIMENTO')[1] ?? '').split('V2.4 | SOLAR CINEMATIC POSTER')[0];
const shader=source('../src/scene/hero-backtype.ts');

test('A energia tem entra da esquerda para a direita, revelando por máscara correta',()=>{
  assert.ok(reveal.includes('.act-0 .hero-line-first {'));
  assert.match(reveal,/translate3d\(calc\(\(var\(--hero-first\) - 1\) \* clamp\(56px, 12vw, 190px\)\)/);
  assert.match(reveal,/clip-path: inset\(0 calc\(\(1 - var\(--hero-first\)\) \* 100%\) 0 0\)/);
});

test('uma arquitetura entra da direita para a esquerda com máscara invertida',()=>{
  assert.ok(reveal.includes('.act-0 .hero-line-second {'));
  assert.match(reveal,/translate3d\(calc\(\(1 - var\(--hero-second\)\) \* clamp\(56px, 12vw, 190px\)\)/);
  assert.match(reveal,/clip-path: inset\(0 0 0 calc\(\(1 - var\(--hero-second\)\) \* 100%\)\)/);
});

test('Do telhado ao território conserva a revelação vertical original',()=>{
  assert.match(css,/\.act-0 \.hero-strap \{[\s\S]*?opacity: var\(--hero-note\);[\s\S]*?translate3d\(0,calc\(\(1 - var\(--hero-note\)\) \* 25px\),0\)/);
  assert.ok(!reveal.includes('.hero-strap {'));
  assert.ok(heroFrameAt(.74).note>0);
  assert.equal(heroFrameAt(.80).note,1);
});

test('as linhas têm entrada independente, determinística e direção reversível',()=>{
  assert.equal(heroFrameAt(0).first,0);
  assert.equal(heroFrameAt(0).second,0);
  assert.equal(heroFrameAt(.45).first,0);
  assert.equal(heroFrameAt(.45).second,0);
  assert.ok(heroFrameAt(.60).first>0);
  assert.equal(heroFrameAt(.60).second,0);
  assert.ok(heroFrameAt(.69).first>0);
  assert.ok(heroFrameAt(.69).second>0);
  assert.equal(heroFrameAt(.80).first,1);
  assert.equal(heroFrameAt(.80).second,1);
  for(const t of [.08,.15,.25,.31,.39,.51]){
    assert.deepEqual(heroFrameAt(t),heroFrameAt(t));
  }
});

test('SOLAR ENERGY ganha amarelo mais forte antes do burst, sem amplificar o estouro',()=>{
  assert.equal(heroFrameAt(.77).heat,0);
  const early=heroFrameAt(.835),mid=heroFrameAt(.89),near=heroFrameAt(.91);
  assert.ok(early.heat>0);
  assert.ok(mid.heat>.7);
  assert.equal(mid.burst,0,'o amarelo aumenta ANTES da explosão');
  assert.equal(near.heat,1);
  assert.ok(near.burst>0);
  assert.equal(letteringPose(mid).heat,mid.heat);
  assert.equal(heroFrameAt(.97).heat,0);
});

test('saturação premium usa material único com uniforme quente e degradê de letras',()=>{
  for(const token of [
    "shader.uniforms.uSolarHeat = solarHeat",
    "shader.uniforms.uSolarLemon = solarLemon",
    "shader.uniforms.uSolarGold = solarGold",
    "new THREE.Color('#FFED9A')",
    "new THREE.Color('#FFE000')",
    "preBurstHeat * 0.46",
    "vMapUv.x",
    "solarHeat.value = Math.max(0, Math.min(1, last.heat ?? 0))",
  ])assert.ok(shader.includes(token),token);
  assert.ok(shader.includes('group.add(edge, mesh, burstMesh, solarFlare)'));
  assert.ok(shader.includes('depthTest: true, depthWrite: true'));
  assert.ok(!shader.includes('createOrganicLetteringMaterial'));
});

test('reduced motion mantém copy legível, sem translação nem clarão',()=>{
  assert.match(reveal,/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?transform: none;[\s\S]*?clip-path: none;/);
  for(const t of [0,.20,.35,.90,1]){
    const state=heroFrameAt(t,true);
    assert.equal(state.heat,0);
    assert.equal(state.burst,0);
    assert.equal(state.backdrop,0);
  }
});

test('sem regressão no título cheio, oclusão ou estado numérico do scroll',()=>{
  for(let i=0;i<=1000;i++){
    const h=heroFrameAt(i/1000);
    for(const x of Object.values(h))assert.ok(x>=0&&x<=1,'progress variable out of 0..1');
    assert.equal(h.hollow,0);
    assert.equal(h.organic,0);
  }
  assert.equal(heroFrameAt(0).backdrop,0);
  assert.equal(heroFrameAt(1).backdrop,0);
});
