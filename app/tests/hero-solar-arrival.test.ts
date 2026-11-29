import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createHeroSolarArrival } from '../src/scene/hero-solar-arrival.ts';
import { heroSolarAt } from '../src/experience/hero-solar-story.ts';
import type { World } from '../src/scene/world.ts';

function makeFixture(){
  const modules=Array.from({length:120},(_,i)=>({x:-24+(i%15)*3.2,y:9.8,z:-13+Math.floor(i/15)*1.25,slope:'S'}));
  return {layout:{modules}} as unknown as World;
}
test('a abertura não mostra luz decorativa nem desenha partículas antes do primeiro scroll',()=>{
  const fx=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'high',false);
  assert.ok(fx.count>20);
  assert.equal(fx.active,false);
  assert.equal(fx.group.visible,false);
  fx.setSun(new THREE.Vector3(0,.65,.76).normalize(),3);
  fx.setStory(heroSolarAt(0));
  assert.equal(fx.active,false);
});
test('fótons aparecem sobre as placas do galpão, e não nas árvores ou fora do mundo',()=>{
  const fx=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'high',false);
  fx.setSun(new THREE.Vector3(-.7,.55,.4).normalize(),3);
  fx.setStory(heroSolarAt(.9));
  assert.equal(fx.active,true);
  assert.ok(fx.intensity>.3);
  const lines=fx.group.children[0] as THREE.LineSegments;
  const spots=fx.group.children[1] as THREE.Points;
  assert.ok(lines instanceof THREE.LineSegments);
  assert.ok(spots instanceof THREE.Points);
  const pos=lines.geometry.getAttribute('position') as THREE.BufferAttribute;
  const contacts=spots.geometry.getAttribute('position') as THREE.BufferAttribute;
  assert.equal(pos.count,fx.count*2);
  assert.equal(contacts.count,fx.count);
  for(let i=0;i<fx.count;i++){
    const touch=new THREE.Vector3().fromBufferAttribute(contacts,i);
    const a=new THREE.Vector3().fromBufferAttribute(pos,i*2);
    const b=new THREE.Vector3().fromBufferAttribute(pos,i*2+1);
    assert.ok(touch.y>=9.8,'reflexos sobre as placas reais');
    assert.ok(a.y>touch.y,'fótons partem de cima da cobertura');
    assert.ok(b.y>a.y,'trilha de luz acompanha a direção de incidência');
  }
  fx.tick(1/60);
  assert.ok(fx.active);
});
test('efeito some de noite e fora do capítulo do hero',()=>{
  const fx=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'low',false);
  fx.setSun(new THREE.Vector3(0,1,0),3);
  fx.setStory(heroSolarAt(.91));
  assert.equal(fx.active,true);
  fx.setStory(heroSolarAt(1.3));
  assert.equal(fx.active,false);
  fx.setStory(heroSolarAt(.91));
  fx.setSun(new THREE.Vector3(0,-1,0),0);
  assert.equal(fx.active,false);
});
test('modo economia e reduced motion respeitam orçamento e segurança',()=>{
  const low=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'low',false);
  const high=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'high',false);
  assert.ok(low.count<high.count);
  const reduced=createHeroSolarArrival(makeFixture(),new THREE.Texture(),'high',true);
  reduced.setSun(new THREE.Vector3(0,1,0),3);
  reduced.setStory(.9);
  assert.equal(reduced.active,false);
});
