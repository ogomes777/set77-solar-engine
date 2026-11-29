import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';
import { createLetterBurstMaterial } from '../src/scene/hero-letter-burst.ts';
import { createOrganicLetteringMaterial } from '../src/scene/hero-organic-texture.ts';

test('abertura arquitetônica sem energia ou brilho precoce',()=>{
 for(const T of [0,.25,.5,.73,.78]){
   const h=heroFrameAt(T);
   assert.equal(h.charge,0);
   assert.equal(h.burst,0);
 }
 assert.equal(heroFrameAt(0).organic,0);
 assert.equal(heroFrameAt(0).backdrop,0);
});
test('letreiro mineral permanece limpo antes do pulso solar suave',()=>{
 const roots=heroFrameAt(.84),charge=heroFrameAt(.885),peak=heroFrameAt(.924),fade=heroFrameAt(.96);
 assert.equal(roots.organic,0);
 assert.equal(roots.burst,0);
 assert.ok(charge.charge>.5);
 assert.ok(peak.burst>.8);
 assert.equal(peak.organic,0);
 assert.equal(peak.hollow,0,'palavra cheia durante o impacto');
 assert.ok(fade.burst<peak.burst);
 assert.ok(fade.sink>0);
 assert.equal(fade.hollow,0,'a saída agora é atrás do galpão, sem contorno feio');
 assert.equal(letteringPose(peak).burst,peak.burst);
});
test('pulso desaparece, determinístico e reversível',()=>{
 for(let i=0;i<=1000;i++){
  const T=i/1000,a=heroFrameAt(T),b=heroFrameAt(T);
  assert.deepEqual(a,b);
  for(const v of Object.values(a))assert.ok(Number.isFinite(v)&&v>=0&&v<=1);
 }
 const end=heroFrameAt(1);
 assert.equal(end.burst,0);assert.equal(end.charge,0);assert.equal(end.backdrop,0);
 assert.equal(letteringPose(end).visible,false);
});
test('modo movimento reduzido não aciona explosão',()=>{
 for(const T of [0,.9,1]){
  const f=heroFrameAt(T,true);
  assert.equal(f.burst,0);assert.equal(f.charge,0);assert.equal(f.shock,0);
  assert.equal(f.organic,0);assert.equal(f.backdrop,0);
 }
});
test('explosão usa profundidade física e uma superfície aditiva',()=>{
 const m=createLetterBurstMaterial();
 assert.ok(m instanceof THREE.ShaderMaterial);
 assert.equal(m.depthTest,true);assert.equal(m.depthWrite,false);
 assert.equal(m.transparent,true);
 assert.equal(m.blending,THREE.AdditiveBlending);
 assert.equal(m.uniforms.uBurst.value,0);
 assert.equal(m.uniforms.uShock.value,0);
 assert.ok(m.fragmentShader.includes('uShock'));
 m.dispose();
});
test('energia nos veios sem objetos independentes nas placas',()=>{
 const m=createOrganicLetteringMaterial();
 assert.equal(m.depthTest,true);
 assert.ok(m.fragmentShader.includes('uCharge'));
 assert.ok(m.fragmentShader.includes('uBurst'));
 assert.ok(m.fragmentShader.includes('uReveal'));
 m.dispose();
});
