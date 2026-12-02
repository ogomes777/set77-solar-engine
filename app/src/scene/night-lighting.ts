import * as THREE from 'three';
import {NIGHT_LAMPS,LIT_ZONES,lampId,nightLevel} from '../experience/night-lighting-plan.ts';
import type {ZoneId} from '../experience/territory-plan.ts';
/** Instanced physical fixtures, additive pools and a fixed budget of nearby actual lights.
 * No shadow maps per streetlight; all fixtures use the same visual hour as the world. */
export function buildNightLighting(root:THREE.Group,height:(x:number,z:number)=>number,glow:THREE.Texture,quality:'high'|'low'){
 const group=new THREE.Group();group.name='territory_night_lighting';root.add(group);
 const anchors:Record<string,THREE.Vector3>={},parts:Record<string,THREE.Object3D[]>={};
 const poleMat=new THREE.MeshStandardMaterial({color:'#49525a',roughness:.58,metalness:.45});
 const headMat=new THREE.MeshStandardMaterial({color:'#ded9c7',roughness:.38,emissive:'#ffe3a6',emissiveIntensity:0});
 const poolMat=new THREE.MeshBasicMaterial({color:'#ffd49a',map:glow,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 const haloMat=new THREE.MeshBasicMaterial({color:'#fff0c1',map:glow,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
 const poleGeo=new THREE.CylinderGeometry(.065,.12,1,6),headGeo=new THREE.BoxGeometry(1.05,.19,.44),plane=new THREE.PlaneGeometry(1,1);
 const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),scale=new THREE.Vector3(),flat=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
 const sites=NIGHT_LAMPS.map(l=>({...l,y:Math.max(0,height(l.x,l.z))}));
 const pool=new THREE.InstancedMesh(plane,poolMat,sites.length),halo=new THREE.InstancedMesh(plane,haloMat,sites.length);
 const bulbs:THREE.Vector3[]=[];
 for(let i=0;i<sites.length;i++){const l=sites[i];const bulb=new THREE.Vector3(l.x,l.y+l.h,l.z);bulbs.push(bulb);
   matrix.compose(v.set(l.x,l.y+.10,l.z),flat,scale.set(l.radius,l.radius,1));pool.setMatrixAt(i,matrix);
   matrix.compose(bulb,flat,scale.set(3.2,3.2,1));halo.setMatrixAt(i,matrix);
 }
 pool.renderOrder=2;halo.renderOrder=2;group.add(pool,halo);
 for(const zone of [...LIT_ZONES,null] as Array<ZoneId|null>){
   const lamps=sites.filter(l=>l.zone===zone);if(!lamps.length)continue;
   const poles=new THREE.InstancedMesh(poleGeo,poleMat,lamps.length),heads=new THREE.InstancedMesh(headGeo,headMat,lamps.length);
   for(let i=0;i<lamps.length;i++){const l=lamps[i];
    matrix.compose(v.set(l.x,l.y+l.h/2,l.z),q,scale.set(1,l.h,1));poles.setMatrixAt(i,matrix);
    matrix.compose(v.set(l.x,l.y+l.h,l.z),q,scale.set(1,1,1));heads.setMatrixAt(i,matrix);
   }
   group.add(poles,heads);
   if(zone){const l=lamps[0];anchors[lampId(zone)]=new THREE.Vector3(l.x,l.y+l.h*.85,l.z);parts[lampId(zone)]=[poles,heads];}
 }
 const lights=Array.from({length:quality==='high'?3:2},()=>{const l=new THREE.PointLight('#ffe3b4',0,38,2);group.add(l);return l;});
 let level=0;
 return {anchors,parts,setNight(n:number){level=nightLevel(n);headMat.emissiveIntensity=level*5;poolMat.opacity=level*.62;haloMat.opacity=level*.34;pool.visible=halo.visible=level>.005;},
 updateNear(target:THREE.Vector3){
  if(level<.005){for(const l of lights)l.intensity=0;return;}
  const nearest=bulbs.map((p,i)=>({p,i,d:p.distanceToSquared(target)})).sort((a,b)=>a.d-b.d);
  for(let i=0;i<lights.length;i++){const l=lights[i],b=nearest[i];if(!b||b.d>180**2){l.intensity=0;continue;}l.position.copy(b.p);l.position.y-=.6;l.intensity=level*220;}
 }};
}
