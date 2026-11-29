import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {heroFrameAt,letteringPose} from '../src/experience/hero-editorial.ts';
import {createLetterBurstMaterial} from '../src/scene/hero-letter-burst.ts';

test('SOLAR ENERGY emerge com letras limpas, sem vegetação verde',()=>{
  assert.equal(heroFrameAt(0).backdrop,0);
  assert.equal(heroFrameAt(.739).organic,0);
  const first=heroFrameAt(.755);
  assert.equal(first.backdrop,1);
  assert.equal(first.organic,0);
  assert.ok(first.rise>0);
  assert.equal(heroFrameAt(.815).organic,0);
});
test('clímax luminoso coincide com a palavra inteira antes da descida',()=>{
  const charge=heroFrameAt(.89),impact=heroFrameAt(.932),sink=heroFrameAt(.96);
  assert.ok(charge.charge>.5 && charge.burst===0);
  assert.ok(impact.burst>.9);
  assert.ok(impact.charge>.6);
  assert.ok(impact.sink<.01);
  assert.ok(sink.sink>.35 && sink.sink<.75,'saída suave continua depois do pulso');
  assert.ok(sink.burst<impact.burst);
});
test('nenhum contorno vazado ou flash tardio no SOLAR ENERGY',()=>{
  for(let i=0;i<=1000;i++){
    const T=i/1000,frame=heroFrameAt(T);
    assert.equal(frame.hollow,0);
    assert.equal(letteringPose(frame).hollow,0);
    for(const value of Object.values(frame))assert.ok(Number.isFinite(value)&&value>=0&&value<=1);
  }
  assert.equal(heroFrameAt(.995).backdrop,0);
  assert.equal(heroFrameAt(1).burst,0);
});
test('explosão usa máscara do texto, depth buffer e blending aditivo',()=>{
  const material=createLetterBurstMaterial();
  assert.ok(material instanceof THREE.ShaderMaterial);
  assert.ok('uGlyph' in material.uniforms);
  assert.ok(material.fragmentShader.includes('texture2D(uGlyph,vUv)'));
  assert.ok(material.fragmentShader.includes('letterPulse'));
  assert.equal(material.depthTest,true);
  assert.equal(material.depthWrite,false);
  assert.equal(material.blending,THREE.AdditiveBlending);
  material.dispose();
});
test('movimento reduzido impede raiz, explosão e headline 3D',()=>{
  for(const T of [0,.75,.9,.94,1]){
    const f=heroFrameAt(T,true);
    assert.equal(f.backdrop,0);
    assert.equal(f.organic,0);
    assert.equal(f.burst,0);
    assert.equal(f.hollow,0);
  }
});
test('scroll inverso reproduz a mesma sequência',()=>{
  const timeline=[.74,.78,.85,.89,.932,.96,.975];
  const forward=timeline.map(T=>heroFrameAt(T));
  assert.deepEqual([...timeline].reverse().map(T=>heroFrameAt(T)),[...forward].reverse());
});
