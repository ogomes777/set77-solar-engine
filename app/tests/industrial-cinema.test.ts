import test from 'node:test';
import assert from 'node:assert/strict';
import { industrialCinemaAt } from '../src/experience/industrial-cinema.ts';
test('industrial beats: gold then open then blue then restore before module macro',()=>{
 assert.equal(industrialCinemaAt(.9).opening,0);
 assert.ok(industrialCinemaAt(1.14).amber>.9);
 assert.ok(industrialCinemaAt(1.45).opening>.99);
 assert.ok(industrialCinemaAt(1.58).blue>.99);
 assert.equal(industrialCinemaAt(1.99).opening,0);
 assert.equal(industrialCinemaAt(2).blue,0);
 assert.deepEqual(industrialCinemaAt(1.45),industrialCinemaAt(1.45));
 assert.equal(industrialCinemaAt(1.45,true).opening,0);
});
test('second light immersion and analytics handoff before services, no fabricated customer results',()=>{
 assert.ok(industrialCinemaAt(6.02).dataTunnel>.5);
 assert.ok(industrialCinemaAt(6.1).analytics>.99);
 assert.equal(industrialCinemaAt(6.25).analytics,0);
});
