import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createWireRoute } from '../src/scene/wire-route.ts';

const v=(x:number,y:number,z:number)=>new Vector3(x,y,z);
const first=v(-56,0,28), industrialTop=v(-56,10.45,28), cityTop=v(-405,8.1,55.4);
const fixture=()=>({
  polePts:[first],
  conductors:[
    {id:'ac_grid',kind:'ac' as const,steps:['consumo' as const],
      pts:[v(-35,.2,20),v(-55,10.2,25),industrialTop,v(-56,10.45,37),
        v(-102,9.05,37),v(-148,10.45,37),v(-194,9.05,37),
        v(-240,10.45,37),v(-286,9.05,37),v(-332,10.45,37),v(-378,10.45,37)]},
    {id:'ac_sub',kind:'ac' as const,steps:['consumo' as const],
      pts:[v(-378,10.45,37),v(-389,8.6,60.5),v(-387,3.5,66),v(-387,3.5,69.5)]},
    {id:'ac_city_feeder',kind:'ac' as const,steps:['consumo' as const],
      pts:[v(-397,3.5,65),v(-397,8,60),cityTop,v(-431,8,55.4)]}
  ]
});

test('campo começa no condutor do galpão, termina exatamente no primeiro poste urbano',()=>{
  const world=fixture(), route=createWireRoute(world);
  assert.ok(route.sample(0).point.distanceTo(industrialTop)<1e-6);
  assert.ok(route.sample(1).point.distanceTo(cityTop)<1e-6);
  assert.ok(route.length > 350);
  assert.ok(route.industrialLast.distanceTo(v(-378,10.45,37))<1e-6);
  assert.equal(route.points.length,world.conductors.reduce((a,c)=>a+c.pts.length,0)-3-1); // riser excluído, duplicado removido, feeder termina no primeiro poste
});

test('a linha elétrica é o eixo do campo, com orientação ortogonal em cada amostra',()=>{
  const route=createWireRoute(fixture());
  for(let i=0;i<=100;i++){
    const p=route.sample(i/100);
    assert.ok(Math.abs(p.tangent.length()-1)<1e-9);
    assert.ok(Math.abs(p.right.dot(p.tangent))<1e-9);
    assert.ok(Math.abs(p.normal.dot(p.tangent))<1e-9);
    let distance=Infinity;
    for(let j=1;j<route.points.length;j++){
      const cp=new Vector3();
      const A=route.points[j-1], B=route.points[j];
      const AB=B.clone().sub(A);
      const f=Math.max(0,Math.min(1,p.point.clone().sub(A).dot(AB)/AB.lengthSq()));
      cp.copy(A).addScaledVector(AB,f);
      distance=Math.min(distance,cp.distanceTo(p.point));
    }
    assert.ok(distance<1e-6, 'a amostra saiu do cabo');
  }
});

test('rota rejeita alimentador ausente, evitando fallback deslocado',()=>{
  const world=fixture();
  world.conductors=world.conductors.filter(c=>c.id!=='ac_city_feeder');
  assert.throws(()=>createWireRoute(world),/ac_city_feeder/);
});
