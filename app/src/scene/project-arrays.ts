import * as THREE from 'three';
import type {World} from './world.ts';
import type {ZoneId} from '../experience/territory-plan.ts';
import {visualCount} from '../experience/project-live.ts';
type ArrayRecord={original:THREE.Mesh;tiles:THREE.InstancedMesh;maximum:number;backing?:THREE.Mesh};
export function buildProjectArrays(world:World){
 const records=new Map<ZoneId,ArrayRecord[]>();
 const specs=[['casa','casa_pv',12,3],['carport','carport_pv',Math.round(38/1.134),2],['usina','usina_mesas',24,2]] as const;
 function prepare(zone:ZoneId){
  if(records.has(zone))return records.get(zone)!;
  const list:ArrayRecord[]=[];records.set(zone,list);
  const spec=specs.find(s=>s[0]===zone);if(!spec)return list;
  const [,key,cols,rows]=spec;
  world.root.updateMatrixWorld(true);
  for(const o of world.parts[key]??[]){
   if(!(o instanceof THREE.Mesh)||!o.parent)continue;
   o.geometry.computeBoundingBox();const box=o.geometry.boundingBox!;const size=box.getSize(new THREE.Vector3());
   const nx=cols,nz=rows,base=o instanceof THREE.InstancedMesh?o.count:1,total=base*nx*nz;
   const g=new THREE.BoxGeometry(size.x/nx*.975,Math.max(.035,size.y),size.z/nz*.98);
   const order=o.geometry.getAttribute('aOrder');if(order)g.setAttribute('aOrder',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(order.getX(0)),1));
   const tiles=new THREE.InstancedMesh(g,o.material,total);tiles.name='project_live_'+key;tiles.castShadow=true;tiles.receiveShadow=true;
   const m=new THREE.Matrix4(),instance=new THREE.Matrix4(),local=new THREE.Matrix4();o.updateMatrix();
   let i=0;for(let b=0;b<base;b++){if(o instanceof THREE.InstancedMesh)o.getMatrixAt(b,instance);else instance.identity();
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
     local.makeTranslation(box.min.x+(x+.5)*size.x/nx,box.min.y+size.y*.5,box.min.z+(z+.5)*size.z/nz);
     m.copy(o.matrix).multiply(instance).multiply(local);tiles.setMatrixAt(i++,m);
    }
   }
   tiles.instanceMatrix.needsUpdate=true;tiles.computeBoundingSphere();tiles.visible=false;o.parent.add(tiles);
   let backing:THREE.Mesh|undefined;
   if(zone==='carport'){backing=new THREE.Mesh(o.geometry,new THREE.MeshStandardMaterial({color:'#747c83',roughness:.7,metalness:.35}));backing.position.copy(o.position);backing.quaternion.copy(o.quaternion);backing.scale.copy(o.scale);backing.position.y-=.055;backing.visible=false;o.parent.add(backing);}
   list.push({original:o,tiles,maximum:total,backing});
  }
  return list;
 }
 let active:ZoneId|null=null,last=-1,maximum=0,shown=0;
 function restore(){if(active==='industrial')world.setModulesShown(world.layout.modules.length);for(const list of records.values())for(const r of list){r.original.visible=true;r.tiles.visible=false;if(r.backing)r.backing.visible=false;}}
 return {apply(zone:ZoneId|null,count:number){
  if(active===zone&&last===count)return {shown,maximum};
  if(active!==zone){restore();active=zone;}last=count;shown=maximum=0;
  if(zone==='industrial'){maximum=world.layout.modules.length;shown=visualCount(count,maximum);world.setModulesShown(shown);}
  else if(zone){const list=prepare(zone);maximum=list.reduce((a,r)=>a+r.maximum,0);shown=visualCount(count,maximum);let left=shown;
    for(const r of list){r.original.visible=false;r.tiles.visible=true;r.tiles.count=Math.min(left,r.maximum);left-=r.tiles.count;if(r.backing)r.backing.visible=true;}
  }
  return {shown,maximum};
 }};
}
