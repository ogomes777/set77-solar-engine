import test from 'node:test';
import assert from 'node:assert/strict';
import {heroFrameAt} from '../src/experience/hero-editorial.ts';

test('abertura sem headline automática, arquitetura é protagonista',()=>{
  const h=heroFrameAt(0);assert.equal(h.first,0);assert.equal(h.second,0);
  assert.ok(h.backdrop>.8);
});
test('texto surge pelo scroll, entra no vazado e sai antes da próxima cena',()=>{
  const early=heroFrameAt(.16),middle=heroFrameAt(.48),outline=heroFrameAt(.77),final=heroFrameAt(.99);
  assert.ok(early.first>0&&early.second===0);
  assert.ok(middle.first===1&&middle.second===1);
  assert.ok(outline.outline>.5&&outline.exit>.9);
  assert.ok(final.exit<.01&&final.backdrop<.01);
});
test('rolagem reversa recupera os mesmos pixels e não cria timers',()=>{
  assert.deepEqual(heroFrameAt(.39),heroFrameAt(.39));
  const b=heroFrameAt(.1),a=heroFrameAt(.9);
  assert.ok(b.backdrop>a.backdrop);
  for(const n of Object.values(heroFrameAt(.6)))assert.ok(n>=0&&n<=1);
});
test('acessibilidade: sem movimento a headline permanece sempre legível',()=>{
  for(const t of [0,.2,.64,.9]){
    const h=heroFrameAt(t,true);
    assert.equal(h.first,1);assert.equal(h.second,1);assert.equal(h.outline,0);assert.equal(h.exit,1);
  }
});
