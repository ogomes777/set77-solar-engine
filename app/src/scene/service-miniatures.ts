/** SET77 SOLAR ENGINE | Eight procedural, real 3D, transparent isometric miniatures.
 * One GPU renderer reused for all eight systems. No PNG sprites, GIF stutter or cropped atlases.
 * Illustrative infrastructure, not a construction specification or completed client work.
 */
import * as THREE from 'three';
import {createCoastalModel} from './coastal-models.ts';
export const MINIATURE_KINDS = ['industria','usina','residencia','carport','recarga','bess','operacao','agro','aeroporto','porto','estadio'] as const;
export type MiniatureKind = typeof MINIATURE_KINDS[number];
export type MiniatureState = { kind: MiniatureKind; progress: number; active: boolean };
type Part = { group: THREE.Group; y: number; order: number };
type MiniModel = { root: THREE.Group; parts: Part[]; energy: THREE.Mesh[]; path: THREE.CatmullRomCurve3; drone?: THREE.Group; operation?: (t:number)=>void };
const C = {
  plinth: 0x52615e, edge: 0x83918d, paper: 0xf3f1e9, concrete: 0xb4c0b9,
  glass: 0x162f52, blue: 0x214978, frame: 0xc6d4dd, steel: 0x667783,
  yellow: 0xffd832, green: 0x5b8654, asphalt: 0x3d4850, black: 0x233037,
  amber: 0xffd38b, red: 0xb75a44,
} as const;

const clamp01=(v:number)=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
const smooth=(v:number)=>{const t=clamp01(v);return t*t*(3-2*t)};
const standard=(hex:number,metalness=0,roughness=.68)=>new THREE.MeshStandardMaterial({color:hex,metalness,roughness});
const glass=()=>new THREE.MeshPhysicalMaterial({color:C.glass,metalness:.44,roughness:.20,clearcoat:1,clearcoatRoughness:.16});
function block(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number,metal=.04){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),standard(color,metal));
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function group(parent:THREE.Object3D,x=0,y=0,z=0){const p=new THREE.Group();p.position.set(x,y,z);parent.add(p);return p;}
function solar(panelParent:THREE.Object3D,x:number,y:number,z:number,w:number,d:number){
  const g=group(panelParent,x,y,z);
  block(g,w+.09,.10,d+.09,0,0,0,C.frame,.72);
  const cells=new THREE.Mesh(new THREE.BoxGeometry(w,.055,d),glass());cells.position.y=.076;g.add(cells);
  for(let j=1;j<4;j++)block(g,w,.009,.014,0,.109,-d/2+d*j/4,C.frame,.65);
  for(let j=1;j<6;j++)block(g,.012,.009,d,-w/2+w*j/6,.109,0,C.frame,.65);
  return g;
}
function slab(parent:THREE.Object3D,w:number,d:number){block(parent,w,.25,d,0,-.18,0,C.plinth);block(parent,w+.16,.07,d+.16,0,-.34,0,C.edge,.35);}
function register(model:MiniModel,p:THREE.Group,order:number){model.parts.push({group:p,y:p.position.y,order});}
function putPanels(p:THREE.Object3D,columns:number,rows:number,w:number,d:number,originX:number,originZ:number,spaceX:number,spaceZ:number,y=0){
  for(let r=0;r<rows;r++)for(let c=0;c<columns;c++)solar(p,originX+c*spaceX,y,originZ+r*spaceZ,w,d);
}
function tree(parent:THREE.Object3D,x:number,z:number){
  const p=group(parent,x,0,z);block(p,.12,1.0,.12,0,.42,0,0x78684e);
  const foliage=new THREE.Mesh(new THREE.IcosahedronGeometry(.47,1),standard(C.green));foliage.position.y=1.12;p.add(foliage);
  return p;
}
function car(parent:THREE.Object3D,x:number,z:number,color:number){
  const p=group(parent,x,.18,z);
  block(p,1.40,.37,.75,0,.17,0,color,.55);
  block(p,.85,.26,.62,-.06,.48,0,0x213b51,.3);
  for(const xx of [-.48,.48])for(const zz of [-.39,.39]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.13,12),standard(C.black,.24));
    wheel.rotation.x=Math.PI/2;wheel.position.set(xx,0,zz);p.add(wheel);
  }
  block(p,.07,.10,.49,.7,.24,0,0xffeac0,.15);
  return p;
}
function charger(parent:THREE.Object3D,x:number,z:number){
  const p=group(parent,x,0,z);
  block(p,.38,1.32,.40,0,.66,0,C.paper,.12);
  block(p,.24,.24,.035,0,.98,.218,0x203c62,.15);
  block(p,.14,.08,.04,0,.75,.225,C.yellow);
  return p;
}
function inverter(parent:THREE.Object3D,x:number,z:number){
  const p=group(parent,x,0,z);
  block(p,.74,1.02,.48,0,.51,0,C.paper,.26);
  block(p,.40,.20,.034,0,.72,.254,0x204165,.28);
  block(p,.15,.055,.038,.20,.33,.257,C.yellow);
  for(let i=0;i<4;i++)block(p,.42,.022,.04,0,.14+i*.07,.255,C.steel);
  return p;
}
/** Corporate logistics facility: corrugated cladding, articulated bay seals,
 * three loading docks, metallic roof and an attached glass administrative block. */
