import test from 'node:test';
import assert from 'node:assert/strict';
import {heroFrameAt} from '../src/experience/hero-editorial.ts';

test('ZERO: página abre com o galpão, sem qualquer texto decorativo',()=>{
 const h=heroFrameAt(0);
 assert.equal(h.first,0);assert.equal(h.second,0);assert.equal(h.note,0);assert.equal(h.backdrop,0);
 assert.equal(h.growth,0);assert.equal(h.sink,0);
});
test('copy nasce antes de SOLAR ENERGY e não disputa quadro com ele',()=>{
 const a=heroFrameAt(.17),b=heroFrameAt(.47),c=heroFrameAt(.59),d=heroFrameAt(.80);
 assert.ok(a.first>0 && a.second===0 && a.backdrop===0);
 assert.equal(b.first,1);assert.equal(b.second,1);assert.equal(b.note,1);
 assert.ok(c.outline>0 && c.backdrop===0);
 assert.ok(d.backdrop>0 && d.exit<.01);
 for(let i=0;i<=1000;i++){const h=heroFrameAt(i/1000);assert.ok(h.backdrop*h.exit<.000001,'headline e letreiro nunca se sobrepõem');}
});
test('letreiro aumenta, afunda atrás do galpão e se transforma em contorno',()=>{
 const before=heroFrameAt(.78),after=heroFrameAt(.95),end=heroFrameAt(1);
 assert.ok(after.growth>before.growth);
 assert.ok(after.sink>before.sink);
 assert.ok(after.backOutline>before.backOutline);
 assert.ok(end.backdrop<.01);
});
test('scroll reversível e todos os valores limitados sem estado temporal',()=>{
 for(const T of [0,.14,.43,.61,.77,.94,1]){
   assert.deepEqual(heroFrameAt(T),heroFrameAt(T));
   for(const value of Object.values(heroFrameAt(T)))assert.ok(value>=0&&value<=1,T+': '+value);
 }
});
test('movimento reduzido mantém abertura limpa e texto legível após avanço, sem letreiro animado',()=>{
 const before=heroFrameAt(0,true),after=heroFrameAt(.2,true);
 assert.equal(before.first,0);assert.equal(before.backdrop,0);
 assert.equal(after.first,1);assert.equal(after.second,1);assert.equal(after.note,1);
 assert.equal(after.backdrop,0);assert.equal(after.outline,0);
});
