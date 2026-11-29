/**
 * SET77 SOLAR | O SOL ENCONTRA A ARQUITETURA
 *
 * Uma única camada cinematográfica sobre as placas REAIS do telhado industrial:
 * pequenos fótons descem na direção física do sol e desaparecem nas células,
 * que respondem com reflexos breves. Fluxo elétrico permanece no sistema
 * buildFlow já existente. Sem eletricidade irradiando das plantas ou céu.
 *
 * 2 draw calls / nenhum asset novo / progresso de aparição só pelo scroll.
 */
import * as THREE from 'three';
import type { World } from './world.ts';
import { BZ } from './world.ts';
import { solarSceneStrength } from '../experience/hero-solar-story.ts';

type Quality = 'high' | 'low';
type Impact = { point: THREE.Vector3; seed: number };

const fract = (v:number) => v - Math.floor(v);
const hash = (n:number) => fract(Math.sin((n+13)*71.427) * 43758.5453);

export function createHeroSolarArrival(world: World, glow: THREE.Texture, quality: Quality, reducedMotion: boolean) {
  const group = new THREE.Group();
  group.name = 'set77_hero_solar_photons';
  group.visible = false;

  // A grade 3D existente é a fonte da posição, sem inventar células sobre a mata.
  const cells = world.layout.modules;
  const count = Math.min(cells.length, quality === 'high' ? 56 : 22);
  const impacts: Impact[] = [];
  for(let i=0;i<count;i++){
    const at = Math.min(cells.length-1,Math.floor((i+.43)*cells.length/count));
    const c=cells[at];
    const point=new THREE.Vector3(c.x + (hash(i*3)-.5)*.45, c.y+.27, c.z+BZ);
    impacts.push({point,seed:hash(i*9+37)});
  }

  // Um buffer para todos os traços, outro para todos os reflexos.
  const shafts = new Float32Array(count*6);
  const tones = new Float32Array(count*6);
  const contacts = new Float32Array(count*3);
  const contactColors = new Float32Array(count*3);
  const shaftGeo=new THREE.BufferGeometry();
  shaftGeo.setAttribute('position',new THREE.BufferAttribute(shafts,3).setUsage(THREE.DynamicDrawUsage));
  shaftGeo.setAttribute('color',new THREE.BufferAttribute(tones,3));
  const contactGeo=new THREE.BufferGeometry();
  contactGeo.setAttribute('position',new THREE.BufferAttribute(contacts,3));
  contactGeo.setAttribute('color',new THREE.BufferAttribute(contactColors,3));
  const shaftMat=new THREE.LineBasicMaterial({
    vertexColors:true,transparent:true,opacity:0,
    blending:THREE.AdditiveBlending,depthTest:true,depthWrite:false,toneMapped:false,
  });
  const contactMat=new THREE.PointsMaterial({
    map:glow,vertexColors:true,size:quality==='high'?1.24:1,
    sizeAttenuation:true,transparent:true,opacity:0,
    blending:THREE.AdditiveBlending,depthTest:true,depthWrite:false,toneMapped:false,
  });
  const lines=new THREE.LineSegments(shaftGeo,shaftMat);
  const spots=new THREE.Points(contactGeo,contactMat);
  lines.name='sunlight_incident_streaks';spots.name='photovoltaic_cell_glints';
  lines.frustumCulled=false;spots.frustumCulled=false;
  group.add(lines,spots);
  for(let i=0;i<count;i++){
    const p=impacts[i],ix=i*3,li=i*6;
    contacts.set([p.point.x,p.point.y,p.point.z],ix);
    const warmth=.78+.18*p.seed;
    // Não é gradiente gigante nem fio neon: branco-sol e champanhe discretos.
    tones.set([warmth,warmth*.85,warmth*.56,.26,.23,.13],li);
    contactColors.set([.95,.85,.55],ix);
  }

  const sun=new THREE.Vector3(0,1,0);
  const from=new THREE.Vector3(),to=new THREE.Vector3();
  let sunlight=0,story=0,clock=0,strength=0;
  let active=false;

  const updateStrength=()=>{
    strength=solarSceneStrength(story,sun.y,sunlight);
    const visible = strength > .008 && !reducedMotion && count > 0;
    group.visible=visible;
    active=visible;
    // Composição pontual: não estoura o SOLAR ENERGY verde nem a leitura do telhado.
    shaftMat.opacity=.46*strength;
    contactMat.opacity=.42*strength;
  };

  const paint=()=>{
    for(let i=0;i<count;i++){
      const {point,seed}=impacts[i];
      // Fótons caem de cima até a placa, sem emissões que sobem para o sol.
      const phase=fract(seed + clock*(.13+.045*seed));
      const dist=.18+(1-phase)*(7.4+4.1*seed);
      from.copy(point).addScaledVector(sun,dist);
      to.copy(from).addScaledVector(sun,.82+.7*seed);
      const a=i*6;
      shafts.set([from.x,from.y,from.z,to.x,to.y,to.z],a);
    }
    (shaftGeo.attributes.position as THREE.BufferAttribute).needsUpdate=true;
  };
  paint();

  return {
    group,
    get active(){return active;},
    get count(){return count;},
    get intensity(){return strength;},
    setStory(progress:number){
      story=Number.isFinite(progress)?Math.min(1,Math.max(0,progress)):0;
      updateStrength();
    },
    setSun(direction:THREE.Vector3,intensity:number){
      sun.copy(direction).normalize();
      sunlight=intensity;
      updateStrength();
      if(active)paint();
    },
    tick(dt:number){
      if(!active)return;
      clock+=Math.min(.05,Math.max(0,dt));
      paint();
    },
  };
}