function warehouse(parent:THREE.Object3D,w=6.8,d=3.55){
 const p=group(parent);
 block(p,w,2.05,d,0,1.025,0,0x344451,.25);
 block(p,w+.22,.11,d+.18,0,2.11,0,0x7c8c99,.55);
 // Fine corrugated steel ribs create a recognizable industrial facade.
 for(let x=-w/2+.10;x<w/2;x+=.20)
   block(p,.045,1.91,.034,x,1.01,d/2+.028,0xa6b7bd,.40);
 for(const x of [-2.4,-.65,1.10]){
   block(p,1.29,1.38,.080,x,.82,d/2+.068,0x192c39,.35);
   for(let j=0;j<9;j++)block(p,1.10,.016,.012,x,.23+j*.13,d/2+.116,0x6b8292,.48);
   for(const dx of [-.68,.68]){
     block(p,.13,1.54,.15,x+dx,.78,d/2+.13,0x1b2730,.26);
     block(p,.22,.15,.23,x+dx,.20,d/2+.17,C.black,.15);
   }
   block(p,1.35,.16,.73,x,.14,d/2+.46,C.concrete,.15);
   block(p,1.53,.095,.17,x,1.58,d/2+.16,C.steel,.5);
 }
 // Two-storey administrative wing: contrasted window glazing and white framing.
 const office=group(p,w/2-.06,0,.13);
 block(office,1.36,2.08,2.20,0,1.04,0,C.paper,.08);
 block(office,1.54,.13,2.37,0,2.15,0,C.frame,.50);
 for(let floor=0;floor<2;floor++){
   for(let col=0;col<3;col++){
     block(office,.34,.67,.065,-.42+col*.43,.56+floor*.87,1.14,C.glass,.31);
     block(office,.04,.82,.09,-.65+col*.43,.56+floor*.87,1.17,C.frame,.60);
   }
   block(office,1.37,.045,.08,0,.18+floor*.88,1.18,C.frame,.50);
 }
 return p;
}
/** A true semi-trailer + tractor: separate cargo trailer, cab, windshield,
 * axle wheels, reflectors and structural ribbing. */
