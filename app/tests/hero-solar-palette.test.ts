import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SOLAR_BURST_COLORS as C } from '../src/experience/solar-burst-colors.ts';
import { createLetterBurstMaterial } from '../src/scene/hero-letter-burst.ts';
import { createOrganicLetteringMaterial } from '../src/scene/hero-organic-texture.ts';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';

test('paleta forma gradiente solar quente: centro marfim, ouro e âmbar, sem ciano',()=>{
  assert.equal(C.hotspot.toUpperCase(),'#FFF8E8');
  assert.equal(C.core.toUpperCase(),'#FFF1C2');
  assert.equal(C.gold.toUpperCase(),'#F6DE8A');
  assert.equal(C.sunlight.toUpperCase(),'#F2C14E');
  assert.equal(C.amber.toUpperCase(),'#E8A63A');
  for(const hex of Object.values(C)){
    const color=new THREE.Color(hex);
    assert.ok(color.r >= color.g && color.g >= color.b,hex);
    assert.ok(!hex.toLowerCase().includes('cyan'));
  }
});

test('burst inclui núcleo quente, coroa dourada, anel âmbar e filamentos do sol',()=>{
  const m=createLetterBurstMaterial();
  for(const [name,hex] of [['uHotspot',C.hotspot],['uCore',C.core],['uGold',C.gold],['uSunlight',C.sunlight],['uAmber',C.amber]] as const){
    assert.equal((m.uniforms[name].value as THREE.Color).getHexString().toUpperCase(),hex.slice(1).toUpperCase(),name);
  }
  for(const variable of ['hotspot','core','shock','rays','afterglow','letterPulse','solar']){
    assert.ok(m.fragmentShader.includes(variable),variable);
  }
  assert.ok(m.fragmentShader.includes('texture2D(uGlyph,vUv)'));
  assert.ok(m.fragmentShader.includes('contour'));
  assert.ok(m.fragmentShader.includes('uAmber'));
  assert.ok(m.fragmentShader.includes('uSunlight'));
  assert.equal(m.blending,THREE.AdditiveBlending);
  assert.equal(m.depthTest,true);
  assert.equal(m.depthWrite,false);
  assert.equal(m.uniforms.uCharge.value,0);
  assert.equal(m.uniforms.uIntensity.value,0.38);
  assert.ok(m.fragmentShader.includes('*uIntensity'));
  assert.equal(m.uniforms.uBurst.value,0);
  m.dispose();
});

test('paleta do burst permanece dourada, mas o verde orgânico não é exibido',()=>{
  const m=createOrganicLetteringMaterial();
  assert.equal((m.uniforms.uSolarGold.value as THREE.Color).getHexString().toUpperCase(),C.sunlight.slice(1).toUpperCase());
  assert.equal((m.uniforms.uSolarCream.value as THREE.Color).getHexString().toUpperCase(),C.core.slice(1).toUpperCase());
  assert.ok(m.fragmentShader.includes('uCharge'));
  assert.ok(m.fragmentShader.includes('uBurst'));
  assert.ok(m.fragmentShader.includes('uSolarGold'));
  for(const T of [.74,.81,.89,.93,.95])assert.equal(heroFrameAt(T).organic,0);
  assert.equal(m.depthTest,true);
  assert.equal(m.depthWrite,false);
  m.dispose();
});

test('clímax continua sincronizado e texto não vira vazado',()=>{
  const t0=heroFrameAt(0);
  const charge=heroFrameAt(.89);
  const peak=heroFrameAt(.93);
  const after=heroFrameAt(.96);
  assert.equal(t0.backdrop,0);
  assert.equal(t0.burst,0);
  assert.ok(charge.charge>.5);
  assert.equal(charge.burst,0);
  assert.ok(peak.burst>.99);
  assert.ok(peak.charge>.7);
  assert.equal(peak.hollow,0);
  assert.equal(letteringPose(peak).hollow,0);
  assert.ok(after.sink>0);
  assert.equal(heroFrameAt(1).burst,0);
});

test('redução de movimento elimina qualquer explosão',()=>{
  for(const t of [0,.75,.89,.93,.96,1]){
    const f=heroFrameAt(t,true);
    assert.equal(f.backdrop,0);
    assert.equal(f.burst,0);
    assert.equal(f.charge,0);
  }
});
