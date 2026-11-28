/**
 * SET77 SOLAR | LUZ QUE VIRA CORRENTE
 * Fótons entrando nos módulos, reflexos de contato e resposta elétrica nas rotas existentes.
 * Não são feixes de energia subindo para o céu. Visual didático, sem cálculo de geração.
 * Instâncias em TODAS as aplicações FV, sem material duplicado por módulo.
 */
import * as THREE from 'three';
import type { World } from './world.ts';
import { BZ } from './world.ts';
import { proximityStrength, sunCaptureStrength } from '../experience/sun-capture-state.ts';

export type Quality = 'high' | 'low';
type Spot = { p: THREE.Vector3; n: THREE.Vector3; seed: number; outer: number };
const normalY = new THREE.Vector3(0,1,0);
const fract = (x:number)=>x-Math.floor(x);
const hash = (x:number)=>fract(Math.sin((x+7.7)*78.233)*43758.5453);
const PV_KEYS = [
  'casa_pv', 'estadio_pv', 'carport_pv', 'posto_pv', 'usina_mesas', 'curral_pv',
] as const;
const BUDGETS_HIGH:Record<string,number> = {
  casa_pv:30, estadio_pv:28, carport_pv:18, posto_pv:12, usina_mesas:92, curral_pv:52,
};
const BUDGETS_LOW:Record<string,number> = {
  casa_pv:12, estadio_pv:11, carport_pv:8, posto_pv:6, usina_mesas:32, curral_pv:20,
};
const OUTER:Record<string,number> = {
  industrial:100, casa_pv:100, estadio_pv:170, carport_pv:110,
  posto_pv:95, usina_mesas:320, curral_pv:245,
};