function semiTruck(parent:THREE.Object3D,x:number,z:number,accent:number){
 const p=group(parent,x,0,z);
 // White freight trailer pointing towards the loading docks (-Z).
 block(p,1.20,.88,1.46,0,.86,-.38,C.paper,.20);
 block(p,1.25,.08,1.54,0,1.32,-.38,C.frame,.48);
 block(p,1.25,.10,1.54,0,.37,-.38,C.steel,.28);
 for(let k=0;k<8;k++)block(p,.015,.77,.025,.612,.88,-1.05+k*.18,0xb8c4cc,.32);
 block(p,1.13,.78,.05,0,.86,.37,0xd3dbdf,.26);
 block(p,.03,.69,.063,0,.86,.41,C.steel,.52);
 // Dark chassis and explicit separate tractor cabin.
 block(p,1.02,.17,.96,0,.38,1.0,C.black,.20);
 block(p,1.02,.76,.72,0,.87,1.12,accent,.43);
 block(p,.90,.31,.061,0,1.05,1.49,0x133b59,.33);
 block(p,.99,.15,.08,0,.62,1.52,C.steel,.53);
 for(const s of [-1,1]){
   block(p,.12,.12,.06,s*.38,.47,1.59,C.amber,.12);
   block(p,.08,.11,.04,s*.48,.74,.42,C.red,.12);
 }
 for(const zz of [-.90,-.47,1.16])for(const xx of [-.55,.55]){
   const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.12,14),standard(C.black,.15));
   tyre.rotation.z=Math.PI/2;tyre.position.set(xx,.23,zz);p.add(tyre);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.086,.086,.126,12),standard(C.steel,.65));
   hub.rotation.z=Math.PI/2;hub.position.copy(tyre.position);p.add(hub);
 }
 return p;
}
function barn(parent:THREE.Object3D){
  const p=group(parent);
  block(p,4.4,1.75,2.9,0,.87,0,0xcbd0c3);
  const roof=block(p,4.7,.16,3.2,0,1.85,0,0x606d73,.25);
  roof.rotation.z=.055;
  block(p,1.05,1.25,.05,-.2,.66,1.49,0x556b66);
  return p;
}
function battery(parent:THREE.Object3D,x:number,z:number){
  const p=group(parent,x,0,z);
  block(p,1.42,2.04,.95,0,1.02,0,C.paper,.34);
  block(p,1.22,1.6,.045,0,1.07,.50,0xe0e5e5,.29);
  for(let i=0;i<6;i++)block(p,1.00,.032,.064,0,.48+i*.18,.533,C.steel,.6);
  block(p,.20,.055,.05,.4,1.84,.55,C.yellow,.2);
  return p;
}
function technician(parent:THREE.Object3D,x:number,z:number){
  const p=group(parent,x,0,z);const head=new THREE.Mesh(new THREE.SphereGeometry(.20,12,10),standard(0xffdfbd));head.position.y=1.45;p.add(head);
  block(p,.55,.68,.31,0,.90,0,C.yellow);
  for(const s of [-1,1])block(p,.14,.65,.15,s*.16,.33,0,C.black);
  block(p,.38,.10,.38,0,1.69,0,C.paper);
  return p;
}
function emptyModel():MiniModel{
 const root=new THREE.Group();return {root,parts:[],energy:[],path:new THREE.CatmullRomCurve3([
   new THREE.Vector3(-2,.4,0),new THREE.Vector3(0,1,.5),new THREE.Vector3(2,.4,0)
 ])};
}
/** Every service is built as independent scene geometry, not a flattened screenshot. */
export function createMiniatureModel(kind:MiniatureKind):MiniModel{
 const m=emptyModel(),root=m.root;const base=group(root);
 const wide=kind==='usina'?9.6:kind==='industria'?9.0:kind==='aeroporto'||kind==='porto'?8.9:8;
 slab(base,wide,6.1);register(m,base,0);
 const tech=group(root);register(m,tech,1);
 if(kind==='industria'){
   const h=warehouse(tech,6.8,3.55);h.position.set(-.20,0,-.78);
   const roof=group(root,-.20,0,-.78);
   putPanels(roof,6,3,1.01,.91,-2.86,-1.10,1.15,1.07,2.22);
   register(m,roof,2);
   const logistics=group(root);
   block(logistics,7.1,.035,1.26,-.22,-.008,2.24,C.asphalt,.22);
   for(const x of [-2.6,-.85,.90,2.65])
     block(logistics,.033,.012,1.12,x,.019,2.25,C.yellow,.15);
   semiTruck(logistics,-2.55,2.08,0x2d5a69);
   semiTruck(logistics,.95,2.08,0x526b87);
   inverter(logistics,3.55,2.18);
   register(m,logistics,3);
  }else if(kind==='usina'){
   const racks=group(root);register(m,racks,2);
   for(let row=0;row<4;row++)for(let col=0;col<5;col++){
     const p=solar(racks,-3.46+col*1.76,.73,-2.25+row*1.40,1.54,.92);
     p.rotation.x=-.19;
     block(racks,.11,.66,.11,p.position.x,.22,p.position.z,C.steel,.45);
   }
   inverter(tech,3.74,2.24);
 }else if(kind==='residencia'){
   block(tech,4.9,2.35,3.5,-.45,1.18,-.2,C.paper,.08);
   block(tech,5.2,.18,3.7,-.45,2.45,-.2,C.steel,.32);
   for(let j=0;j<3;j++)block(tech,.68,1.35,.06,-1.7+j*1.4,1.1,1.57,C.glass,.32);
   const roof=group(root);putPanels(roof,3,2,1.27,1.16,-2.02,-1.16,1.48,1.29,2.57);register(m,roof,2);
   const decor=group(root);tree(decor,2.8,-1.50);tree(decor,-3,2);inverter(decor,2.7,1.50);register(m,decor,3);
 }else if(kind==='carport'){
   const structure=group(root);
   for(let x=-2;x<=2;x+=2)for(const z of [-1.8,1.8])block(structure,.19,2.1,.19,x,1.01,z,C.steel,.5);
   block(structure,6.6,.20,4.85,0,2.18,0,C.frame,.5);register(m,structure,1.3);
   const roof=group(root);putPanels(roof,4,2,1.35,1.94,-2.4,-1.09,1.6,2.18,2.32);register(m,roof,2);
   const cars=group(root);for(let i=0;i<3;i++){car(cars,-1.9+i*1.92,.2,[C.paper,0x778f9d,0x254b7b][i]);charger(cars,-1.9+i*1.92,-2.45);}register(m,cars,3);
 }else if(kind==='recarga'){
   const station=group(root);
   for(let i=0;i<3;i++)charger(station,-2.5+i*2.2,-1.2);
   register(m,station,1);
   const cars=group(root);
   for(let i=0;i<3;i++)car(cars,-2.5+i*2.2,.90,[C.paper,0x57728a,0x294879][i]);
   register(m,cars,2);
   const solarRoof=group(root);putPanels(solarRoof,3,1,1.55,1.14,-1.95,-2.2,1.95,1.0,2.60);
   for(let x=-2.4;x<=2.4;x+=2.4)block(solarRoof,.1,2.30,.1,x,1.10,-2.2,C.steel,.5);
   register(m,solarRoof,3);
 }else if(kind==='bess'){
   const rack=group(root);for(let i=0;i<3;i++)battery(rack,-2.2+i*2.2,0);
   inverter(rack,2.5,2.0);register(m,rack,1.6);
   const roof=group(root);for(let i=0;i<4;i++){const p=solar(roof,-2.6+i*1.7,.63,-2.20,1.45,1.12);p.rotation.x=-.16;}register(m,roof,2.3);
 }else if(kind==='operacao'){
   const groundPanels=group(root);for(let row=0;row<3;row++)for(let col=0;col<4;col++){
     const p=solar(groundPanels,-2.7+col*1.7,.75,-2.0+row*1.5,1.48,1.08);p.rotation.x=-.17;
   }register(m,groundPanels,1.7);
   const people=group(root);technician(people,2.85,2.0);technician(people,-2.9,2.0);register(m,people,2.4);
   const drone=group(root);block(drone,.56,.12,.30,0,0,0,C.black,.55);
   for(const [x,z] of [[-.45,-.36],[.45,-.36],[-.45,.36],[.45,.36]]){
     block(drone,.70,.038,.07,x,0,z,C.frame,.5);
     const rotor=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.018,12),standard(C.steel,.5));
     rotor.position.set(x,.05,z);drone.add(rotor);
   }
   drone.position.set(-.1,3.1,.6);m.drone=drone;root.add(drone);
 }else if(kind==='aeroporto'||kind==='porto'){
   const coastal=createCoastalModel(kind);root.add(coastal.root);coastal.parts.forEach((p,i)=>register(m,p,1+i*.65));m.operation=coastal.tick;
 }else if(kind==='estadio'){
   const pitch=group(root);block(pitch,5.2,.06,3.0,0,.04,0,0x50874c);for(let i=0;i<6;i++)block(pitch,.85,.008,3.0,-2.15+i*.86,.079,0,i%2?0x4b8249:0x5b9654);
   for(const x of [-2.50,2.50,0])block(pitch,.025,.012,2.8,x,.09,0,C.paper);for(const z of [-1.4,1.4])block(pitch,5,.012,.025,0,.09,z,C.paper);
   const ring=new THREE.Mesh(new THREE.RingGeometry(.43,.46,40),new THREE.MeshBasicMaterial({color:C.paper,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.10;pitch.add(ring);register(m,pitch,1.3);
   const stands=group(root),roof=group(root);
   for(let i=0;i<24;i++){const a=i*Math.PI/12,x=Math.cos(a)*3.15,z=Math.sin(a)*2.05;const step=block(stands,.84,.4,.62,x,.28,z,i%2?C.paper:C.blue);step.rotation.y=-a+Math.PI/2;const p=solar(roof,Math.cos(a)*3.3,1.45,Math.sin(a)*2.2,.83,.62);p.rotation.y=-a+Math.PI/2;block(stands,.10,1.25,.10,Math.cos(a)*3.55,.65,Math.sin(a)*2.44,C.steel);}
   register(m,stands,2);register(m,roof,3);inverter(tech,3.6,2.6);
 }else if(kind==='agro'){
   const build=barn(tech);build.position.set(-.3,0,-.2);
   const roof=group(root,-.3,0,-.2);putPanels(roof,3,2,1.25,1.12,-1.4,-.85,1.38,1.18,2.04);register(m,roof,2);
   const crop=group(root);for(let i=0;i<6;i++)for(let j=0;j<2;j++){
     const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),standard(C.green));
     bush.position.set(-3.5+i*1.25,.15,2.45+j*.35);crop.add(bush);
   }
   block(crop,.75,1,.65,3.0,.5,.8,0x7294a1,.3);register(m,crop,2.7);
 }
 // A glowing yellow energy circuit. Motion represents generation, not electrical simulation.
 let start=new THREE.Vector3(-2.7,2.4,-1.4),end=new THREE.Vector3(2.75,.75,2.2);
 if(kind==='usina'){start.set(-3,.75,-1.7);end.set(3.7,.8,2.2);}
 if(kind==='bess'){start.set(-2.6,.75,-2.2);end.set(1.8,1.4,.3);}
 if(kind==='recarga'||kind==='carport'){start.set(-2,2.4,-1.6);end.set(2,.65,-1.1);}
 if(kind==='operacao'){start.set(-2,.8,-1.8);end.set(2.3,.7,2);}
 if(kind==='aeroporto'||kind==='porto'){start.set(-2.4,1.1,-.9);end.set(2.4,.3,2.2);}
 if(kind==='agro'){start.set(-1.7,2.2,-1.1);end.set(3,.8,.6);}
 m.path=new THREE.CatmullRomCurve3([start,new THREE.Vector3(start.x*.60,1.8,2.35),new THREE.Vector3(end.x*.50,.8,2.1),end]);
 const wire=new THREE.Mesh(new THREE.TubeGeometry(m.path,30,.019,5,false),new THREE.MeshBasicMaterial({color:C.yellow,transparent:true,opacity:.4}));
 root.add(wire);
 for(let i=0;i<4;i++){
   const dot=new THREE.Mesh(new THREE.SphereGeometry(.070,9,7),new THREE.MeshBasicMaterial({color:C.yellow}));
   root.add(dot);m.energy.push(dot);
 }
 return m;
}
function clearModel(model:MiniModel|undefined){
 if(!model)return;model.root.traverse(o=>{if(o instanceof THREE.Mesh){
   o.geometry.dispose();
   const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach((mat)=>mat.dispose());
 }});
}
export interface MiniatureController {
 show(kind:MiniatureKind):void;
 prepare(kind:MiniatureKind):void;
 setBuild(progress:number):void;
 setVisible(value:boolean):void;
 dispose():void;
}
/** One shared transparent WebGL renderer, moved into the current active media card. */
export function createServiceMiniature(host:HTMLElement,reducedMotion=false):MiniatureController{
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,matchMedia('(max-width: 720px)').matches?1.35:1.75));
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.32;
 const scene=new THREE.Scene();
 const camera=new THREE.OrthographicCamera(-6.6,6.6,5.5,-5.5,.1,100);
 camera.position.set(11,10,13);camera.lookAt(0,1.0,0);
 scene.add(new THREE.AmbientLight(0xffffff,2.1));
 const sun=new THREE.DirectionalLight(0xffe1ab,3.3);sun.position.set(-6,13,9);scene.add(sun);
 const rim=new THREE.DirectionalLight(0xa0ceff,2.2);rim.position.set(7,6,-8);scene.add(rim);
 const canvas=renderer.domElement;canvas.className='service-mini-canvas';
 canvas.setAttribute('aria-hidden','true');host.append(canvas);
 let model:MiniModel|undefined, kind:MiniatureKind|undefined, progress=1,visible=false,disposed=false;
 const prepared=new Map<MiniatureKind,MiniModel>();let fitExtent=6.8;
 const prepare=(next:MiniatureKind)=>{if(disposed||kind===next||prepared.has(next))return;prepared.set(next,createMiniatureModel(next));while(prepared.size>2){const oldest=prepared.keys().next().value;if(oldest===undefined)break;clearModel(prepared.get(oldest));prepared.delete(oldest);}};
 let raf=0, t0=performance.now(), pointerX=0,pointerY=0,velocityX=0,velocityY=0,targetX=0,targetY=0;
 let dragging:number|null=null,prevX=0,prevY=0,last=performance.now();
 const width=()=>Math.max(1,host.clientWidth),height=()=>Math.max(1,host.clientHeight);
 function resize(){
   const w=width(),h=height(),aspect=w/h;
   const extent=fitExtent/Math.min(1,aspect);
   camera.left=-extent*aspect;camera.right=extent*aspect;
   camera.top=extent;camera.bottom=-extent;camera.updateProjectionMatrix();
   renderer.setSize(w,h,false);
 }
 const ro=new ResizeObserver(resize);ro.observe(host);
 function step(now:number){
   if(!visible||disposed||!model){raf=0;return;}
   const dt=Math.min(.05,(now-last)/1000);last=now;
   velocityX+=(targetX-pointerX)*Math.min(1,dt*24);velocityX*=Math.max(0,1-dt*9);
   velocityY+=(targetY-pointerY)*Math.min(1,dt*24);velocityY*=Math.max(0,1-dt*9);
   pointerX+=velocityX;pointerY+=velocityY;
   const t=(now-t0)/1000;
   const build=reducedMotion?1:smooth(progress);
   const stage=model.root;
   stage.rotation.y=.10+pointerX*.22+(reducedMotion?0:Math.sin(t*.43)*.027);
   stage.rotation.x=pointerY*.11;
   stage.position.y=reducedMotion?0:Math.sin(t*1.15)*.075;
   for(const part of model.parts){
     const progressPart=reducedMotion?1:smooth((build*1.50-part.order*.125));
     part.group.position.y=part.y+(1-progressPart)*3.2;
     part.group.scale.setScalar(.83+.17*progressPart);
     part.group.visible=progressPart>.015;
   }
   for(let i=0;i<model.energy.length;i++){
     const dot=model.energy[i];const q=model.path.getPoint(((t*.18+i*.25)%1+1)%1);
     dot.position.copy(q);
     const energyOn=build>.55&&!reducedMotion;
     dot.visible=energyOn;dot.scale.setScalar(.70+.55*Math.sin(t*3+i*1.8)**2);
   }
   if(!reducedMotion&&build>.55)model.operation?.(t);
   if(model.drone){
     model.drone.position.y=3.15+(reducedMotion?0:Math.sin(t*1.9)*.2);
     model.drone.rotation.y=(reducedMotion?0:t*.50);
   }
   renderer.render(scene,camera);raf=requestAnimationFrame(step);
 }
 function wake(){if(!raf&&visible&&!disposed){last=performance.now();raf=requestAnimationFrame(step);}}
 function pointerMove(e:PointerEvent){
   const r=host.getBoundingClientRect();
   const dx=((e.clientX-r.left)/r.width-.5)*2,dy=((e.clientY-r.top)/r.height-.5)*2;
   if(dragging===e.pointerId){targetX=THREE.MathUtils.clamp(targetX+(e.clientX-prevX)/95,-1.5,1.5);targetY=THREE.MathUtils.clamp(targetY+(e.clientY-prevY)/100,-1.25,1.25);}
   else if(e.pointerType==='mouse'){targetX=THREE.MathUtils.clamp(dx,-.85,.85);targetY=THREE.MathUtils.clamp(dy,-.85,.85);}
   prevX=e.clientX;prevY=e.clientY;
 }
 const onDown=(e:PointerEvent)=>{if(!visible||!e.isPrimary)return;dragging=e.pointerId;prevX=e.clientX;prevY=e.clientY;host.setPointerCapture(e.pointerId);e.stopPropagation();};
 const onUp=(e:PointerEvent)=>{if(dragging!==e.pointerId)return;dragging=null;if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);targetX=0;targetY=0;};
 const onLeave=()=>{if(dragging===null){targetX=0;targetY=0;}};
 const onKey=(e:KeyboardEvent)=>{const a=.36;if(e.key==='ArrowLeft')targetX=-a;else if(e.key==='ArrowRight')targetX=a;else if(e.key==='ArrowUp')targetY=-a;else if(e.key==='ArrowDown')targetY=a;else return;e.preventDefault();};
 host.addEventListener('pointerdown',onDown);host.addEventListener('pointermove',pointerMove);host.addEventListener('pointerup',onUp);
 host.addEventListener('pointercancel',onUp);host.addEventListener('pointerleave',onLeave);host.addEventListener('keydown',onKey);
 host.addEventListener('keyup',onLeave);
 resize();
 return {
   prepare,
   show(next){
     if(disposed)return;if(kind===next)return;
     if(model){scene.remove(model.root);clearModel(model);}
     kind=next;model=prepared.get(next)??createMiniatureModel(next);prepared.delete(next);
     // Fit the complete model plus maximum assembly travel and cursor tilt inside the view.
     const box=new THREE.Box3().setFromObject(model.root);box.max.y+=3.4;const sphere=box.getBoundingSphere(new THREE.Sphere());fitExtent=Math.max(5.7,sphere.radius*1.13);camera.lookAt(sphere.center);resize();
     scene.add(model.root);progress=0;targetX=0;targetY=0;pointerX=0;pointerY=0;t0=performance.now();wake();
   },
   setBuild(value){progress=clamp01(value);wake();},
   setVisible(value){
     visible=value&&!document.hidden;if(!visible){cancelAnimationFrame(raf);raf=0;}else wake();
   },
   dispose(){
     if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();
     host.removeEventListener('pointerdown',onDown);host.removeEventListener('pointermove',pointerMove);
     host.removeEventListener('pointerup',onUp);host.removeEventListener('pointercancel',onUp);
     host.removeEventListener('pointerleave',onLeave);host.removeEventListener('keydown',onKey);
     host.removeEventListener('keyup',onLeave);clearModel(model);for(const cached of prepared.values())clearModel(cached);prepared.clear();renderer.dispose();canvas.remove();
   },
 };
}

