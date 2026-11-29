import test from 'node:test';
import assert from 'node:assert/strict';
import { heroSolarAt, solarSceneStrength } from '../src/experience/hero-solar-story.ts';

test('hero começa totalmente limpo, sem linhas de luz antes do letreiro',()=>{
  for(const T of [0,.1,.42,.61,.73,.744]) assert.equal(heroSolarAt(T),0);
});
test('incidência entra junto com o letreiro, depois desaparece até a próxima cena',()=>{
  const a=heroSolarAt(.77),b=heroSolarAt(.89),c=heroSolarAt(1.1);
  assert.ok(a>0 && b>a);
  assert.ok(c>0 && c<b);
  assert.equal(heroSolarAt(1.18),0);
  assert.equal(heroSolarAt(5.4),0);
});
test('reversão do scroll reproduz intensidade de forma determinística',()=>{
  for(const T of [0,.81,.95,1.08,1.3]) assert.equal(heroSolarAt(T),heroSolarAt(T));
});
test('não existem raios incidentes sem sol, nem em reduced motion',()=>{
  assert.equal(solarSceneStrength(heroSolarAt(.9),-.4,4),0);
  assert.equal(solarSceneStrength(heroSolarAt(.9),.0,4),0);
  assert.equal(solarSceneStrength(heroSolarAt(.9),.7,0),0);
  assert.equal(heroSolarAt(.9,true),0);
  assert.ok(solarSceneStrength(heroSolarAt(.9),.7,4)>.5);
});
test('não cresce acima do limite quando T inválido ou há intensidade extrema',()=>{
  assert.equal(heroSolarAt(NaN),0);
  assert.equal(solarSceneStrength(.9,NaN,2),0);
  assert.equal(solarSceneStrength(9,2,100),1);
});
