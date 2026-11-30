import test from 'node:test';import assert from 'node:assert/strict';import {cinemaBlendAt} from '../src/experience/industrial-cinema.ts';
test('all cinema frames preserve continuous normalized weights; only two shots rendered',()=>{
 let prev=cinemaBlendAt(.99);for(let i=0;i<=2000;i++){const t=1+i/2000,s=cinemaBlendAt(t);assert.ok(Math.abs(s.world+s.room+s.light-1)<1e-9);assert.ok([s.world,s.room,s.light].every(x=>x>=-1e-9&&x<=1+1e-9));assert.ok([s.world,s.room,s.light].filter(x=>x>1e-5).length<=2);assert.ok(Math.abs(s.world-prev.world)<.03);assert.ok(Math.abs(s.room-prev.room)<.03);prev=s;}
 assert.equal(cinemaBlendAt(2).world,1);assert.equal(cinemaBlendAt(1.73,true).world,1);
});
import { CINEMA_RIBBON_PALETTES, cinemaRibbonShot } from '../src/experience/industrial-cinema.ts';
test('convergence favors orange and cyan; analytics preserves a separate warm palette',()=>{
 assert.deepEqual(CINEMA_RIBBON_PALETTES.convergence,['#ff7119','#ff9b24','#00c9ff','#188dff']);
 assert.equal(cinemaRibbonShot(1.60),'convergence');
 assert.equal(cinemaRibbonShot(1.90),'analytics');
 assert.equal(cinemaBlendAt(1.75).room,1);
 assert.equal(cinemaBlendAt(1.75).light,0);
});
