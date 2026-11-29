import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import {heroFrameAt, letteringPose} from '../src/experience/hero-editorial.ts';
import {createLetterBurstMaterial} from '../src/scene/hero-letter-burst.ts';
import {LETTERING} from '../src/experience/hero-lettering-plan.ts';

test('a cópia SOLAR ENERGY permanece 100% sem folhagem verde durante toda a timeline',()=>{
  for(let i=0;i<=1000;i++){
    const f=heroFrameAt(i/1000);
    assert.equal(f.organic,0);
    assert.equal(letteringPose(f).organic,0);
  }
  assert.equal(LETTERING.color,'#E6E4D8');
});
test('a geometria 3D não desenha nem carrega camada orgânica',()=>{
  const src=readFileSync(new URL('../src/scene/hero-backtype.ts',import.meta.url),'utf8');
  assert.equal(src.includes('createOrganicLetteringMaterial'),false);
  assert.equal(src.includes('buildOrganicLetteringTexture'),false);
  assert.equal(src.includes('solar_energy_roots_inside_letters'),false);
  assert.ok(src.includes('solar_energy_lettering'));
  assert.ok(src.includes('depthTest: true'));
  assert.ok(src.includes('depthWrite: true'));
});
test('luz dourada é reduzida a menos da metade do ganho anterior',()=>{
  const material=createLetterBurstMaterial();
  assert.ok(material instanceof THREE.ShaderMaterial);
  assert.equal(material.uniforms.uIntensity.value,.38);
  assert.ok(material.fragmentShader.includes('*uIntensity'));
  assert.ok(material.fragmentShader.includes('0.38'));
  assert.ok(material.fragmentShader.includes('uGold'));
  assert.equal(material.blending,THREE.AdditiveBlending);
  assert.equal(material.depthTest,true);
  assert.equal(material.depthWrite,false);
  material.dispose();
});
test('a palavra continua opaca e desaparece fisicamente atrás do telhado',()=>{
  for(let i=0;i<=1000;i++)assert.equal(heroFrameAt(i/1000).hollow,0);
  assert.ok(heroFrameAt(.93).burst>.99);
  assert.equal(heroFrameAt(.995).backdrop,0);
  assert.equal(heroFrameAt(1).burst,0);
});
test('reduced-motion continua desativando o efeito',()=>{
  for(const t of [0,.8,.9,.93,.97,1]){
    const f=heroFrameAt(t,true);
    assert.equal(f.organic,0);
    assert.equal(f.burst,0);
    assert.equal(f.backdrop,0);
  }
});
