/** SET77 SOLAR ENGINE | Eight procedural, real 3D, transparent isometric miniatures.
 * One GPU renderer reused for all eight systems. No PNG sprites, GIF stutter or cropped atlases.
 * Illustrative infrastructure, not a construction specification or completed client work.
 */
import * as THREE from 'three';
export const MINIATURE_KINDS = ['industria','usina','residencia','carport','recarga','bess','operacao','agro'] as const;
export type MiniatureKind = typeof MINIATURE_KINDS[number];
export type MiniatureState = { kind: MiniatureKind; progress: number; active: boolean };
type Part = { group: THREE.Group; y: number; order: number };
type MiniModel = { root: THREE.Group; parts: Part[]; energy: THREE.Mesh[]; path: THREE.CatmullRomCurve3; drone?: THREE.Group };
const C = {
  plinth: 0x52615e, edge: 0x83918d, paper: 0xf3f1e9, concrete: 0xb4c0b9,
  glass: 0x162f52, blue: 0x214978, frame: 0xc6d4dd, steel: 0x667783,
  yellow: 0xffd832, green: 0x5b8654, asphalt: 0x3d4850, black: 0x233037,
  amber: 0xffd38b, red: 0xb75a44,
} as const;
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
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
function warehouse(parent:THREE.Object3D,w=6,d=4.1){
  const p=group(parent);
  block(p,w,2.0,d,0,.99,0,C.paper);
  block(p,w+.25,.12,d+.22,0,2.05,0,C.steel,.3);
  for(let i=0;i<4;i++){
    const x=-w/2+.82+i*(w-1.64)/3;
    block(p,.78,1.1,.055,x,.69,d/2+.035,0x35424a,.36);
    block(p,.87,.055,.08,x,1.25,d/2+.08,C.edge,.3);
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
 const wide=kind==='usina'?9.6:kind==='industria'?9.0:8;
 slab(base,wide,6.1);register(m,base,0);
 const tech=group(root);register(m,tech,1);
 if(kind==='industria'){
   const h=warehouse(tech,6.8,4.2);h.position.set(-.15,0,-.3);
   const roof=group(root,-.15,.0,-.3);putPanels(roof,5,3,1.08,.82,-2.65,-1.5,1.22,.94,2.18);register(m,roof,2);
   const v=group(root);car(v,2.4,2.15,C.paper);register(m,v,3);
   inverter(v,-3.15,2.30);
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
   const drone=group(root);const body=block(drone,.56,.12,.30,0,0,0,C.black,.55);
   for(const [x,z] of [[-.45,-.36],[.45,-.36],[-.45,.36],[.45,.36]]){
     block(drone,.70,.038,.07,x,0,z,C.frame,.5);
     const rotor=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.018,12),standard(C.steel,.5));
     rotor.position.set(x,.05,z);drone.add(rotor);
   }
   drone.position.set(-.1,3.1,.6);m.drone=drone;root.add(drone);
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
 let raf=0, t0=performance.now(), pointerX=0,pointerY=0,velocityX=0,velocityY=0,targetX=0,targetY=0;
 let dragging:number|null=null,prevX=0,prevY=0,last=performance.now();
 const width=()=>Math.max(1,host.clientWidth),height=()=>Math.max(1,host.clientHeight);
 function resize(){
   const w=width(),h=height(),aspect=w/h;
   const extent=matchMedia('(max-width: 680px)').matches?6.2:5.5;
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
   show(next){
     if(disposed)return;if(kind===next)return;
     if(model){scene.remove(model.root);clearModel(model);}
     kind=next;model=createMiniatureModel(next);scene.add(model.root);progress=0;targetX=0;targetY=0;pointerX=0;pointerY=0;t0=performance.now();wake();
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
     host.removeEventListener('keyup',onLeave);clearModel(model);renderer.dispose();canvas.remove();
   },
 };
}
