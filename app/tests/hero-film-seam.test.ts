import test from 'node:test';
import assert from 'node:assert/strict';
import {heroBlocksIndustrialBeacon} from '../src/experience/hero-editorial.ts';
import {industrialWarmColorAt,industrialCinemaAt} from '../src/experience/industrial-cinema.ts';
test('hero seam has no beacon release, even during a damped camera jump or reverse',()=>{for(let i=0;i<2000;i++){const t=i/1000;assert.equal(heroBlocksIndustrialBeacon(t),true);assert.equal(heroBlocksIndustrialBeacon(3,t),true);assert.equal(heroBlocksIndustrialBeacon(t,3),true);}assert.equal(heroBlocksIndustrialBeacon(2,2),false);});
test('yellow phase precedes orange cutaway and cyan, retaining original interior timing',()=>{assert.equal(industrialWarmColorAt(1.10),0);assert.ok(industrialWarmColorAt(1.18)>.3);assert.equal(industrialWarmColorAt(1.24),1);assert.ok(industrialCinemaAt(1.39).blue>.99);assert.ok(industrialCinemaAt(1.54).interior>.99);});
