import * as THREE from 'three';
import {NIGHT_LAMPS,LIT_ZONES,lampId,nightLevel} from '../experience/night-lighting-plan.ts';
import {STADIUM,type ZoneId} from '../experience/territory-plan.ts';
/** Physical fixtures remain instanced per zone; explicit inspection override never affects the film. */
export function buildNightLighting(root:THREE.Group,height:(x:number,z:number)=>number,glow:THREE.Texture,quality:'high'|'low'){
 const group=new THREE.Group();group.name='territory_night_lighting';root.add(group);
 const anchors:Record<string,THREE.Vector3>={},parts:Record<string,THREE.Object3D[]>={};
 const poleMat=new THREE.MeshStandardMaterial({color:'#49525a',roughness:.58,metalness:.45});
 const poleGeo=new THREE.CylinderGeometry(.065,.12,1,6),headGeo=new THREE.BoxGeometry(1.05,.19,.44),plane=new THREE.PlaneGeometry(1,1);
 const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),scale=new THREE.Vector3(),flat=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
 const sites=NIGHT_LAMPS.map(l=>({...l,y:Math.max(0,height(l.x,l.z))}));
 const batches=new Map<ZoneId|null,{head:THREE.MeshStandardMaterial;pool:THREE.InstancedMesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>;halo:THREE.InstancedMesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>}>();
 const bulbs:Array<{p:THREE.Vector3;zone:ZoneId|null}>=[];
 for(const zone of [...LIT_ZONES,null] as Array<ZoneId|null>){
  const lamps=sites.filter(l=>l.zone===zone);if(!lamps.length)continue;
  const head=new THREE.MeshStandardMaterial({color:'#ded9c7',roughness:.38,emissive:'#ffe3a6',emissiveIntensity:0});
  const poolMat=new THREE.MeshBasicMaterial({color:'#ffd49a',map:glow,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const haloMat=new THREE.MeshBasicMaterial({color:'#fff0c1',map:glow,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  const poles=new THREE.InstancedMesh(poleGeo,poleMat,lamps.length),heads=new THREE.InstancedMesh(headGeo,head,lamps.length),pool=new THREE.InstancedMesh(plane,poolMat,lamps.length),halo=new THREE.InstancedMesh(plane,haloMat,lamps.length);
  for(let i=0;i<lamps.length;i++){const l=lamps[i],bulb=new THREE.Vector3(l.x,l.y+l.h,l.z);bulbs.push({p:bulb,zone});
   matrix.compose(v.set(l.x,l.y+l.h/2,l.z),q,scale.set(1,l.h,1));poles.setMatrixAt(i,matrix);
   matrix.compose(bulb,q,scale.set(1,1,1));heads.setMatrixAt(i,matrix);
   matrix.compose(v.set(l.x,l.y+.10,l.z),flat,scale.set(l.radius*1.25,l.radius*1.25,1));pool.setMatrixAt(i,matrix);
   matrix.compose(bulb,flat,scale.set(4.8,4.8,1));halo.setMatrixAt(i,matrix);
  }
  pool.renderOrder=2;halo.renderOrder=2;group.add(poles,heads,pool,halo);batches.set(zone,{head,pool,halo});
  if(zone){const l=lamps[0];anchors[lampId(zone)]=new THREE.Vector3(l.x,l.y+l.h*.85,l.z);parts[lampId(zone)]=[poles,heads];}
 }
 // Existing roof reflectors also illuminate the actual field; no extra poles inside the pitch.
 for(let i=0;i<8;i++){const a=i*Math.PI/4;bulbs.push({p:new THREE.Vector3(STADIUM.x+Math.cos(a)*(STADIUM.roofIn[0]+.8),STADIUM.roofY-.8,STADIUM.z+Math.sin(a)*(STADIUM.roofIn[1]+.8)),zone:'estadio'});}
 const lights=Array.from({length:quality==='high'?3:2},()=>{const l=new THREE.PointLight('#ffe3b4',0,60,2);group.add(l);return l;});
 let level=0,override:ZoneId|null=null,enabled=false;
 const intensity=(z:ZoneId|null)=>override!==null&&z===override?(enabled?Math.max(.72,level):0):level;
 function paint(){for(const [z,b] of batches){const k=intensity(z);b.head.emissiveIntensity=k*9;b.pool.material.opacity=k*.86;b.halo.material.opacity=k*.57;b.pool.visible=b.halo.visible=k>.005;}}
 return {anchors,parts,setNight(n:number){const next=nightLevel(n);if(Math.abs(next-level)<.001)return;level=next;paint();},setZoneOverride(z:ZoneId|null,on:boolean){if(z===override&&on===enabled)return;override=z;enabled=on;paint();},
 updateNear(target:THREE.Vector3){const nearest:typeof bulbs=[];const distances:number[]=[];for(const b of bulbs){if(intensity(b.zone)<=.005)continue;const d=b.p.distanceToSquared(target);if(d>180**2)continue;let i=0;while(i<distances.length&&distances[i]<=d)i++;if(i>=lights.length)continue;nearest.splice(i,0,b);distances.splice(i,0,d);if(nearest.length>lights.length){nearest.pop();distances.pop();}}
  for(let i=0;i<lights.length;i++){const l=lights[i],b=nearest[i];if(!b){l.intensity=0;continue;}l.position.copy(b.p);l.position.y-=.6;l.distance=b.zone==='estadio'?115:60;l.intensity=intensity(b.zone)*(b.zone==='estadio'?4200:560);}
 }};
}
