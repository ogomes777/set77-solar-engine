import test from 'node:test';
import assert from 'node:assert/strict';
import { cinemaOverdriveAt, cinemaClimax } from '../src/experience/industrial-cinema.ts';
test('red cable heats before entry; side energy converges; final travel accelerates',()=>{
 assert.ok(cinemaOverdriveAt(1.49).heat>.9);assert.equal(cinemaOverdriveAt(1.49).cable,0);
 assert.ok(cinemaOverdriveAt(1.55).cable>.9);assert.ok(cinemaOverdriveAt(1.55).impact>.9);
 assert.equal(cinemaOverdriveAt(1.62).cable,0);assert.ok(cinemaOverdriveAt(1.568).dive>.99);
 assert.ok(cinemaOverdriveAt(1.69).boost>.9);
 assert.ok(cinemaClimax(1).travel-cinemaClimax(.9).travel>20*(cinemaClimax(.1).travel-cinemaClimax(0).travel));
 for(let i=0;i<=1000;i++){const t=1+i/1000;const s=cinemaOverdriveAt(t);for(const v of Object.values(s))assert.ok(v>=0&&v<=1);assert.deepEqual(s,cinemaOverdriveAt(t));assert.deepEqual(cinemaOverdriveAt(t,true),{dive:0,heat:0,cable:0,impact:0,boost:0});}
});
