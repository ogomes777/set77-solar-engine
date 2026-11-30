import test from 'node:test';import assert from 'node:assert/strict';import {cinemaBlendAt} from '../src/experience/industrial-cinema.ts';
test('all cinema frames preserve continuous normalized weights; only two shots rendered',()=>{
 let prev=cinemaBlendAt(.99);for(let i=0;i<=2000;i++){const t=1+i/2000,s=cinemaBlendAt(t);assert.ok(Math.abs(s.world+s.room+s.light-1)<1e-9);assert.ok([s.world,s.room,s.light].every(x=>x>=-1e-9&&x<=1+1e-9));assert.ok([s.world,s.room,s.light].filter(x=>x>1e-5).length<=2);assert.ok(Math.abs(s.world-prev.world)<.03);assert.ok(Math.abs(s.room-prev.room)<.03);prev=s;}
 assert.equal(cinemaBlendAt(2).world,1);assert.equal(cinemaBlendAt(1.73,true).world,1);
});