/** Render complete model thumbnails once, in a single temporary GPU context.
 * Native scroll/hover swaps already-rendered previews; no assembly animation.
 * Yield between models and release every geometry and the context afterwards. */
export async function renderProjectThumbnails(items:ReadonlyArray<{kind:MiniatureKind;host:HTMLElement}>){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(320,192,false);renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-7,7,4.2,-4.2,.1,100);
 scene.add(new THREE.AmbientLight(0xffffff,2.1));const sun=new THREE.DirectionalLight(0xffe0ab,3.3);sun.position.set(-6,13,9);scene.add(sun);const rim=new THREE.DirectionalLight(0xa0ceff,2.2);rim.position.set(7,6,-8);scene.add(rim);
 try{for(const item of items){
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
   if(!item.host.isConnected)continue;
   const model=createMiniatureModel(item.kind);
   try{for(const p of model.parts){p.group.position.y=p.y;p.group.visible=true;p.group.scale.setScalar(1);}for(const dot of model.energy)dot.visible=false;
    scene.add(model.root);const box=new THREE.Box3().setFromObject(model.root),center=box.getCenter(new THREE.Vector3());camera.position.copy(center).add(new THREE.Vector3(11,10,13));camera.lookAt(center);camera.updateMatrixWorld(true);
    const projected=new THREE.Box3();for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])projected.expandByPoint(new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse));
    const half=Math.max((projected.max.y-projected.min.y)/2,(projected.max.x-projected.min.x)/2/(320/192))*1.08;
    camera.left=-half*320/192;camera.right=half*320/192;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
    renderer.render(scene,camera);const canvas=document.createElement('canvas');canvas.width=320;canvas.height=192;canvas.setAttribute('aria-hidden','true');canvas.getContext('2d')?.drawImage(renderer.domElement,0,0);item.host.append(canvas);item.host.dataset.rendered='true';
   }finally{scene.remove(model.root);clearModel(model);}
 }}finally{renderer.dispose();renderer.forceContextLoss();}
}
