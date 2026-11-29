import test from 'node:test';
import assert from 'node:assert/strict';
import {heroFrameAt,letteringPose} from '../src/experience/hero-editorial.ts';
import {LETTERING as L} from '../src/experience/hero-lettering-plan.ts';
import {createOrganicLetteringMaterial} from '../src/scene/hero-organic-texture.ts';

test('primeiro frame limpo, sem raízes visíveis e sem texto de fundo',()=>{
 const h=heroFrameAt(0);
 assert.equal(h.first,0);
 assert.equal(h.second,0);
 assert.equal(h.backdrop,0);
 assert.equal(h.organic,0);
 assert.equal(letteringPose(h).visible,false);
});
test('nenhuma vegetação dentro da tipografia em qualquer ponto do scroll',()=>{
 const before=heroFrameAt(.735),early=heroFrameAt(.77),peak=heroFrameAt(.895),late=heroFrameAt(.95),end=heroFrameAt(1);
 assert.equal(before.organic,0);
 assert.equal(early.organic,0);
 assert.equal(peak.organic,0);
 assert.equal(late.organic,0);
 assert.equal(end.organic,0);
 assert.equal(end.backdrop,0);
 assert.equal(letteringPose(peak).organic,peak.organic);
});
test('letreiro mantém marfim mineral sem gradiente verde',()=>{
 assert.equal(L.color.toLowerCase(),'#e6e4d8');
 assert.equal(L.organicColor.toLowerCase(),'#899c79');
 assert.equal(L.forestColor.toLowerCase(),'#304c3d');
 assert.equal(L.fontFamily, '"Kanit"');
 assert.equal(L.fontWeight,900);
 assert.ok(L.fontStretchX>1.0);
});
test('material orgânico respeita o depth buffer real e não escreve profundidade',()=>{
 const m=createOrganicLetteringMaterial();
 assert.equal(m.depthTest,true);
 assert.equal(m.depthWrite,false);
 assert.equal(m.transparent,true);
 assert.equal(m.uniforms.uReveal.value,0);
 assert.equal(m.uniforms.uStrength.value,0);
 assert.ok(m.fragmentShader.includes('uReveal'));
 m.dispose();
});
test('sem movimento: nenhuma raiz cresce, o letreiro não aparece no modo reduzido',()=>{
 for(const T of [0,.1,.3,.85,1]){
   const h=heroFrameAt(T,true);
   assert.equal(h.organic,0);assert.equal(h.backdrop,0);
 }
});
test('scroll reversível: o orgânico independe de timers e é limitado a [0,1]',()=>{
 for(let n=0;n<=1000;n++){
   const T=n/1000,first=heroFrameAt(T),second=heroFrameAt(T);
   assert.deepEqual(first,second);
   assert.ok(first.organic>=0&&first.organic<=1);
 }
});
