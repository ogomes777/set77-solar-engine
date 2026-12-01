import * as THREE from 'three';
import type { World } from './world.ts';
import { industrialCinemaAt, industrialCutawayAt, cinemaIgnitionAt, cinemaOverdriveAt, industrialWarmColorAt } from '../experience/industrial-cinema.ts';

/** Local reversible architectural cutaway, not a replacement for the electrical model. */
export function createIndustrialCinema(world:World,reduced:boolean){
  const bldg=world.zoneRoots.industrial!;
  const {lengthM:L,widthM:W,eaveHeightM:H}=world.layout.spec;
  const z0=bldg.position.z;
  const root=new THREE.Group(); root.name='industrial_cinematic_interior'; root.position.z=z0; world.root.add(root);
  const lit=new THREE.Group();root.add(lit);
  // Reuse geometry/materials; all boxes of a material are one instanced mesh.
  const boxGeo=new THREE.BoxGeometry(1,1,1);
  type Box=[number,number,number,number,number,number];
  const batches=new Map<string,{mat:THREE.MeshStandardMaterial,boxes:Box[]}>();
  const box=(color:string,x:number,y:number,z:number,w:number,h:number,d:number,metal=.1,emissive=false)=>{
    const key=color+metal+emissive;
    if(!batches.has(key))batches.set(key,{mat:new THREE.MeshStandardMaterial({color,metalness:metal,roughness:.48,emissive:emissive?color:'#000000',emissiveIntensity:emissive?.6:0}),boxes:[]});
    batches.get(key)!.boxes.push([x,y,z,w,h,d]);
  };
  box('#a1a5a5',0,.48,0,L-.35,.16,W-.35);
  // Structural skeleton, warehouse aisles, pallet storage and equipment.
  for(const x of [-L/2+1,-18,-9,0,9,18,L/2-1]){
    for(const z of [-W/2+.65,W/2-.65])box('#9ca8ae',x,H/2,z,.28,H,.28,.6);
    box('#c5ccd0',x,H-.2,0,.24,.34,W-1,.6);
    box('#f6e6c5',x,H-.5,-4,.12,.08,5,.1,true);
    box('#f6e6c5',x,H-.5,4,.12,.08,5,.1,true);
  }
  for(const x of [-18,-9,0,9]){
    for(const z of [-8,8]){
      for(const dx of [-3,3])for(const dz of [-1.25,1.25])box('#45647a',x+dx,2.5,z+dz,.1,4.8,.1,.6);
      for(const y of [.8,2.1,3.4]){
        box('#bb8c50',x,y,z,6,.12,2.5,.1);
        for(const dx of [-2,-.65,.65,2])box('#b4a389',x+dx,y+.48,z,1.15,.8,1.65);
      }
    }
  }
  // Battery racks, PCS and monitoring desk (conceptual installation).
  for(let i=0;i<6;i++){
    const x=15+i*1.7,z=-7;
    box('#e5e9e9',x,1.65,z,1.42,2.95,1.9,.3);
    box('#233342',x,1.65,z+1,1.12,2.62,.05,.4);
    for(let j=0;j<7;j++)box('#5383a0',x,.62+j*.31,z+1.04,.89,.23,.08,.3);
    box('#37c8ff',x,2.94,z+1.06,.34,.055,.06,.1,true);
  }
  for(let i=0;i<3;i++){
    const x=17+i*2.8,z=5;
    box('#c9d2d4',x,1.4,z,2.2,2.5,1.6,.35);
    box('#142631',x,1.9,z- .83,1.55,.75,.06,.35);
    box('#29b7ed',x,1.9,z-.88,1.1,.44,.04,.1,true);
  }
  for(const x of [-12,-6,0,6]){
    box('#3e474a',x,.92,0,4.7,.65,2.2,.55);
    for(let i=0;i<12;i++)box('#8899a0',x-2.1+i*.38,1.29,0,.16,.10,2,.65);
  }
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  for(const {mat,boxes} of batches.values()){
    const im=new THREE.InstancedMesh(boxGeo,mat,boxes.length);
    boxes.forEach(([x,y,z,w,h,d],i)=>im.setMatrixAt(i,m.compose(v.set(x,y,z),q,sc.set(w,h,d))));
    im.instanceMatrix.needsUpdate=true;im.receiveShadow=true; im.castShadow=false;lit.add(im);
  }
  // A partial cutaway: a front corner opens progressively, without moving the entire roof.
  const clipX=new THREE.Plane(new THREE.Vector3(1,0,0),L/2+2);
  const clipZ=new THREE.Plane(new THREE.Vector3(0,0,-1),z0+W/2+2);
  const shell:Array<{mesh:THREE.Mesh,original:THREE.Material|THREE.Material[],cut:THREE.Material|THREE.Material[]}>= [];
  const cutMaterial=(m:THREE.Material)=>{const c=m.clone();c.clippingPlanes=[clipX,clipZ];c.clipIntersection=true;c.clipShadows=true;return c;};
  const attach=(mesh:THREE.Mesh)=>{
    const original=mesh.material,cut=Array.isArray(original)?original.map(cutMaterial):cutMaterial(original);
    shell.push({mesh,original,cut});
  };
  for(const o of bldg.children){
    if(!(o instanceof THREE.Mesh))continue;
    const p=o.position;
    if(o.name==='roof'||o.name==='walls'||(Math.abs(p.x)<L/2+.6&&(p.y>H-.4||Math.abs(p.z)>W/2-.3)))attach(o);
    // Cream metal exterior and warm roof, retaining the existing industrial dimensions.
    if(o.name==='roof'||o.name==='walls'){
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats)if(m instanceof THREE.MeshStandardMaterial){m.color.set(o.name==='roof'?'#d5c7a4':'#6d777a');m.roughness=.53;m.metalness=.37;}
      const entry=shell.find(s=>s.mesh===o);if(entry){for(const m of Array.isArray(entry.cut)?entry.cut:[entry.cut])if(m instanceof THREE.MeshStandardMaterial){m.color.set(o.name==='roof'?'#d5c7a4':'#6d777a');m.roughness=.53;m.metalness=.37;}}
    }
  }
  attach(world.modules);attach(world.rails);
  const panelMat=world.modules.material;
  const moduleTop=Array.isArray(panelMat)?panelMat[2]:panelMat;
  const baseEmission=moduleTop instanceof THREE.MeshStandardMaterial?moduleTop.emissive.clone():new THREE.Color();
  const baseIntensity=moduleTop instanceof THREE.MeshStandardMaterial?moduleTop.emissiveIntensity:0;
  // Routes on the physical floor, then branches to the BESS/PCS. One draw call per layer.
  const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
  const routes:THREE.Vector3[][]=[
    // Trace the actual plinth, corner trim and pitched roof, rather than a floating rectangle.
    [V(-L/2-.24,.94,-W/2-.24),V(L/2+.24,.94,-W/2-.24),V(L/2+.24,.94,W/2+.24),V(-L/2-.24,.94,W/2+.24),V(-L/2-.24,.94,-W/2-.24)],
    [V(-L/2-.46,.94,W/2+.33),V(-L/2-.46,H+.12,W/2+.33),V(-L/2-.46,H+world.layout.ridgeHeightM+.20,0),V(L/2+.46,H+world.layout.ridgeHeightM+.20,0)],
    [V(-L/2-.46,H+.12,-W/2-.33),V(-L/2-.46,H+world.layout.ridgeHeightM+.20,0)],
    [V(-L/2-.46,H+.12,W/2+.33),V(L/2+.46,H+.12,W/2+.33)],
    [V(-L/2-.46,H+.12,-W/2-.33),V(L/2+.46,H+.12,-W/2-.33)],
    [V(-L/2+1,1.04,-W/2+1),V(L/2-1,1.04,-W/2+1),V(L/2-1,1.04,W/2-1),V(-L/2+1,1.04,W/2-1),V(-L/2+1,1.04,-W/2+1)],
    [V(-L/2+1,1.08,0),V(L/2-1,1.08,0)], [V(-L/2+1,1.08,-W/2+1),V(-L/2+1,1.08,0)],
    ...Array.from({length:6},(_,i)=>[V(15+i*1.7,1.08,-W/2+1),V(15+i*1.7,1.08,-5.8),V(15+i*1.7,2.9,-5.8)]),
    ...Array.from({length:3},(_,i)=>[V(17+i*2.8,1.08,0),V(17+i*2.8,1.08,4),V(17+i*2.8,2,4)]),
    ...[-18,-9,0,9].map(x=>[V(x,1.08,-W/2+1),V(x,1.08,0),V(x,1.08,W/2-1)]),
    [V(-L/2+.2,1,0),V(-L/2+.2,H+.45,0),V(18,H+.45,0)]
  ];
  const exteriorCount=5;
  const segmentsFor=(rs:THREE.Vector3[][])=>rs.flatMap(r=>r.slice(1).map((p,i)=>[r[i],p] as const));
  const segments=segmentsFor(routes),exteriorSegments=segmentsFor(routes.slice(0,exteriorCount)),interiorSegments=segmentsFor(routes.slice(exteriorCount));
  const cylinder=new THREE.CylinderGeometry(1,1,1,6,1,true);
  const makeLines=(color:string,r:number,routeSegments=segments)=>{
    const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const mesh=new THREE.InstancedMesh(cylinder,mat,routeSegments.length);
    const up=V(0,1,0);
    routeSegments.forEach(([a,b],i)=>{const d=b.clone().sub(a);q.setFromUnitVectors(up,d.clone().normalize());mesh.setMatrixAt(i,m.compose(a.clone().add(b).multiplyScalar(.5),q,sc.set(r,d.length(),r)));});
    mesh.instanceMatrix.needsUpdate=true;root.add(mesh);return mat;
  };
  const gold=makeLines('#ffbd32',.10,exteriorSegments),goldHalo=makeLines('#ff981d',.25,exteriorSegments),innerGold=makeLines('#ffbd32',.10,interiorSegments),innerHalo=makeLines('#ff981d',.25,interiorSegments),blue=makeLines('#51deff',.08),blueHalo=makeLines('#0e84ff',.23);
  const paths=routes.map(()=>new THREE.CurvePath<THREE.Vector3>());
  routes.forEach((r,i)=>r.slice(1).forEach((p,j)=>paths[i].add(new THREE.LineCurve3(r[j],p))));
  const dotsGeo=new THREE.BufferGeometry();const pos=new Float32Array(paths.length*3*3);dotsGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const dotMat=new THREE.PointsMaterial({color:'#d3f8ff',size:.44,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
  const dots=new THREE.Points(dotsGeo,dotMat);dots.frustumCulled=false;root.add(dots);
  const yellow=new THREE.Color('#ffe629'),haloYellow=new THREE.Color('#ffd82d'),orange=new THREE.Color('#ff8b24'),red=new THREE.Color('#ff2405'),haloOrange=new THREE.Color('#ff981d'),haloRed=new THREE.Color('#ff2809'),hot=new THREE.Color('#fff0c9');
  const flashLamp=new THREE.PointLight('#ff4210',0,12,2);flashLamp.position.set(10,1.3,0);root.add(flashLamp);
  let state=industrialCinemaAt(0,reduced),warmColor=industrialWarmColorAt(0),ignition=cinemaIgnitionAt(0,reduced),overdrive=cinemaOverdriveAt(0,reduced),last=-1;
  function setProgress(T:number){
    if(T===last)return false;last=T;state=industrialCinemaAt(T,reduced);warmColor=industrialWarmColorAt(T);ignition=cinemaIgnitionAt(T,reduced);overdrive=cinemaOverdriveAt(T,reduced);
    const cutaway=industrialCutawayAt(T,reduced);
    clipX.constant=L/2+2-L*cutaway.x-2*cutaway.opening;
    clipZ.constant=z0+W/2+2-W*cutaway.z-2*cutaway.opening;
    for(const s of shell){const mat=state.opening>.001?s.cut:s.original;if(s.mesh.material!==mat)s.mesh.material=mat;}
    const ms=Array.isArray(world.modules.material)?world.modules.material[2]:world.modules.material;
    if(ms instanceof THREE.MeshStandardMaterial){ms.emissive.copy(baseEmission);if(state.active)ms.emissive.lerp(new THREE.Color(state.blue>state.amber?'#078eff':'#ffad23'),Math.max(state.amber,state.blue));ms.emissiveIntensity=baseIntensity+Math.max(state.amber,state.blue)*.42;}
    root.visible=state.active&&(state.opening>.001||state.amber>.001||state.blue>.001);
    lit.visible=state.opening>.001;
    tick(0);return true;
  }
  let clock=0,packetPhase=0;
  function tick(dt:number){if(!root.visible)return;clock+=dt;const pulse=.88+.12*Math.sin(clock*(3.5+overdrive.heat*5));
    gold.color.copy(yellow).lerp(orange,warmColor).lerp(red,overdrive.heat).lerp(hot,ignition.burst*.42);goldHalo.color.copy(haloYellow).lerp(haloOrange,warmColor).lerp(haloRed,overdrive.heat);
    innerGold.color.copy(gold.color);innerHalo.color.copy(goldHalo.color);
    flashLamp.intensity=ignition.burst*72+overdrive.heat*15;
    gold.opacity=Math.min(1,state.amber*.92*pulse+ignition.charge*.65);goldHalo.opacity=Math.min(.88,state.amber*.20+ignition.burst*.72);
    innerGold.opacity=gold.opacity*state.opening;innerHalo.opacity=goldHalo.opacity*state.opening;
    blue.opacity=Math.min(1,state.blue*.96*pulse+ignition.burst*.58);blueHalo.opacity=Math.min(.64,state.blue*.23+ignition.burst*.45);
    dotMat.opacity=Math.min(1,Math.max(state.amber,state.blue,ignition.charge)*.95+ignition.burst*.4);dotMat.size=.44+ignition.burst*.85;dotMat.color.set(state.blue>state.amber?'#c7f7ff':warmColor>.5?'#ffd095':'#fff1aa');
    packetPhase+=dt*(.19+overdrive.heat*.9);paths.forEach((p,i)=>{for(let j=0;j<3;j++){const t=(packetPhase+j/3+i*.071)%1;const v=p.getPoint(t);pos.set([v.x,v.y,v.z],(i*3+j)*3);}});
    dotsGeo.setDrawRange(0,(state.opening>.2?paths.length:exteriorCount)*3);
    dotsGeo.attributes.position.needsUpdate=true;
  }
  root.visible=false;
  return {setProgress,tick,get active(){return root.visible&&!reduced},get opening(){return state.opening}};
}
