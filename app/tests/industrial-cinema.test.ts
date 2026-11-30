import test from 'node:test';
import assert from 'node:assert/strict';
import { industrialCinemaAt } from '../src/experience/industrial-cinema.ts';
test('reference order: amber, opening, blue, amber return, interior, light, control room, second light and data',()=>{
 assert.ok(industrialCinemaAt(1.10).amber>.99);assert.equal(industrialCinemaAt(1.10).opening,0);
 assert.ok(industrialCinemaAt(1.24).opening>.99);assert.equal(industrialCinemaAt(1.24).blue,0);
 assert.ok(industrialCinemaAt(1.39).blue>.99);
 assert.ok(industrialCinemaAt(1.50).amber>.9);assert.ok(industrialCinemaAt(1.54).interior>.99);
 assert.ok(industrialCinemaAt(1.60).tunnel>.99);
 assert.ok(industrialCinemaAt(1.72).room>.99);
 assert.ok(industrialCinemaAt(1.86).dataTunnel>.99);
 assert.ok(industrialCinemaAt(1.90).analytics>.99);
 assert.equal(industrialCinemaAt(2).opening,0);
 assert.equal(industrialCinemaAt(2).analytics,0);
 assert.deepEqual(industrialCinemaAt(1.39),industrialCinemaAt(1.39));
 assert.equal(industrialCinemaAt(1.4,true).opening,0);
});
