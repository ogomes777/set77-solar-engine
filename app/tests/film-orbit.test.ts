import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { dragOrbit, resumeOrbit, applyFilmOrbit } from '../src/experience/film-orbit.ts';
test('360 is independent from film scroll and remains at a stationary scroll position',()=>{
  const start={yaw:0,pitch:0};
  const quarter=dragOrbit(start,250,0,1000,800);
  assert.ok(Math.abs(quarter.yaw+Math.PI/2)<1e-6);
  assert.deepEqual(resumeOrbit(quarter,5.35,5.35,false),quarter);
  assert.deepEqual(resumeOrbit(quarter,5.35,5.4,true),quarter);
  assert.ok(Math.abs(resumeOrbit(quarter,5.35,5.55,false).yaw)<Math.abs(quarter.yaw));
  const full=dragOrbit(start,1000,0,1000,800);
  assert.ok(Math.abs(full.yaw)<1e-6);
});
test('free orbit stays above the scene and the original film pose is untouched without a gesture',()=>{
  const eye=new THREE.Vector3(-431,13,40), target=new THREE.Vector3(-446.5,3,63), out=new THREE.Vector3();
  assert.deepEqual(applyFilmOrbit(eye,target,{yaw:0,pitch:0},out).toArray(),eye.toArray());
  for(let a=0;a<=Math.PI*2;a+=.05){
    applyFilmOrbit(eye,target,{yaw:a,pitch:.9},out);
    assert.ok(out.y>=2 && out.toArray().every(Number.isFinite));
  }
});