export function buildSunCapture(world:World,quality:Quality,reducedMotion:boolean,glow:THREE.Texture) {
  const group = new THREE.Group();group.name='solar_sunlight_capture';
  const high=quality==='high';
  const spots:Spot[]=[];
  const sampleCounts:Record<string,number>={};
  const panelNormal = (slope:'N'|'S')=>
    new THREE.Vector3(0,1,0).applyAxisAngle(new THREE.Vector3(1,0,0),(slope==='N'?-1:1)*world.layout.pitchRad).normalize();

  // Galpão: pontos diretamente do layout de módulos, que já possui inclinação e cotas reais.
  const layouts=world.layout.modules;
  const industrialCount=Math.min(layouts.length,high?90:34);
  for(let j=0;j<industrialCount;j++){
    const i=Math.min(layouts.length-1,Math.floor((j+.5)*layouts.length/industrialCount));
    const m=layouts[i],n=panelNormal(m.slope);
    const point=new THREE.Vector3(m.x,m.y+.16,m.z+BZ);
    const jitter=(hash(j*3)-.5)*.46;
    point.x+=jitter;point.addScaledVector(n,.05);
    spots.push({p:point,n,seed:hash(j+71),outer:OUTER.industrial});
  }

  // Casas, estádios, estacionamentos, postos, usinas e curral: amostra a face superior
  // das MALHAS FV da cena, incluindo a matriz de cada instância. Não usa posições inventadas.
  world.root.updateMatrixWorld(true);
  const box=new THREE.Box3(),instance=new THREE.Matrix4(),transform=new THREE.Matrix4();
  for(const key of PV_KEYS){
    const objs=world.parts[key]??[];
    const budgets=(high?BUDGETS_HIGH:BUDGETS_LOW)[key];
    if(!objs.length||!budgets)continue;
    const each=Math.max(1,Math.ceil(budgets/objs.length));
    const before=spots.length;
    let assigned=0;
    for(const obj of objs){
      const mesh=obj as THREE.Mesh;
      if(!mesh.geometry||assigned>=budgets)continue;
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
      if(!mesh.geometry.boundingBox)continue;
      box.copy(mesh.geometry.boundingBox);
      const count=mesh instanceof THREE.InstancedMesh?mesh.count:1;
      // Um Mesh representa um TELHADO INTEIRO. O limite anterior a "count=1"
      // criava só um fóton na casa e um no curral, quase invisíveis.
      // Para InstancedMesh, distribuímos várias amostras entre as mesas reais.
      const take=Math.min(each,budgets-assigned);
      for(let j=0;j<take;j++){
        const index=Math.min(count-1,Math.floor((j+.5)*count/take));
        if(mesh instanceof THREE.InstancedMesh){mesh.getMatrixAt(index,instance);transform.multiplyMatrices(mesh.matrixWorld,instance);}
        else transform.copy(mesh.matrixWorld);
        const n=normalY.clone().transformDirection(transform);
        if(n.y<0.15)continue;
        const k=assigned+j;
        // Sequência de baixa discrepância: cobre a superfície toda, sem pontos
        // agrupados num único canto ou brilho repetido em diagonal.
        const u=.06+.88*fract((k+.5)*.618033988749895+hash(key.length*11.3));
        const v=.08+.84*fract((k+.5)*.754877666246693+hash(key.length*29.7));
        const p=new THREE.Vector3(
          box.min.x+(box.max.x-box.min.x)*u,
          box.max.y+.025,
          box.min.z+(box.max.z-box.min.z)*v,
        ).applyMatrix4(transform);
        p.addScaledVector(n,.09);
        spots.push({p,n,seed:hash(k+key.length*13),outer:OUTER[key]});
      }
      assigned+=take;
    }
    sampleCounts[key]=spots.length-before;
  }

  const n=spots.length;
  const rayPositions=new Float32Array(n*6),rayColors=new Float32Array(n*6);
  const impactPositions=new Float32Array(n*3),impactColors=new Float32Array(n*3);
  const rayGeo=new THREE.BufferGeometry();
  rayGeo.setAttribute('position',new THREE.BufferAttribute(rayPositions,3).setUsage(THREE.DynamicDrawUsage));
  rayGeo.setAttribute('color',new THREE.BufferAttribute(rayColors,3).setUsage(THREE.DynamicDrawUsage));
  const dotsGeo=new THREE.BufferGeometry();
  dotsGeo.setAttribute('position',new THREE.BufferAttribute(impactPositions,3).setUsage(THREE.DynamicDrawUsage));
  dotsGeo.setAttribute('color',new THREE.BufferAttribute(impactColors,3).setUsage(THREE.DynamicDrawUsage));
  const rays=new THREE.LineSegments(rayGeo,new THREE.LineBasicMaterial({
    color:'#f4ffe8',vertexColors:true,opacity:.68,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,
  }));
  const dots=new THREE.Points(dotsGeo,new THREE.PointsMaterial({
    color:'#efffda',map:glow,size:quality==='high'?1.02:.76,sizeAttenuation:true,
    vertexColors:true,opacity:.60,transparent:true,blending:THREE.AdditiveBlending,
    depthWrite:false,toneMapped:false,
  }));
  rays.renderOrder=5;dots.renderOrder=6;
  rays.frustumCulled=false;dots.frustumCulled=false;
  group.add(rays,dots);

  const sun=new THREE.Vector3(0,1,0);
  const eye=new THREE.Vector3();
  let sunPower=0,clock=0,active=false;
  // Buffers e vetores persistentes: evita milhares de alocações JS durante um travelling.
  const from=new THREE.Vector3(),to=new THREE.Vector3(),dot=new THREE.Vector3();
  const update=()=>{
    let visible=0;
    for(let i=0;i<spots.length;i++){
      const sp=spots[i],idx=i*3,ri=i*6;
      const day=sunCaptureStrength(sun.y,sp.n.dot(sun),sunPower);
      const near=proximityStrength(eye.distanceTo(sp.p),14,sp.outer);
      const k=day*near;
      visible=Math.max(visible,k);
      // Traços discretos se aproximam da célula na direção da luz do sol.
      const phase=fract(sp.seed+clock*.31);
      const distance=.16+(1-phase)*(2.15+sp.seed*1.45);
      from.copy(sp.p).addScaledVector(sun,distance);
      to.copy(from).addScaledVector(sun,.20+.12*sp.seed);
      rayPositions.set([from.x,from.y,from.z,to.x,to.y,to.z],ri);
      // Sem brilho estourado: cada raio e contato recebe intensidade gradual de dia e distância.
      const r=k*(.38+.33*Math.sin(phase*Math.PI));
      rayColors.set([r*.80,r*.97,r*.77,r*.53,r*.69,r*.45],ri);
      const touch=Math.exp(-Math.pow((phase-.88)/.19,2));
      dot.copy(sp.p).addScaledVector(sp.n,.035+.025*Math.sin(clock*1.4+sp.seed*6));
      impactPositions.set([dot.x,dot.y,dot.z],idx);
      const c=k*(.16+.48*touch);
      impactColors.set([c*.84,c,c*.70],idx);
    }
    (rayGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate=true;
    (rayGeo.getAttribute('color') as THREE.BufferAttribute).needsUpdate=true;
    (dotsGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate=true;
    (dotsGeo.getAttribute('color') as THREE.BufferAttribute).needsUpdate=true;
    active=!reducedMotion && visible>.008;
    group.visible=active;
  };
  return {
    group,
    get active(){return active;},
    get count(){return spots.length;},
    get samplesByZone(){return {...sampleCounts};},
    setSun(direction:THREE.Vector3,intensity:number){
      if(sun.distanceToSquared(direction)<1e-8&&Math.abs(sunPower-intensity)<1e-4)return;
      sun.copy(direction).normalize();sunPower=intensity;
      update();
    },
    setCamera(position:THREE.Vector3){if(eye.distanceToSquared(position)<1e-6)return;eye.copy(position);update();},
    tick(dt:number){if(!active)return;clock+=Math.min(.05,Math.max(0,dt));update();},
  };
}
