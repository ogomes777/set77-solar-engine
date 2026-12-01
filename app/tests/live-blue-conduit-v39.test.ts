import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conduitLiveSpeed, conduitLivePhase, conduitEnvelope } from '../src/experience/network-effects.ts';

const read=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8');
const field=read('../src/scene/energy-field.ts');
const stage=read('../src/scene/stage.ts');
const network=read('../src/scene/cinematic-network.ts');

test('autonomous flow progresses while scroll remains perfectly still',()=>{
  const still=4.75;
  assert.ok(conduitEnvelope(still)>.99,'conductor visible in active network chapter');
  const p0=conduitLivePhase(still,0);
  const p1=conduitLivePhase(still,1);
  const p2=conduitLivePhase(still,2);
  assert.notEqual(p0,p1);
  assert.notEqual(p1,p2);
  assert.equal(conduitLivePhase(still,2),p2,'identical elapsed time stays deterministic');
  assert.ok(conduitLiveSpeed(0)>0,'non-zero idle speed');
  assert.ok(conduitLiveSpeed(1)>conduitLiveSpeed(0),'scroll boosts speed');
  assert.equal(conduitLiveSpeed(-3),conduitLiveSpeed(0),'negative activity must not reverse');
  assert.equal(conduitLiveSpeed(50),conduitLiveSpeed(1),'activity bounded');
});

test('animated GPU filaments send actual traveling luminous waves along tube UV',()=>{
  assert.match(field,/function livingFilament\(/);
  assert.match(field,/new THREE\.ShaderMaterial\(/);
  assert.match(field,/vCableUv = uv;/);
  assert.match(field,/float along = vCableUv\.x \* 16\.0 - uTravel/);
  assert.match(field,/float train = pow\(carrier, 9\.0\)/);
  assert.match(field,/float tremor = sin\(uv\.x \* 109\.0/);
  assert.match(field,/uniforms\.uTime\.value=time/);
  assert.match(field,/uniforms\.uBoost\.value=scrollKick/);
  assert.match(field,/aura=livingFilament/);
  assert.match(field,/core=livingFilament/);
  assert.match(field,/blending: THREE\.AdditiveBlending/);
  assert.match(field,/'#91ddff'/);
  assert.match(field,/'#62bdec'/);
});

test('GPU-only continuous movement replaces CPU particle and shard updates',()=>{
  assert.match(field,/time\+=step;/);
  assert.match(field,/beamTravel\+=step\*\(1\.30\+\.85\*scrollKick\)/);
  assert.match(field,/core\.uniforms\.uTravel\.value=beamTravel/);
  assert.match(field,/scrollKick=Math\.max\(0,scrollKick-step\*1\.9\)/);
  assert.match(field,/get active\(\)\{return strength>\.002&&!reducedMotion;\}/);
  assert.match(field,/if\(strength<=\.002\|\|reducedMotion\)return/);
  assert.doesNotMatch(field,/InstancedMesh|PointLight|setMatrixAt|CanvasTexture|placeParticles/);
  assert.match(field,/high: \{ lanes: 8, segments: 156/);
  assert.match(field,/low: \{ lanes: 5, segments: 96/);
  assert.match(field,/mergeGeometries\(parts,false\)/);
  assert.match(field,/batch\(halos,aura,6\);batch\(cores,core,7\)/);
  assert.match(field,/\(\.42\+\(\(i-1\)%4\)\*\.26\)\*budget.spread/);
  assert.match(field,/attribute float aLane/);
  assert.match(stage,/adaptResolution\(now,frameMs\)/);
  assert.match(stage,/slowFrames>=18/);
});
test('existing WebGL loop renders the moving tunnel without external scrolling',()=>{
  assert.match(stage,/if \(cinematicNetwork\.active\) \{ cinematicNetwork\.tick\(dt\); needsRender = true; \}/);
  assert.match(network,/energyField\.tick\(dt\)/);
  assert.match(network,/energyField\.nudge\(0\.055\)/);
  assert.match(network,/tunnel\.visible = tunnelK > 0\.002/);
  assert.match(network,/const energyField = createEnergyField\(quality, reducedMotion, createWireRoute\(world\)\)/);
});
