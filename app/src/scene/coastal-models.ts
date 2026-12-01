/**
 * Original SET77 modular coastal infrastructure. Dimensions are illustrative.
 * Shared geometry between the territorial world and interactive assembly miniatures.
 */
import * as THREE from 'three';
export type CoastalKind='aeroporto'|'porto';
export interface CoastalModel{root:THREE.Group;parts:THREE.Group[];tick(t:number):void}
export function createCoastalModel(kind:CoastalKind,detail=true):CoastalModel{
 const root=new THREE.Group(),parts:THREE.Group[]=[];
 const g=(p:THREE.Object3D,x=0,y=0,z=0)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o;};
 const part=()=>{const p=g(root);parts.push(p);return p;};
 const unit=new THREE.BoxGeometry(1,1,1);
 const mats=new Map<number,THREE.MeshStandardMaterial>();
 const mat=(c:number)=>{let m=mats.get(c);if(!m){m=new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:.16});mats.set(c,m);}return m;};
 const B=(p:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{const o=new THREE.Mesh(unit,mat(c));o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o;};
 const concrete=0xa4acae,asphalt=0x444b52,white=0xe1e5e4,steel=0x75828a,blue=0x163e66,glass=0x183746,amber=0xf7c55c;
 const solar=(p:THREE.Object3D,x:number,y:number,z:number,w:number,d:number,nx:number,nz:number)=>{
  B(p,w+.05,.07,d+.05,x,y,z,steel);
  const cells=new THREE.InstancedMesh(unit,mat(blue),nx*nz),m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),scale=new THREE.Vector3(w/nx*.94,.035,d/nz*.94);let i=0;
  for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){m.compose(v.set(x-w/2+(a+.5)*w/nx,y+.055,z-d/2+(b+.5)*d/nz),q,scale);cells.setMatrixAt(i++,m);}p.add(cells);
 };
 const shed=(p:THREE.Object3D,x:number,z:number,w:number,d:number,h:number)=>{
  B(p,w,h,d,x,h/2,z,white);B(p,w+.12,.10,d+.12,x,h+.05,z,steel);solar(p,x,h+.13,z,w-.28,d-.28,Math.ceil(w*4),Math.ceil(d*4));
  for(let a=0;a<3;a++){const xx=x+(a-1)*w*.28;B(p,w*.22,h*.71,.035,xx,h*.40,z+d/2+.025,0x334551);for(let b=1;b<5;b++)B(p,w*.21,.016,.04,xx,b*h*.12,z+d/2+.048,steel);}
 };
 const battery=(p:THREE.Object3D,x:number,z:number)=>{B(p,.64,.48,.34,x,.26,z,white);B(p,.57,.30,.025,x,.26,z+.18,steel);B(p,.05,.21,.026,x+.23,.27,z+.20,0x20c9a1);for(let i=0;i<4;i++)B(p,.38,.013,.028,x,.17+i*.06,z+.196,0x445660);};
 const wheel=new THREE.CylinderGeometry(.09,.09,.07,10).rotateZ(Math.PI/2);
 const truck=(p:THREE.Object3D,x:number,z:number)=>{const t=g(p,x,0,z);B(t,.31,.17,.28,0,.17,.28,white);B(t,.28,.10,.025,0,.20,.43,glass);B(t,.31,.27,.66,0,.21,-.21,blue);for(const dx of [-.17,.17])for(const dz of [-.37,-.16,.27]){const o=new THREE.Mesh(wheel,mat(asphalt));o.position.set(dx,.09,dz);t.add(o);}return t;};
 const aircraft=(p:THREE.Object3D,x:number,z:number)=>{const j=g(p,x,.12,z);
  const fus=new THREE.Mesh(new THREE.CapsuleGeometry(.115,1.18,5,16).rotateX(Math.PI/2),mat(white));fus.position.y=.16;j.add(fus);
  const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.116,12,8).scale(.82,.63,1.18),mat(glass));cockpit.position.set(0,.20,.57);j.add(cockpit);
  const wing=(side:number)=>{const shape=new THREE.Shape();shape.moveTo(side*.075,.28);shape.lineTo(side*.71,-.15);shape.lineTo(side*.69,-.29);shape.lineTo(side*.075,-.13);shape.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false}),mat(white));m.rotation.x=Math.PI/2;m.position.y=.15;j.add(m);};wing(-1);wing(1);
  B(j,.53,.032,.19,0,.27,-.57,white);B(j,.04,.33,.24,0,.37,-.55,white);
  for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.27,12).rotateX(Math.PI/2),mat(steel));e.position.set(s*.16,.21,-.37);j.add(e);for(let i=0;i<6;i++)B(j,.008,.047,.05,s*.112,.21,.33-i*.105,glass);}
  return j;
 };
 const container=(p:THREE.Object3D,x:number,y:number,z:number,c:number)=>{B(p,.86,.32,.34,x,y+.16,z,c);for(let i=0;i<7;i++)B(p,.018,.27,.012,x-.36+i*.12,y+.16,z+.176,steel);};
 const base=part();B(base,8.8,.09,6,0,-.045,0,concrete);
 const structure=part(),roof=part(),activity=part();
 let moving:((t:number)=>void)[]=[];
 if(kind==='aeroporto'){
  B(base,8.5,.025,1.12,0,.015,-2.28,asphalt);for(let i=0;i<12;i++)B(base,.32,.012,.045,-3.85+i*.69,.034,-2.28,white);
  for(const x of [-4,4])for(let i=0;i<5;i++)B(base,.26,.013,.075,x,.036,-2.67+i*.16,white);
  B(base,8.3,.028,2.12,0,.017,.52,asphalt);B(base,.56,.028,2.1,2.92,.018,-1.12,asphalt);
  for(let i=0;i<9;i++)B(base,.16,.015,.035,-3.7+i*.88,.038,.5,amber);
  shed(structure,-2.28,-.8,2.75,1.42,.88);shed(structure,.6,-.87,2.55,1.35,.83);
  B(structure,2.5,.7,1.15,-2.15,.35,2.05,white);B(structure,2.46,.46,.04,-2.15,.42,2.645,glass);solar(roof,-2.15,.79,2.05,2.32,1.02,10,4);
  B(structure,.32,1.32,.32,3.7,.66,-.65,white);B(structure,.72,.30,.66,3.7,1.43,-.65,glass);B(structure,.78,.09,.72,3.7,1.62,-.65,steel);B(structure,.035,.34,.035,3.7,1.82,-.65,steel);
  for(let i=0;i<3;i++)battery(activity,1.75+i*.78,2.48);
  const a=aircraft(activity,-1.9,.56);a.rotation.y=Math.PI/2;
  const b=aircraft(activity,.67,.88);b.rotation.y=-Math.PI/2;
  const taxi=aircraft(activity,0,-2.28);taxi.rotation.y=Math.PI/2;
  moving.push(t=>{taxi.position.x=-3.25+6.5*((t*.035)%1);});
  const tug=truck(activity,2.6,1.56);tug.rotation.y=Math.PI/2;moving.push(t=>{tug.position.x=2.25+.4*Math.sin(t*.65);});
 }else{
  B(base,8.8,.035,1.45,0,.005,2.28,0x16617c);
  B(base,8.8,.16,.22,0,.04,1.47,steel);
  shed(structure,-2.42,-1.85,3.55,1.54,.93);shed(structure,2.25,-1.86,2.42,1.46,.86);
  for(let i=0;i<3;i++)battery(roof,-3.55+i*.72,.91);
  const colors=[0xb74c37,0x2d5d90,0xe2d1a8,0x6b8f8a];
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)for(let n=0;n<1+(i+j)%3;n++)container(activity,-1.2+i*.89,n*.35,-.68+j*.42,colors[(i+j+n)%4]);
  for(const x of [-2.1,2.1]){
    const crane=g(structure,x,0,1.32);
    for(const dx of [-.47,.47])for(const dz of [-.24,.24])B(crane,.095,1.6,.095,dx,.80,dz,blue);
    B(crane,1.12,.15,.68,0,1.58,0,blue);B(crane,.14,.13,1.65,0,1.78,.39,steel);B(crane,.33,.27,.33,0,1.74,-.28,amber);
    const hook=g(activity,x,0,1.9);B(hook,.035,.58,.035,0,1.18,0,steel);B(hook,.53,.24,.31,0,.79,0,0xb74c37);moving.push(t=>{hook.position.y=.18+.07*Math.sin(t*.52+x);});
  }
  const ship=g(activity,0,.03,2.36);const hullShape=new THREE.Shape();hullShape.moveTo(-2.65,-.44);hullShape.lineTo(1.98,-.44);hullShape.quadraticCurveTo(2.73,-.25,2.87,0);hullShape.quadraticCurveTo(2.73,.25,1.98,.44);hullShape.lineTo(-2.65,.44);hullShape.closePath();
  const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape,{depth:.35,bevelEnabled:true,bevelSize:.06,bevelThickness:.04,bevelSegments:1}),mat(0x142e48));hull.rotation.x=-Math.PI/2;ship.add(hull);
  B(ship,4.7,.11,.82,-.10,.32,0,0xb34f39);B(ship,.65,.64,.72,-2.06,.7,0,white);B(ship,.66,.14,.73,-2.06,.97,0,glass);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)for(let n=0;n<2;n++)container(ship,-1.15+i*.94,.43+n*.35,-.23+j*.46,colors[(i+j+n)%4]);
  moving.push(t=>{ship.position.y=.03+.012*Math.sin(t*.8);ship.rotation.x=.009*Math.sin(t*.65);});
  const tr=truck(activity,-3,.25);tr.rotation.y=Math.PI/2;moving.push(t=>{tr.position.x=-3.5+1.0*((t*.1)%1);});
 }
 // A separate carport canopy over the ground-support service lane.
 const x=kind==='aeroporto'?1.4:-3.1,z=kind==='aeroporto'?2.0:.05;
 for(const dx of [-.62,.62])for(const dz of [-.38,.38])B(roof,.065,.55,.065,x+dx,.275,z+dz,steel);
 solar(roof,x,.61,z,1.43,.94,6,4);
 // Collapse static repeated boxes per local group and material, preserving the transform of animated aircraft, cranes and ships.
 if(!detail){const batches=(p:THREE.Object3D)=>{const sets=new Map<THREE.Material,THREE.Mesh[]>();for(const child of [...p.children])if(child instanceof THREE.Mesh&&!(child instanceof THREE.InstancedMesh)&&child.geometry===unit&&!Array.isArray(child.material)){const a=sets.get(child.material)||[];a.push(child);sets.set(child.material,a);}for(const [material,list] of sets)if(list.length>3){const im=new THREE.InstancedMesh(unit,material,list.length);list.forEach((mesh,i)=>{mesh.updateMatrix();im.setMatrixAt(i,mesh.matrix);p.remove(mesh);});p.add(im);}for(const child of [...p.children])if(child instanceof THREE.Group)batches(child);};batches(root);}
 if(detail)for(const p of parts){p.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});}
 return {root,parts,tick(t:number){for(const fn of moving)fn(t);}};
}
