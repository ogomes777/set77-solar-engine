import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildSunCapture } from '../src/scene/sun-capture.ts';
import type { World } from '../src/scene/world.ts';

type SolarZone = 'casa_pv' | 'usina_mesas' | 'curral_pv';
function fixture(zone: SolarZone) {
  const root=new THREE.Group(), parts:Record<string,THREE.Object3D[]>={};
  const mat=new THREE.MeshBasicMaterial();
  let center:THREE.Vector3;
  if(zone==='usina_mesas'){
    const geometry=new THREE.BoxGeometry(27.2,.05,4.56);
    const table=new THREE.InstancedMesh(geometry,mat,48);
    const m=new THREE.Matrix4();
    for(let i=0;i<table.count;i++){
      m.makeRotationX(-.35);
      m.setPosition(-1060+(i%8)*27.8,1.8,-190+Math.floor(i/8)*8.5);
      table.setMatrixAt(i,m);
    }
    center=new THREE.Vector3(-1010,70,-290);
    root.add(table);parts[zone]=[table];
  }else{
    const dimensions:[number,number,number]=zone==='casa_pv'?[6.8,.05,3.7]:[58.8,.05,9];
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(...dimensions),mat);
    center=zone==='casa_pv'
      ?new THREE.Vector3(-446,6.5,64)
      :new THREE.Vector3(-955,5.5,112);
    mesh.position.copy(center);mesh.rotation.x=zone==='casa_pv'?-.3:-.26;
    root.add(mesh);parts[zone]=[mesh];
  }
  const world={root,parts,layout:{modules:[],pitchRad:.12}} as unknown as World;
  return {world,center};
}
const expected:Record<SolarZone,number>={casa_pv:30,usina_mesas:92,curral_pv:52};

for(const zone of ['casa_pv','usina_mesas','curral_pv'] as SolarZone[]){
  test(zone+' distribui luz sobre os módulos reais, não em um único ponto',()=>{
    const {world,center}=fixture(zone);
    const fx=buildSunCapture(world,'high',false,new THREE.Texture());
    assert.equal(fx.samplesByZone[zone],expected[zone]);
    const dots=fx.group.children.find(o=>o instanceof THREE.Points) as THREE.Points;
    assert.ok(dots,'pontos luminosos presentes');
    fx.setSun(new THREE.Vector3(0,1,0),4);
    fx.setCamera(zone==='usina_mesas'?center:center.clone().add(new THREE.Vector3(0,8,11)));
    assert.equal(fx.active,true,'de dia a câmera consegue perceber os fótons');
    const arr=dots.geometry.getAttribute('position') as THREE.BufferAttribute;
    const xs:number[]=[],zs:number[]=[];
    for(let i=0;i<arr.count;i++){xs.push(arr.getX(i));zs.push(arr.getZ(i));}
    const spanX=Math.max(...xs)-Math.min(...xs);
    assert.ok(spanX>(zone==='casa_pv'?2:20),zone+' iluminação distribuída por toda a largura');
    assert.ok(Math.max(...zs)-Math.min(...zs)>1,zone+' amostras cobrem profundidade da placa');
    fx.setSun(new THREE.Vector3(0,-1,0),0);
    assert.equal(fx.active,false,'à noite não existe efeito de captação solar');
    assert.equal(fx.group.visible,false,'à noite a camada desaparece completamente');
  });
  test(zone+' usa orçamento reduzido em qualidade econômica',()=>{
    const {world,center}=fixture(zone);
    const fx=buildSunCapture(world,'low',false,new THREE.Texture());
    assert.ok(fx.samplesByZone[zone]>=10);
    assert.ok(fx.samplesByZone[zone]<expected[zone]);
    fx.setSun(new THREE.Vector3(0,1,0),4);
    fx.setCamera(center);
    assert.ok(fx.active);
  });
}
test('reduced-motion elimina a animação mesmo de dia',()=>{
  const {world,center}=fixture('curral_pv');
  const fx=buildSunCapture(world,'low',true,new THREE.Texture());
  fx.setSun(new THREE.Vector3(0,1,0),4);fx.setCamera(center);
  assert.equal(fx.active,false);assert.equal(fx.group.visible,false);
});
