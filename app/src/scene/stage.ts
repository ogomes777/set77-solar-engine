/**
 * Runtime WebGL do explorador. Carregado sob demanda (chunk separado) — nunca bloqueia o LCP.
 * Renderização sob demanda: o loop só roda durante movimento de câmera, transição de luz ou fluxo animado.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { buildWorld, BZ, type World } from './world.ts';
import { buildFlow } from './flow.ts';
import {buildProjectArrays} from './project-arrays.ts';
import { createIndustrialCinema } from './industrial-cinema.ts';
import { createLiveCinema } from './cinema-live.ts';
import { buildSunCapture } from './sun-capture.ts';
import { createHeroBacktype } from './hero-backtype.ts';
import { createCinematicNetwork } from './cinematic-network.ts';
import { createEarthCityHandoff } from './earth-city-handoff.ts';
import type { FilmPose } from './camera-rig.ts';
import { HOTSPOTS, type PartKey } from './hotspots.ts';
import { LIGHT_BEACONS, beaconRange } from './light-beacons.ts';
import { applyFilmOrbit, dragOrbit, resumeOrbit, type FilmOrbitOffset } from '../experience/film-orbit.ts';
import { ZONES, type ZoneId } from '../experience/territory-plan.ts';
import { lightAt, sunDirection } from './daylight.ts';
import { glowTexture } from './textures.ts';
import type { FlowStepId } from '../core/solar-engine.ts';
import type {ComponentKind,OperationSnapshot} from '../experience/operation-model.ts';
import { explodeAt, type LayerKey } from '../experience/exploded.ts';
import { heroPanelMotionAt } from '../experience/hero-panel-motion.ts';

export type Quality = 'high' | 'low';
export type ViewPreset = 'overview' | 'roof' | 'equipment' | 'aerial';
export type StageMode = 'film' | 'inspect';
export interface ProjectedHotspot { id: string; x: number; y: number; visible: boolean }
export interface ProjectedBeacon { id: string; x: number; y: number; distance: number; visible: boolean }
export interface ProjectedHeroPanel { x: number; y: number; width: number; height: number; visible: boolean }
interface ProjectPreview {canvas:HTMLCanvasElement;zone:ZoneId;count:number;variant?:string;dimensionable:boolean;onResult:(shown:number,maximum:number)=>void}
export interface StageOptions {
  canvas: HTMLCanvasElement;
  quality: Quality;
  reducedMotion: boolean;
  hour: number;
  onProject?: (list: ProjectedHotspot[]) => void;
  onBeaconProject?: (list: ProjectedBeacon[]) => void;
  onHeroPanelProject?: (panel: ProjectedHeroPanel) => void;
  onPick?: (hotspotId: string) => void;
  onContextLost?: () => void;
  onFirstFrame?: () => void;
}

const VIEWS: Record<ViewPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [-78, 46, 66], target: [-2, 3, BZ + 6] },
  roof: { pos: [-30, 40, 34], target: [2, 9, BZ] },
  equipment: { pos: [-46, 9, 18], target: [-27, 2.2, BZ + 7] },
  aerial: { pos: [-10, 210, 70], target: [0, 0, BZ + 4] },
};
const ease = {
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t: number) => 1 - Math.pow(1 - t, 3),
};
interface Tween { start: number; dur: number; fn: (k: number) => void; ease: (t: number) => number; done?: () => void }

export function createStage(opts: StageOptions) {
  const { canvas, quality, reducedMotion } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === 'high', powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: false });
  renderer.localClippingEnabled=true;
  const dprCap = quality === 'high' ? 1.5 : 1.0;
  // Bound total pixels, not just DPR: 4K monitors otherwise shade over 18M pixels.
  const pixelBudget=quality==='high'?2300000:1050000;
  const resolutionCap=()=>Math.min(window.devicePixelRatio||1,dprCap,Math.sqrt(pixelBudget/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
  renderer.setPixelRatio(resolutionCap());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.environmentIntensity = 0.3; // o Sky de Preetham tem radiância alta; IBL só complementa o sol
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.3, 4000);
  const world: World = buildWorld(quality);
  const projectArrays=buildProjectArrays(world);
  const previewCamera=new THREE.PerspectiveCamera(42,1,.3,4000);
  let projectPreview:ProjectPreview|null=null,previewKey='',previewDirty=false;
  let equipmentId:string|null=null,equipmentOn=false;
  let operationBalance:{zone:ZoneId;id:string;kind:ComponentKind;enabled:boolean;snapshot:OperationSnapshot}|null=null;
  const operationMarker=new THREE.Mesh(new THREE.TorusGeometry(.75,.035,8,48),new THREE.MeshBasicMaterial({color:'#ffdc70',transparent:true,opacity:.8,depthWrite:false,toneMapped:false}));
  operationMarker.rotation.x=-Math.PI/2;operationMarker.visible=false;scene.add(operationMarker);
  const storageGauge=new THREE.Group();storageGauge.visible=false;scene.add(storageGauge);
  const gaugeMat=new THREE.MeshBasicMaterial({color:'#f4d26d',toneMapped:false}),gaugeEmpty=new THREE.MeshBasicMaterial({color:'#263741',toneMapped:false,transparent:true,opacity:.8});
  const gaugeBars=Array.from({length:10},(_,i)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(.20,.48,.09),gaugeEmpty);mesh.position.x=(i-4.5)*.235;storageGauge.add(mesh);return mesh;});
  // Equipment-local demonstrators: existing architecture and original meshes stay intact.
  // Each unit gets its own moving parts and phase; no simulated field telemetry.
  type EquipmentMotion = {group:THREE.Group;update:(time:number,level:number)=>void};
  const equipmentMotions=new Map<string,EquipmentMotion[]>();
  let mechanicalTime=0,mechanicalLevel=0;
  const motorDark=new THREE.MeshStandardMaterial({color:0x17232b,roughness:.35,metalness:.65});
  const motorMetal=new THREE.MeshStandardMaterial({color:0xa4b4bf,roughness:.35,metalness:.72});
  const motorGold=new THREE.MeshBasicMaterial({color:0xffd36c,toneMapped:false});
  const motorBlue=new THREE.MeshBasicMaterial({color:0x8edfff,toneMapped:false});
  function equipmentDetails(id:string):EquipmentMotion[]{
    const cached=equipmentMotions.get(id);if(cached)return cached;
    const result:EquipmentMotion[]=[];equipmentMotions.set(id,result);
    const keys=id==='curral_ventilacao'?['curral_agua']:id==='posto_bombas'||id==='posto_recarga'||id==='carport_recarga'?[id]:[];
    for(const key of keys)for(const [index,obj] of (world.parts[key]??[]).entries()){
      const group=new THREE.Group();group.name='operation_detail_'+key;group.visible=false;obj.add(group);
      const phase=index*.77;
      const add=(geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=group)=>{const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
      if(key==='posto_bombas'){
        // Visible educational motor cutaway and dispenser status, not fuel-delivery simulation.
        add(new THREE.BoxGeometry(.94,.43,.05),motorDark,0,.57,.33);
        const bars=Array.from({length:6},(_,i)=>add(new THREE.BoxGeometry(.095,.09,.025),motorGold,(i-2.5)*.14,.57,.37));
        add(new THREE.CylinderGeometry(.245,.245,.075,24).rotateX(Math.PI/2),motorDark,0,-.25,.35);
        const rotor=new THREE.Group();rotor.position.set(0,-.25,.41);group.add(rotor);
        add(new THREE.CylinderGeometry(.07,.07,.055,12).rotateX(Math.PI/2),motorMetal,0,0,0,rotor);
        for(let i=0;i<5;i++){const blade=add(new THREE.BoxGeometry(.075,.16,.035),motorMetal,0,0,0,rotor);const angle=i*Math.PI*2/5;blade.position.set(Math.sin(angle)*.125,Math.cos(angle)*.125,0);blade.rotation.z=-angle;}
        const hose=new THREE.CatmullRomCurve3([new THREE.Vector3(.55,.46,.12),new THREE.Vector3(.82,.12,.18),new THREE.Vector3(.76,-.75,.25),new THREE.Vector3(.60,-.30,.31)]);
        add(new THREE.TubeGeometry(hose,24,.025,6,false),motorDark,0,0,0);
        result.push({group,update:(t,l)=>{rotor.rotation.z=-(t*4+phase);bars.forEach((b,i)=>{b.visible=l>.03&&i<=Math.floor((t*3+phase)%6);});}});
      }else if(key==='curral_agua'){
        const rings=Array.from({length:3},()=>{const ring=add(new THREE.TorusGeometry(.31,.018,6,32),new THREE.MeshBasicMaterial({color:0x8edfff,transparent:true,opacity:0,depthWrite:false,toneMapped:false}),0,.36,0);ring.rotation.x=-Math.PI/2;return ring;});
        const nozzle=add(new THREE.CylinderGeometry(.065,.065,.42,10),motorMetal,0,.56,0);nozzle.rotation.z=Math.PI/2;
        const drops=Array.from({length:5},()=>add(new THREE.SphereGeometry(.045,8,6),motorBlue,0,.55,0));
        result.push({group,update:(t,l)=>{rings.forEach((r,i)=>{const k=(t*.7+i/3+phase)%1;r.scale.setScalar(.35+k*3.3);(r.material as THREE.MeshBasicMaterial).opacity=(1-k)*l*.7;});drops.forEach((d,i)=>{const k=(t*1.7+i/5+phase)%1;d.position.set(.15+k*.42,.62+.1*Math.sin(k*Math.PI)-.25*k,0);d.visible=l>.03;});}});
      }else{
        const carport=key==='carport_recarga',w=carport?.35:.5,h=carport?1.5:2,depth=carport?.5:.8;
        add(new THREE.BoxGeometry(w*.76,h*.24,.045),motorDark,0,h*.26,depth/2+.025);
        const bars=Array.from({length:5},(_,i)=>add(new THREE.BoxGeometry(w*.60,.045,.025),motorBlue,0,h*.16+i*h*.035,depth/2+.055));
        const cable=new THREE.CatmullRomCurve3([new THREE.Vector3(w*.5,h*.25,0),new THREE.Vector3(w*.9,-h*.16,.12),new THREE.Vector3(w*.95,-h*.45,.24),new THREE.Vector3(w*.65,-h*.13,depth*.66),new THREE.Vector3(w*.52,h*.12,depth*.55)]);
        add(new THREE.TubeGeometry(cable,24,.022,6,false),motorDark,0,0,0);
        const terminal=cable.getPoint(1);add(new THREE.BoxGeometry(.09,.15,.09),motorMetal,terminal.x,terminal.y,terminal.z);
        const pulses=Array.from({length:3},()=>add(new THREE.SphereGeometry(.032,8,6),motorBlue,0,0,0));
        result.push({group,update:(t,l)=>{bars.forEach((b,i)=>{b.visible=l>.03&&i<=Math.floor((t*1.4+phase)%5);});pulses.forEach((p,i)=>{p.position.copy(cable.getPoint((t*.55+i/3+phase)%1));p.visible=l>.03;});}});
      }
    }
    return result;
  }
  function resetEquipmentDetails(){for(const entries of equipmentMotions.values())for(const item of entries)item.group.visible=false;mechanicalLevel=0;mechanicalTime=0;}
  function tickEquipment(dt:number){
    if(!equipmentId)return false;
    const target=equipmentOn?1:0;
    mechanicalLevel+=(target-mechanicalLevel)*(1-Math.exp(-dt*5));
    if(!target&&mechanicalLevel<.008)mechanicalLevel=0;
    mechanicalTime+=dt*mechanicalLevel;
    for(const item of equipmentDetails(equipmentId)){item.group.visible=true;item.update(mechanicalTime,mechanicalLevel);}
    if(equipmentId==='curral_ventilacao')for(const o of world.parts.curral_ventilacao??[]){const blades=o.getObjectByName('working_fan_blades');if(blades)blades.rotation.y+=dt*12*mechanicalLevel;}
    return mechanicalLevel>0;
  }
  const industrialCinema=createIndustrialCinema(world,reducedMotion);
  const liveCinema=createLiveCinema(reducedMotion,quality);
  scene.add(world.root);
  // Letreiro 3D preso ao galpão, com máscara visual limitada ao plano do telhado.
  const heroBackdrop = createHeroBacktype(quality === 'high' ? 1000 : 680, renderer.capabilities.maxTextureSize);
  scene.add(heroBackdrop.group);

  // ── céu físico + cúpula noturna + estrelas
  // Preetham só alimenta o ambiente (reflexos). O céu VISÍVEL é uma cúpula art-directed com keyframes por horário.
  const sky = new Sky();
  const su = sky.material.uniforms;
  su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.82;
  // Prebake the same layered noise into a small repeatable tile once.
  // One filtered lookup instead of sixteen transcendental hashes per screen pixel.
  const cloudSize=128,cloudPixels=new Uint8Array(cloudSize*cloudSize*4);
  const hash=(x:number,y:number)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  const noise=(u:number,v:number,n:number)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,fx=a*a*(3-2*a),fy=b*b*(3-2*b);const h=(dx:number,dy:number)=>hash((i+dx)%n,(j+dy)%n);return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(0,0),h(1,0),fx),THREE.MathUtils.lerp(h(0,1),h(1,1),fx),fy);};
  for(let y=0;y<cloudSize;y++)for(let x=0;x<cloudSize;x++){const u=x/cloudSize,v=y/cloudSize,k=(y*cloudSize+x)*4,n=Math.round(255*(.55*noise(u,v,4)+.28*noise(u,v,8)+.12*noise(u,v,16)+.05*noise(u,v,32)));cloudPixels.set([n,n,n,255],k);}
  const cloudMap=new THREE.DataTexture(cloudPixels,cloudSize,cloudSize);cloudMap.wrapS=cloudMap.wrapT=THREE.RepeatWrapping;cloudMap.minFilter=THREE.LinearFilter;cloudMap.magFilter=THREE.LinearFilter;cloudMap.needsUpdate=true;
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: 1 }, heroMood: { value: 0 }, cloudTime: { value: 0 }, cloudNight: { value: 0 }, cloudMap: {value:cloudMap} },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunCol; uniform vec3 sunDir; uniform float glow; uniform float heroMood; uniform float cloudTime; uniform float cloudNight; uniform sampler2D cloudMap; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = clamp((d.y + .015) * mix(3.25, 11.0, heroMood), 0.0, 1.0);
        vec3 c = mix(horizon, top, smoothstep(0.0, 1.0, pow(h, 0.65)));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        c += sunCol * (pow(s, 9.0) * 0.19 + pow(s, 72.0) * 0.67 + pow(s, 1500.0) * 2.1) * glow;
        vec2 cp=d.xz/max(.12,d.y+.18)*2.5+vec2(cloudTime*.008,cloudTime*.003);
        float density=d.y>.045?texture2D(cloudMap,cp*.25).r:0.;float cloud=smoothstep(.52,.72,density)*smoothstep(.045,.2,d.y)*(1.-heroMood*.5);
        vec3 cloudCol=mix(mix(horizon*.78+vec3(.19),vec3(.78,.81,.83),smoothstep(.5,.8,density)),top*.85+vec3(.035),cloudNight);
        c=mix(c,cloudCol,cloud*.68);
        if (d.y < 0.0) c = mix(c, horizon * 0.7, clamp(-d.y * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), skyMat); skyDome.renderOrder = -2; skyDome.name = 'sky_dome';
  scene.add(skyDome);
  const starGeo = new THREE.BufferGeometry();
  { const n = quality === 'high' ? 1400 : 700; const p = new Float32Array(n * 3); let s = 9;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n; i++) { const u = r() * Math.PI * 2, y = 0.08 + r() * 0.92, c = Math.sqrt(1 - y * y); p.set([Math.cos(u) * c * 1300, y * 1300, Math.sin(u) * c * 1300], i * 3); }
    starGeo.setAttribute('position', new THREE.BufferAttribute(p, 3)); }
  const glow = glowTexture();
  const starMat = new THREE.PointsMaterial({ map: glow, size: 7, sizeAttenuation: true, color: '#dfe8ff', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  const stars = new THREE.Points(starGeo, starMat); stars.renderOrder = -1; scene.add(stars);

  // ── luzes
  const hemi = new THREE.HemisphereLight('#bcd6ec', '#5d5b48', 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6ea', 3); sun.castShadow = true;
  const sm = quality === 'high' ? 2048 : 1024;
  sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3; sun.shadow.blurSamples = 12;
  Object.assign(sun.shadow.camera, { left: -82, right: 82, top: 62, bottom: -62, near: 1, far: 420 });
  sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  const moon = new THREE.DirectionalLight('#9fb4ff', 0); moon.position.set(60, 140, -80); scene.add(moon);
  scene.fog = new THREE.Fog('#dfe6ea', 140, 950);
  /** Sol e frustum de sombra acompanham o ponto de interesse (território de ~1,2 km); passo fixo evita tremulação. */
  let shadowHalf = 82;
  const sunAnchor = new THREE.Vector3();
  function placeSun(focus: THREE.Vector3, dist: number) {
    const step = 16; sunAnchor.set(Math.round(focus.x / step) * step, 0, Math.round(focus.z / step) * step);
    sun.target.position.copy(sunAnchor); sun.target.updateMatrixWorld();
    sun.position.copy(dir).multiplyScalar(320).add(sunAnchor);
    const want = THREE.MathUtils.clamp(Math.round((dist * 0.85) / 20) * 20, 80, 240);
    if (want !== shadowHalf) { shadowHalf = want; const c = sun.shadow.camera; c.left = -want; c.right = want; c.top = want * 0.76; c.bottom = -want * 0.76; c.far = 900; c.updateProjectionMatrix(); }
  }

  // ── fluxo
  const flow = buildFlow(world, glow, reducedMotion);
  scene.add(flow.group);
  // Fótons chegam às células solares e pulsos CC seguem pelos cabos existentes.
  // Um único lote de pontos/raios atende galpão, casas, estádio, carport, posto, usina e curral.
  const sunCapture = buildSunCapture(world,quality,reducedMotion,glow);
  scene.add(sunCapture.group);
  const cinematicNetwork = createCinematicNetwork(quality, reducedMotion, world);
  scene.add(cinematicNetwork.root);
  const earthCity=createEarthCityHandoff(world,quality,reducedMotion);
  scene.add(earthCity.root);

  // ── ambiente (reflexos do céu nos módulos), regenerado com throttle
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); const envSky = new Sky(); envSky.scale.setScalar(1000); envScene.add(envSky);
  let envRT: THREE.WebGLRenderTarget | null = null; let lastEnv = -1e9; let envPending = false;
  let envTimer=0,envHour=NaN,finaleBusy=false;
  function deferEnv(){
    if(Number.isFinite(envHour)&&Math.abs(hour-envHour)<.35){envPending=false;clearTimeout(envTimer);return;}
    envPending=true;clearTimeout(envTimer);
    if(finaleBusy)return;
    envTimer=window.setTimeout(()=>{if(active&&!document.hidden&&!finaleBusy){updateEnv(true);invalidate();}},650);
  }
  function updateEnv(force = false) {
    const now = performance.now();
    if (!force && now - lastEnv < 220) { envPending = true; return; }
    lastEnv = now; envPending = false;envHour=hour;clearTimeout(envTimer);
    for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG'] as const) envSky.material.uniforms[k].value = su[k].value;
    envSky.material.uniforms.sunPosition.value.copy(su.sunPosition.value);
    envSky.material.uniforms.showSunDisc.value = 0; envSky.material.uniforms.cloudCoverage.value = 0;
    const rt = pmrem.fromScene(envScene, 0, 0.1, 2000, { size: quality === 'high' ? 256 : 128 } as never);
    scene.environment = rt.texture; envRT?.dispose(); envRT = rt;
  }

  // ── iluminação por horário
  let hour = opts.hour;
  const dir = new THREE.Vector3();
  function applyLighting(h: number) {
    hour = h;
    const L = lightAt(h);
    sunDirection(h, dir);
    world.coastalLight(dir,L.horizon,L.sun,L.top);
    flow.setProduction(operationBalance?operationBalance.snapshot.dc>.001:dir.y > 0.01);
    if(operationBalance)flow.setBalance(operationBalance.snapshot);
    sunCapture.setSun(dir,L.sunI);
    su.sunPosition.value.copy(dir);
    su.turbidity.value = L.turbidity; su.rayleigh.value = L.rayleigh;
    skyMat.uniforms.top.value.copy(L.top); skyMat.uniforms.horizon.value.copy(L.horizon); skyMat.uniforms.heroMood.value = 0; skyMat.uniforms.cloudNight.value=L.night;
    skyMat.uniforms.sunDir.value.copy(dir); skyMat.uniforms.sunCol.value.copy(L.sun); skyMat.uniforms.glow.value = THREE.MathUtils.clamp(1 - dir.y * 2.2, 0.15, 1) * (dir.y > -0.12 ? 1 : 0);
    hemi.color.copy(L.sky); hemi.groundColor.copy(L.ground); hemi.intensity = L.hemi;
    const up = dir.y > -0.02;
    sun.color.copy(L.sun); sun.intensity = up ? L.sunI : 0; sun.castShadow = up && L.sunI > 0.05;
    placeSun(controls ? controls.target : sunAnchor, camera.position.distanceTo(controls ? controls.target : sunAnchor));
    glowBase = THREE.MathUtils.clamp(1 - dir.y * 3.2, 0.3, 1) * 1.1 + L.night * 2.1; world.life.uGlow.value = glowBase * (1 + 1.8 * cityBurst);
    (scene.fog as THREE.Fog).color.copy(L.horizon).lerp(L.fog, 0.35);
    renderer.toneMappingExposure = L.exposure * 1.55; // AgX é mais conservador que ACES
    moon.intensity = 1.35 * L.night;
    starMat.opacity = Math.max(0, L.night - 0.35) * 1.5;
    for (const n of world.nightMaterials) n.mat.emissiveIntensity = n.max * L.night * 1.45;
    for (const g of world.nightGlows) g.mat.opacity = Math.min(1,g.max * L.night * 1.35);
    world.nightLighting.setNight(L.night);
    // Direct lighting stays continuous; expensive PMREM only follows a settled clock.
    scene.environmentIntensity=.3*(1-.78*L.night);
    deferEnv();
    invalidate();
  }

  // ── câmera e controles (órbita limitada)
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 16; controls.maxDistance = 175;
  controls.minPolarAngle = 0.22; controls.maxPolarAngle = 1.32;
  controls.screenSpacePanning = false; controls.panSpeed = 0.6; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.8;
  controls.cursor.set(0, 0, BZ + 4); controls.maxTargetRadius = 46;
  controls.zoomToCursor = false;
  const v0 = VIEWS.overview;
  camera.position.set(...v0.pos); controls.target.set(...v0.target); controls.update();
  camera.setFocalLength(35);
  let mode: StageMode = 'inspect';
  let lockedFov = false; // em modo filme a lente vem do diretor
  let returning = false;
  const filmEye = new THREE.Vector3(), filmTarget = new THREE.Vector3();
  let filmOffset: FilmOrbitOffset = {yaw:0,pitch:0}, filmProgress: number | null = null, filmDragging = false;
  function poseFilmOrbit() {
    applyFilmOrbit(filmEye, filmTarget, filmOffset, camera.position);
    controls.target.copy(filmTarget); camera.lookAt(filmTarget); invalidate();
  }
  let lastExplode = -1;
  let zone: ZoneId = 'industrial';
  let glowBase = 1, cityBurst = 0; let heroPose: ReturnType<typeof explodeAt> | null = null;
  // A mesma placa macro é usada no hero e depois na desmontagem, sem instância duplicada.
  let heroPreviewLift = 0; const t0 = performance.now();let coastalElapsed=0;
  const heroPointerTarget = new THREE.Vector2();
  const heroPointerValue = new THREE.Vector2();
  const heroPointerVelocity = new THREE.Vector2();
  const resetHeroPointer = () => { heroPointerTarget.set(0,0); heroPointerValue.set(0,0); heroPointerVelocity.set(0,0); };
  // O mesmo módulo físico respira, balança e pulsa independentemente da rolagem.
  // Subida e descida seguem a timeline; o relógio controla só a vida suspensa.
  function applyHeroModulePose(now = performance.now()) {
    const h = world.macro;
    const v = mode === 'film' && !reducedMotion ? heroPreviewLift : 0;
    const motion = heroPanelMotionAt(v, (now - t0) / 1000, heroPointerValue.x, heroPointerValue.y);
    h.lifter.position.set(motion.x, (heroPose?.lift ?? 0) + motion.y, motion.z);
    h.lifter.scale.setScalar(motion.scale);
    h.lifter.rotation.set(motion.pitch, motion.yaw, motion.roll);
    const rim = h.layerMats.frame[0];
    rim.emissive.set('#fff0bf');
    rim.emissiveIntensity = motion.frameGlow + (heroPose?.focus === 'frame' ? .16 * (heroPose?.explode ?? 0) : 0);
    const cells = h.layerMats.cells[0];
    cells.emissive.set('#517db7');
    cells.emissiveIntensity = motion.cellGlow + (heroPose?.focus === 'cells' ? .16 * (heroPose?.explode ?? 0) : 0);
    if (cells instanceof THREE.MeshPhysicalMaterial) {
      const lifted = v * v * (3 - 2 * v);
      // O reflexo dança no vidro enquanto a placa inclina, sem parecer neon.
      const sheen = .5 + .5 * Math.sin((now - t0) / 1000 * 1.62 - .36);
      cells.clearcoatRoughness = .045 + lifted * (.018 + .032 * (1 - sheen));
      cells.envMapIntensity = 3.2 - 2.5 * (heroPose?.explode ?? 0) + lifted * (.25 + .38 * sheen);
    }
  }

  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); const ptrHit = new THREE.Vector3(); const ptrNdc = new THREE.Vector2(); const ptrRay = new THREE.Raycaster();
  controls.addEventListener('change', () => invalidate());
  controls.addEventListener('start', () => { tweens = tweens.filter((t) => !(t as Tween & { cam?: boolean }).cam); });

  // ── loop sob demanda
  let tweens: Tween[] = [];
  let needsRender = true, running = false, active = true, last = performance.now(), firstFrame = true, frames = 0, fpsT = performance.now(), fps = 0;
  let slowFrames=0,fastFrames=0,lastScaleChange=0,flowElapsed=0;
  let nativeDpr=resolutionCap();
  function adaptResolution(now:number,frameMs:number){
    if(frameMs<=0)return;
    slowFrames=frameMs>24?slowFrames+(frameMs>80?3:1):Math.max(0,slowFrames-2);
    fastFrames=frameMs<18?fastFrames+1:0;
    if(now-lastScaleChange<650)return;
    const current=renderer.getPixelRatio(),floor=Math.min(nativeDpr,.55);
    let next=current;
    if(slowFrames>=8)next=Math.max(floor,current*.82);
    else if(fastFrames>=240&&!finaleBusy)next=Math.min(nativeDpr,current+.08);
    if(Math.abs(next-current)>.025){renderer.setPixelRatio(next);lastScaleChange=now;slowFrames=fastFrames=0;needsRender=true;}
  }
  function invalidate() { needsRender = true; ensureLoop(); }
  function ensureLoop() { if (!running && active) { running = true; last = performance.now(); slowFrames=fastFrames=0; renderer.setAnimationLoop(frame); } }
  /** near plane dinâmico: macro a centímetros sem z-fighting no plano geral */
  function fitNear() {
    const d = camera.position.distanceTo(controls.target);
    const n = mode==='film'&&camera.position.x<-1150 ? THREE.MathUtils.clamp(d*.035,1.8,12) : THREE.MathUtils.clamp(d * 0.02, 0.015, 0.3);
    if (Math.abs(n - camera.near) > 0.002) { camera.near = n; camera.updateProjectionMatrix(); }
  }
  /** Render the real world from an independent camera into a bounded card.
   * Copy the temporary viewport synchronously, then restore every film-owned state
   * before the main render. No second WebGL context or cloned territory. */
  function renderProjectPreview(){
    const p=projectPreview;if(!p||!previewDirty||mode!=='film')return;
    previewDirty=false;
    const ctx=p.canvas.getContext('2d');if(!ctx)return;
    const size=renderer.getSize(new THREE.Vector2()),dpr=renderer.getPixelRatio();
    const aspect=p.canvas.clientWidth/Math.max(1,p.canvas.clientHeight);
    const width=Math.max(1,Math.floor(Math.min(size.x,720,p.canvas.clientWidth*(quality==='high'?1.2:1))));
    const height=Math.max(1,Math.floor(Math.min(size.y,720,width/aspect)));
    const w=Math.max(1,Math.floor(Math.min(width,height*aspect))),h=height;
    const pw=Math.max(1,Math.floor(w*dpr)),ph=Math.max(1,Math.floor(h*dpr));
    const view=ZONES[p.zone].view,target=new THREE.Vector3(...view.target);
    previewCamera.aspect=w/h;previewCamera.position.set(...view.pos);
    if(p.variant==='operacao'){const dx=-1110-ZONES.posto.center[0];target.x+=dx;previewCamera.position.x+=dx;}
    if(p.variant==='bess'&&world.anchors.usina_bateria){target.copy(world.anchors.usina_bateria);previewCamera.position.copy(target).add(new THREE.Vector3(32,20,36));}
    if(previewCamera.aspect<1.25)previewCamera.position.sub(target).multiplyScalar(1.25/Math.max(.65,previewCamera.aspect)).add(target);
    previewCamera.setFocalLength(p.zone==='industrial'?31:33);previewCamera.lookAt(target);previewCamera.updateProjectionMatrix();
    const savedCount=world.modules.count,savedMacro=world.macro.group.visible,savedWave=world.life.uWave.value;
    const viewport=renderer.getViewport(new THREE.Vector4()),scissor=renderer.getScissor(new THREE.Vector4()),scissorTest=renderer.getScissorTest();
    const fog=scene.fog as THREE.Fog,near=fog.near,far=fog.far;
    const coastal=camera.position.x<-950||controls.target.x<-1100,ocean=camera.position.x<-2050||controls.target.x<-2400;
    const flowVisible=flow.group.visible;
    let result={shown:0,maximum:0};
    try{
      result=projectArrays.apply(p.dimensionable?p.zone:null,p.count);world.life.uWave.value=1;
      world.coastalTick(reducedMotion?0:coastalElapsed,coastal||p.zone==='aeroporto'||p.zone==='porto',ocean||p.zone==='porto');
      skyDome.position.copy(previewCamera.position);stars.position.copy(previewCamera.position);placeSun(target,previewCamera.position.distanceTo(target));world.nightLighting.updateNear(target);
      fog.near=p.zone==='porto'?420:150;fog.far=p.zone==='porto'?3400:1100;flow.group.visible=false;
      renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.setScissorTest(true);renderer.clear(true,true,true);renderer.render(scene,previewCamera);
      if(p.canvas.width!==pw||p.canvas.height!==ph){p.canvas.width=pw;p.canvas.height=ph;}
      ctx.drawImage(canvas,0,canvas.height-ph,pw,ph,0,0,pw,ph);
      p.canvas.dataset.ready='true';p.onResult(result.shown,result.maximum);
    }catch(err){p.canvas.dataset.ready='false';console.warn('[SET77] preview 3D indisponível',err);}
    finally{
      projectArrays.apply(null,0);world.setModulesShown(savedCount);world.macro.group.visible=savedMacro;world.life.uWave.value=savedWave;flow.group.visible=flowVisible;
      world.coastalTick(reducedMotion?0:coastalElapsed,coastal,ocean);
      renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);
      fog.near=near;fog.far=far;skyDome.position.copy(camera.position);stars.position.copy(camera.position);placeSun(controls.target,camera.position.distanceTo(controls.target));world.nightLighting.updateNear(controls.target);
    }
  }
  function frame() {
    const now = performance.now(); const frameMs=now-last;const dt = Math.min(0.05, frameMs / 1000); last = now;
    adaptResolution(now,frameMs);
    if(!reducedMotion)skyMat.uniforms.cloudTime.value+=dt;
    if (tweens.length) {
      tweens = tweens.filter((tw) => { const k = Math.min(1, (now - tw.start) / tw.dur); tw.fn(tw.ease(k)); if (k >= 1) { tw.done?.(); return false; } return true; });
      needsRender = true;
    }
    const moved = mode === 'inspect' ? controls.update() : false;
    if(storageGauge.visible){storageGauge.quaternion.copy(camera.quaternion);}
    if(mode==='inspect'&&equipmentOn&&equipmentId&&!reducedMotion){const k=(Math.sin(now*.004)+1)*.5;const active=operationBalance?.snapshot;const intensity=active?Math.min(1,(active.ac+active.load+active.charge+active.discharge)/Math.max(1,active.load+active.ac+1)):.7;operationMarker.scale.setScalar(1+k*.55*intensity);(operationMarker.material as THREE.MeshBasicMaterial).opacity=.65-k*.35;needsRender=true;}
    if(mode==='inspect'&&equipmentId&&!reducedMotion&&tickEquipment(dt))needsRender=true;
    // Mola amortecida em X/Y: segue cursor/dedo, com inércia no soltar.
    // O pulso automático continua pelo relógio mesmo sem scroll.
    if (heroPreviewLift > .001 && mode === 'film' && !reducedMotion) {
      const ax = (heroPointerTarget.x - heroPointerValue.x) * 27 - heroPointerVelocity.x * 8.5;
      const ay = (heroPointerTarget.y - heroPointerValue.y) * 27 - heroPointerVelocity.y * 8.5;
      heroPointerVelocity.x += ax * dt; heroPointerVelocity.y += ay * dt;
      heroPointerValue.addScaledVector(heroPointerVelocity, dt);
    } else if (heroPointerValue.lengthSq() > 1e-8 || heroPointerTarget.lengthSq() > 1e-8) resetHeroPointer();
    // A reação da cobertura aparece só quando houver sol e a câmera se aproximar das placas.
    // While the optical insert fully owns the screen, don't animate hidden city geometry.
    const worldNeeded=mode!=='film'||liveCinema.worldNeeded;
    if(worldNeeded){
      const coastalVisible=camera.position.x<-950||controls.target.x<-1100;
      if(coastalVisible&&!reducedMotion)coastalElapsed+=dt;
      world.coastalTick(reducedMotion?0:coastalElapsed,coastalVisible,camera.position.x<-2050||controls.target.x<-2400);
      if(coastalVisible&&!reducedMotion)needsRender=true;
      sunCapture.setCamera(camera.position);
      if (sunCapture.active) { sunCapture.tick(dt); needsRender = true; }
      if (flow.active) { flowElapsed+=dt;const interval=cinematicNetwork.active||quality==='low'?1/30:0;if(flowElapsed>=interval){flow.tick(flowElapsed);flowElapsed=0;needsRender=true;} } else flowElapsed=0;
      if (industrialCinema.active) { industrialCinema.tick(dt); needsRender = true; }
    }
    if (liveCinema.active && mode==='film') { liveCinema.tick(dt); needsRender=true; }
    if (worldNeeded) {
      if (cinematicNetwork.active) { cinematicNetwork.tick(dt); needsRender = true; }
      if (earthCity.active && mode==='film') { earthCity.tick(dt); needsRender=true; }
    }
    if ((heroPose?.detached || heroPreviewLift > .001) && mode === 'film' && !reducedMotion) {
      const k = (now - t0) / 1000; const h = world.macro;
      applyHeroModulePose(now);
      if (heroPose?.focus && heroPose.focus !== 'frame') for (const m of h.layerMats[heroPose.focus] ?? []) m.emissiveIntensity = .16 * heroPose.explode * (.7 + .3 * Math.sin(k * 3.1));
      needsRender = true;
    }
    // Reflection work is deferred outside the animation loop.
    if (needsRender || moved) {
      if (mode === 'film') camera.lookAt(controls.target);
      skyDome.position.copy(camera.position); stars.position.copy(camera.position);
      placeSun(controls.target, camera.position.distanceTo(controls.target));
      { const d = camera.position.distanceTo(controls.target); const fg = scene.fog as THREE.Fog; fg.near = camera.position.x<-2200?Math.max(420,d*.8):Math.max(140,d*.7); fg.far = camera.position.x<-2200?Math.max(3400,d*4):Math.max(950,d*3.2); }
      fitNear();
      world.nightLighting.updateNear(controls.target);
      renderProjectPreview();
      if(mode!=='film'||!liveCinema.render(renderer,camera.aspect,()=>renderer.render(scene,camera)))renderer.render(scene,camera);
      if(worldNeeded) project(); needsRender = false;
      frames++; if (now - fpsT > 1000) { fps = (frames * 1000) / (now - fpsT); frames = 0; fpsT = now; }
      if (firstFrame) { firstFrame = false; opts.onFirstFrame?.(); }
    } else if (!liveCinema.active && !tweens.length && !flow.active && !cinematicNetwork.active && !earthCity.active && !sunCapture.active && !((heroPose?.detached || heroPreviewLift > .001) && mode === 'film' && !reducedMotion)) { renderer.setAnimationLoop(null); running = false; }
  }

  // ── projeção dos hotspots para HTML
  const tmp = new THREE.Vector3();
  function project() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (opts.onProject) opts.onProject(HOTSPOTS.filter((hs) => hs.zone === zone && world.anchors[hs.id]).map((hs) => {
      tmp.copy(world.anchors[hs.id]).project(camera);
      const visible = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      return { id: hs.id, x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, visible };
    }));
    // Descoberta da cidade: a lâmpada segue a mesma âncora 3D usada na inspeção.
    // Sem raycast adicional nem loop de animação WebGL dedicado aos marcadores.
    if (opts.onBeaconProject) opts.onBeaconProject(mode === 'film' ? LIGHT_BEACONS.flatMap((b) => {
      const a = world.anchors[b.projectAnchor ?? b.anchor];
      if (!a) return [];
      tmp.set(a.x, a.y + b.lift, a.z);
      const distance = tmp.distanceTo(camera.position);
      if (distance >= beaconRange(b.id)[1]) return [];
      tmp.project(camera);
      const visible = Number.isFinite(tmp.x) && Number.isFinite(tmp.y) && tmp.z > -1 && tmp.z < 1 && Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1;
      if(!visible) return [];
      return [{ id: b.id, x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h, distance, visible }];
    }) : []);
    if (!opts.onHeroPanelProject) return;
    const unavailable = { x: 0, y: 0, width: 0, height: 0, visible: false };
    if (mode !== 'film' || reducedMotion || heroPreviewLift < .19 || !world.macro.group.visible) {
      opts.onHeroPanelProject(unavailable); return;
    }
    // Projeção do MESMO módulo 3D, com sua transformação real e balanço.
    const m = world.macro, q: THREE.Vector3[] = [];
    m.lifter.updateWorldMatrix(true, false);
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      const p = new THREE.Vector3(sx*m.width*.5, 0, sz*m.length*.5);
      m.lifter.localToWorld(p); p.project(camera); q.push(p);
    }
    const center = m.lifter.localToWorld(new THREE.Vector3()).project(camera);
    if (center.z < -1 || center.z > 1 || Math.abs(center.x)>1.08 || Math.abs(center.y)>1.08) {
      opts.onHeroPanelProject(unavailable); return;
    }
    const xs=q.map(p=>(p.x*.5+.5)*w), ys=q.map(p=>(-.5*p.y+.5)*h);
    const rect=canvas.getBoundingClientRect();
    const left=Math.max(0,Math.min(...xs)-12), top=Math.max(0,Math.min(...ys)-12);
    const right=Math.min(w,Math.max(...xs)+12), bottom=Math.min(h,Math.max(...ys)+12);
    if (right-left < 15 || bottom-top < 15) { opts.onHeroPanelProject(unavailable); return; }
    opts.onHeroPanelProject({x:rect.left+left,y:rect.top+top,width:right-left,height:bottom-top,visible:true});
  }

  // ── destaque de peças
  const LIME = new THREE.Color('#d7ec96');
  function partMaterials(keys: PartKey[]): THREE.MeshStandardMaterial[] {
    const out = new Set<THREE.MeshStandardMaterial>();
    for (const k of keys) for (const m of world.parts[k] ?? []) for (const mat of ([] as THREE.Material[]).concat((m as THREE.Mesh).material ?? [])) {
      const s = mat as THREE.MeshStandardMaterial; if (s.emissive && s.emissive.equals(LIME)) out.add(s);
    }
    return [...out];
  }
  const allHighlight = partMaterials(Object.keys(world.parts));
  function highlight(keys: PartKey[]) {
    allHighlight.forEach((m) => (m.emissiveIntensity = 0));
    const big = keys.some((k) => /modules|_pv|mesas/.test(k)); // superfícies grandes: destaque sutil, não lavar a cena
    partMaterials(keys).forEach((m) => (m.emissiveIntensity = big ? 0.07 : 0.45));
    invalidate();
  }

  function moveCamera(pos: THREE.Vector3, target: THREE.Vector3, dur = 1600, e = ease.inOut) {
    tweens = tweens.filter((t) => !(t as Tween & { cam?: boolean }).cam);
    if (reducedMotion) { camera.position.copy(pos); controls.target.copy(target); controls.update(); invalidate(); return; }
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    const tw: Tween & { cam?: boolean } = { start: performance.now(), dur, ease: e, cam: true, fn: (k) => { camera.position.lerpVectors(p0, pos, k); controls.target.lerpVectors(t0, target, k); } };
    tweens.push(tw); invalidate();
  }

  // ── seleção por clique (sem arrastar)
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let down: [number, number] | null = null;
  const pickables: Array<{ obj: THREE.Object3D; id: string }> = [];
  for (const hs of HOTSPOTS) for (const k of hs.part) for (const m of world.parts[k] ?? []) pickables.push({ obj: m, id: hs.id });
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !opts.onPick) return;
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const zp = pickables.filter((p) => HOTSPOTS.find((h) => h.id === p.id)?.zone === zone);
    const hits = ray.intersectObjects(zp.map((p) => p.obj), false);
    if (hits[0]) { const hit = zp.find((p) => p.obj === hits[0].object); if (hit) opts.onPick(hit.id); }
  });

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); renderer.setAnimationLoop(null); running = false; opts.onContextLost?.(); });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    nativeDpr=resolutionCap();if(renderer.getPixelRatio()>nativeDpr)renderer.setPixelRatio(nativeDpr);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (!lockedFov) camera.setFocalLength(w / h < 0.9 ? 26 : 35);
    camera.updateProjectionMatrix(); invalidate();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  resize();
  applyLighting(hour);
  updateEnv(true);

  const api = {
    world,
    get hour() { return hour; },
    setHour(h: number, animate = true) {
      tweens = tweens.filter((t) => !(t as Tween & { hourTw?: boolean }).hourTw);
      if (!animate || reducedMotion) { applyLighting(h); updateEnv(true); return; }
      const h0 = hour;
      const tw: Tween & { hourTw?: boolean } = { start: performance.now(), dur: 1800, ease: ease.inOut, hourTw: true, fn: (k) => applyLighting(h0 + (h - h0) * k), done: () => updateEnv(true) };
      tweens.push(tw); invalidate();
    },
    setModulesShown(n: number) { world.setModulesShown(n); invalidate(); },
    setProjectPreview(p:ProjectPreview|null){
      if(!p){projectPreview=null;previewKey='';previewDirty=false;return;}
      const key=[p.zone,p.variant,p.count,p.canvas.clientWidth,p.canvas.clientHeight,Math.round(hour*2),quality].join(':');projectPreview=p;
      if(key!==previewKey){previewKey=key;previewDirty=true;invalidate();}
    },
    setProjectCapacity(z:ZoneId|null,n:number){const r=projectArrays.apply(z,n);invalidate();return r;},
    setOperationBalance(value:typeof operationBalance){
      operationBalance=value;storageGauge.visible=!!value&&value.kind==='storage';
      if(value&&storageGauge.visible){const a=world.anchors[value.id];if(a){storageGauge.position.copy(a);storageGauge.position.y+=2.2;}else storageGauge.visible=false;for(let i=0;i<gaugeBars.length;i++)gaugeBars[i].material=(i+.5)*10<=value.snapshot.soc?gaugeMat:gaugeEmpty;}
      world.nightLighting.setZoneOverride(value?.kind==='lighting'?value.zone:null,value?.enabled??false);
      if(value){flow.setProduction(value.snapshot.dc>.001);flow.setBalance(value.snapshot);}else{flow.setProduction(dir.y>.01);flow.setBalance(null);}
      invalidate();
    },
    setEquipmentOperation(id:string|null,on:boolean){if(id!==equipmentId)resetEquipmentDetails();equipmentId=id;equipmentOn=on;if(id){for(const item of equipmentDetails(id)){item.group.visible=true;if(reducedMotion)item.update(0,on?1:0);}}const a=id?world.anchors[id]:null;operationMarker.visible=!!a&&on;if(a)operationMarker.position.copy(a);if(id&&a){const h=HOTSPOTS.find(x=>x.id===id);if(h&&on)flow.setFocus(a,h.flow);}invalidate();},
    view(preset: ViewPreset, animate = true) { const v = VIEWS[preset]; moveCamera(new THREE.Vector3(...v.pos), new THREE.Vector3(...v.target), animate ? 1700 : 0); },
    intro() { if (reducedMotion) return api.view('overview', false); moveCamera(new THREE.Vector3(...VIEWS.overview.pos), new THREE.Vector3(...VIEWS.overview.target), 3600, ease.out); },
    focusHotspot(id: string | null) {
      if (!id) { highlight([]); flow.setStep(null); return; }
      const hs = HOTSPOTS.find((x) => x.id === id); if (!hs) return;
      highlight(hs.part);
      const a = world.anchors[id]; if(!a)return;
      flow.setFocus(a,hs.flow);
      const off = new THREE.Vector3(...hs.view.offset);
      if (camera.aspect < 0.9) off.multiplyScalar(1.45);
      moveCamera(a.clone().add(off), a.clone());
    },
    setFlow(on: boolean) { flow.setVisible(on); invalidate(); },
    get zone() { return zone; },
    /** Zona explorável: limites da órbita e enquadramento inicial próprios (mesmo contrato para todos os mundos). */
    setZone(z: ZoneId, animate = true) {
      zone = z; const d = ZONES[z];
      controls.cursor.set(...d.center); controls.maxTargetRadius = d.radius; controls.minDistance = d.minDist; controls.maxDistance = d.maxDist;
      const pos = new THREE.Vector3(...d.view.pos), target = new THREE.Vector3(...d.view.target);
      if (camera.aspect < 0.9) pos.sub(target).multiplyScalar(1.35).add(target);
      moveCamera(pos, target, animate ? 1700 : 0); invalidate();
    },
    /** Explosão de luz quando a cidade termina de acender (0..1, dirigida pelo scroll). */
    setEarthFinale(p: number) { const busy=p>0&&p<.60;if(busy!==finaleBusy){finaleBusy=busy;if(busy)clearTimeout(envTimer);else if(envPending)deferEnv();}if(p>0){filmOffset={yaw:0,pitch:0};filmDragging=false;}if(earthCity.setProgress(p))invalidate(); },
    earthFinaleOrigin() { camera.updateMatrixWorld(true);return earthCity.projectOrigin(camera); },
    sampleEarthFinale(pose:FilmPose,p:number) { earthCity.samplePose(pose,p,camera.aspect); },
    setCinematicProgress(T: number) { if (cinematicNetwork.setProgress(T)) invalidate(); if(industrialCinema.setProgress(T))invalidate(); if(liveCinema.setProgress(T))invalidate(); },
    /** Letreiro “SOLAR ENERGY”: linha de base e escala no mundo (oclusão real pelo galpão; ver hero-backtype.ts). */
    setHeroLettering(f: { visible: boolean; base: number; scale: number; hollow?: number; organic?: number; charge?: number; burst?: number; shock?: number; gold?: number; heat?: number }) { heroBackdrop.setFrame(f); invalidate(); },
    letteringInfo() { return heroBackdrop.info(); },
    setLetteringColor(hex: string) { heroBackdrop.setColor(hex); invalidate(); },
    /** Luz solar levemente mais quente e dirigida no hero, sem alterar a energia física. */
    setHeroSunAccent(amount: number) {
      const k = THREE.MathUtils.clamp(amount, 0, 1);
      const L = lightAt(hour);
      sun.intensity = dir.y > -0.02 ? L.sunI * (1 + .27 * k) : 0;
      sun.color.copy(L.sun).lerp(new THREE.Color('#ffe6ab'), .26 * k);
      // A referência é um pôr do sol cinematográfico: céu azul profundo,
      // horizonte pêssego e reflexos quentes. Essas alterações só existem
      // no ato 0 e são recalculadas a cada quadro, sem alterar a luz dos outros atos.
      skyMat.uniforms.heroMood.value = k;
      skyMat.uniforms.top.value.copy(L.top).lerp(new THREE.Color('#2d3955'), .88 * k);
      skyMat.uniforms.horizon.value.copy(L.horizon).lerp(new THREE.Color('#f4b18d'), .52 * k);
      skyMat.uniforms.sunCol.value.copy(L.sun).lerp(new THREE.Color('#ffdc99'), .68 * k);
      (scene.fog as THREE.Fog).color.copy(L.horizon).lerp(L.fog, .35).lerp(new THREE.Color('#b58a76'), .32 * k);
      // Clerestório e vidro ganham o brilho refletido da golden hour, sem
      // simular geração elétrica nem acender as luzes artificiais da cidade.
      const clerestory = world.nightMaterials[0];
      if (clerestory) clerestory.mat.emissiveIntensity = Math.max(clerestory.max * L.night, .34 * k);
      const dockLamps = world.nightMaterials[1];
      if (dockLamps) dockLamps.mat.emissiveIntensity = Math.max(dockLamps.max * L.night, .45 * k);
      const officeGlass = world.nightMaterials[2];
      if (officeGlass) officeGlass.mat.emissiveIntensity = Math.max(officeGlass.max * L.night, .20 * k);
      renderer.toneMappingExposure = L.exposure * 1.55 * (1 - .16 * k);
      invalidate();
    },
    setCityBurst(k: number) { if (Math.abs(k - cityBurst) > 1e-3) { cityBurst = k; world.life.uGlow.value = glowBase * (1 + 1.8 * k); invalidate(); } },
    /** Lugar explorável sob o ponteiro (filme): clique entra na mesma exploração da indústria. */
    pickZone(clientX: number, clientY: number): ZoneId | null {
      const r = canvas.getBoundingClientRect(); ptrNdc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ptrRay.setFromCamera(ptrNdc, camera);
      let best: { z: ZoneId; d: number } | null = null;
      for (const [z, obj] of Object.entries(world.zoneRoots) as Array<[ZoneId, THREE.Object3D]>) {
        if (!obj) continue; const hit = ptrRay.intersectObject(obj, true)[0];
        if (hit && (!best || hit.distance < best.d)) best = { z, d: hit.distance };
      }
      return best?.z ?? null;
    },
    /** Onda de energia da cidade (0 = em repouso/dessaturada, 1 = toda acesa). */
    setCityWave(w: number) { if (Math.abs(world.life.uWave.value - w) > 1e-4) { world.life.uWave.value = w; invalidate(); } },
    /** Ponteiro/toque antecipa a luz localmente (raio no plano do solo). null = solta. */
    setCityPointer(clientX: number | null, clientY = 0) {
      if (clientX === null) { world.life.uPtrK.value = 0; cinematicNetwork.setPointer(null); invalidate(); return; }
      const r = canvas.getBoundingClientRect(); ptrNdc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ptrRay.setFromCamera(ptrNdc, camera);
      if (ptrRay.ray.intersectPlane(ground, ptrHit)) { world.life.uPtr.value.copy(ptrHit); world.life.uPtrK.value = 1; cinematicNetwork.setPointer(ptrHit); invalidate(); }
    },
    setNarrativeFlow(T: number) { flow.setNarrativeProgress(T); invalidate(); },
    setFlowStep(step: FlowStepId | null) {
      flow.setStep(step);
      const map: Record<FlowStepId, PartKey[]> = { sol: [], modulo: ['modules'], cc: ['tray', 'stringbox'], inversor: ['inverter'], consumo: ['qgbt', 'cabin'] };
      highlight(step ? map[step] : []);
      invalidate();
    },
    /** Módulo-herói: pose pura do ato "A célula" (reversível por construção). */
    setExplode(p: number) {
      if (Math.abs(p - lastExplode) < 1e-6) return; lastExplode = p;
      const pose = explodeAt(p); const h = world.macro; heroPose = pose;
      applyHeroModulePose();
      for (const [k, obj] of Object.entries(h.layers)) if (k !== 'frame') obj.position.y = (obj.userData.baseY as number) + pose.offsets[k as LayerKey];
      for (const b of h.bars) b.mesh.position.copy(b.base).addScaledVector(b.dir, pose.frameSpread);
      for (const m of [...h.layerMats.eva_top, ...h.layerMats.eva_bottom]) m.opacity = 0.06 + 0.16 * pose.explode;
      if (h.cable) h.cable.visible = !pose.detached && heroPreviewLift < .005;
      // fora do laminado as células perdem o vidro por cima: menos reflexo especular, leitura do silício
      const cm = h.layerMats.cells[0] as THREE.MeshPhysicalMaterial; cm.envMapIntensity = 3.2 - 2.5 * pose.explode; cm.clearcoat = 1 - 0.85 * pose.explode;
      for (const [k, mats] of Object.entries(h.layerMats)) for (const m of mats) m.emissiveIntensity = pose.focus === k ? 0.16 * pose.explode : 0;
      invalidate();
    },
    /** Entrada do cursor/touch sobre a placa quando ela está elevada. */
    setHeroPanelPointer(x: number, y: number, active = true) {
      if (reducedMotion || mode !== 'film' || heroPreviewLift < .18) {
        heroPointerTarget.set(0, 0); return;
      }
      heroPointerTarget.set(
        active ? THREE.MathUtils.clamp(x, -1.2, 1.2) : 0,
        active ? THREE.MathUtils.clamp(y, -1.2, 1.2) : 0
      );
      invalidate();
    },
    /** Prévia no capítulo 0: flutua o MESMO módulo, sem separar as camadas. */
    setHeroPreviewLift(value: number) {
      const next = reducedMotion ? 0 : THREE.MathUtils.clamp(value, 0, 1);
      if (Math.abs(next - heroPreviewLift) < 1e-5) return;
      heroPreviewLift = next;
      if (next < .001) resetHeroPointer();
      const h = world.macro;
      applyHeroModulePose();
      if (h.cable) h.cable.visible = !(heroPose?.detached ?? false) && next < .005;
      invalidate();
    },
    /** Posição de tela da borda de uma camada do módulo-herói (para a legenda contextual). */
    heroLabel(key: LayerKey): { x: number; y: number; visible: boolean } {
      const h = world.macro; const obj = key === 'frame' ? h.bars[0].mesh : h.layers[key];
      tmp.set(key === 'frame' ? -0.03 : -(h.width / 2 + 0.06), 0, 0); obj.localToWorld(tmp); tmp.project(camera); // borda esquerda: legenda no espaço livre, longe do texto
      return { x: (tmp.x * 0.5 + 0.5) * canvas.clientWidth, y: (-tmp.y * 0.5 + 0.5) * canvas.clientHeight, visible: tmp.z < 1 && Math.abs(tmp.x) < 0.98 && Math.abs(tmp.y) < 0.98 };
    },
    /** QA: desvio (m) do módulo-herói em relação à matriz original da instância — deve ser 0 fora da explosão. */
    heroCheck() {
      const h = world.macro; h.group.updateMatrixWorld(true);
      const a = h.group.matrixWorld.elements, b = h.baseMatrix.elements;
      let d = 0; for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
      d = Math.max(d, Math.abs(h.lifter.position.y), Math.abs(h.lifter.position.x));
      for (const [k, obj] of Object.entries(h.layers)) if (k !== 'frame') d = Math.max(d, Math.abs(obj.position.y - (obj.userData.baseY as number)));
      for (const bar of h.bars) d = Math.max(d, bar.mesh.position.distanceTo(bar.base));
      return d;
    },
    get mode() { return mode; },
    get returning() { return returning; },
    get aspect() { return camera.aspect; },
    /** O diretor mantém o progresso; o gesto de órbita é uma camada sobre a câmera do filme. */
    setMode(m: StageMode) { mode = m; controls.enabled = m === 'inspect'; lockedFov = m === 'film'; heroBackdrop.setMode(m); if (m === 'film') {highlight([]);resetEquipmentDetails();equipmentId=null;equipmentOn=false;operationMarker.visible=false;storageGauge.visible=false;operationBalance=null;world.nightLighting.setZoneOverride(null,false);flow.setProduction(dir.y>.01);flow.setBalance(null);} if (m === 'inspect') { earthCity.setProgress(0); industrialCinema.setProgress(0); liveCinema.setProgress(0); filmDragging = false; heroPreviewLift = 0; resetHeroPointer(); applyHeroModulePose(); tweens = tweens.filter((t) => !(t as Tween & { cam?: boolean }).cam); } invalidate(); },
    setFilmPose(eye: THREE.Vector3, target: THREE.Vector3, lens: number, progress: number) {
      if (mode !== 'film' || returning) return;
      if (filmProgress !== null) filmOffset = resumeOrbit(filmOffset,filmProgress,progress,filmDragging);
      filmProgress = progress; filmEye.copy(eye); filmTarget.copy(target);
      if (Math.abs(camera.getFocalLength() - lens) > 0.01) camera.setFocalLength(lens);
      poseFilmOrbit();
    },
    setFilmOrbitDragging(dragging: boolean) { filmDragging = dragging; },
    orbitFilm(dx: number, dy: number) {
      if (mode !== 'film' || returning || filmProgress === null) return;
      filmOffset = dragOrbit(filmOffset,dx,dy,canvas.clientWidth,canvas.clientHeight);
      poseFilmOrbit();
    },
    /** Luz por quadro do filme (ambiente PMREM com throttle interno). */
    setHourFast(h: number) { if (Math.abs(h - hour) > 1e-4) applyLighting(h); },
    /** Retorna a câmera de forma interpolada para uma pose exata (fim do modo explorar). */
    returnTo(eye: THREE.Vector3, target: THREE.Vector3, lens: number, done?: () => void) {
      controls.enabled = false; mode = 'film'; lockedFov = true; returning = true;
      filmEye.copy(eye); filmTarget.copy(target);
      eye = applyFilmOrbit(filmEye,filmTarget,filmOffset,new THREE.Vector3());
      const finish = () => { returning = false; done?.(); };
      const f0 = camera.getFocalLength();
      if (reducedMotion) { camera.position.copy(eye); controls.target.copy(target); camera.setFocalLength(lens); invalidate(); finish(); return; }
      const p0 = camera.position.clone(), t0 = controls.target.clone();
      tweens = tweens.filter((t) => !(t as Tween & { cam?: boolean }).cam);
      const tw: Tween & { cam?: boolean } = { start: performance.now(), dur: 1100, ease: ease.inOut, cam: true, fn: (k) => { camera.position.lerpVectors(p0, eye, k); controls.target.lerpVectors(t0, target, k); camera.setFocalLength(f0 + (lens - f0) * k); }, done: finish };
      tweens.push(tw); invalidate();
    },
    orbitBy(dAz: number, dPolar: number) { controls.rotateLeft(dAz); controls.rotateUp(dPolar); controls.update(); invalidate(); },
    zoomBy(f: number) { if (f > 1) controls.dollyOut(f); else controls.dollyIn(1 / f); controls.update(); invalidate(); },
    setActive(v: boolean) { if(active===v)return;active=v;if(v){if(envPending&&!finaleBusy)deferEnv();invalidate();}else{clearTimeout(envTimer);renderer.setAnimationLoop(null);running=false;} },
    renderNow() { renderProjectPreview(); world.nightLighting.updateNear(controls.target); fitNear(); skyDome.position.copy(camera.position); stars.position.copy(camera.position); placeSun(controls.target, camera.position.distanceTo(controls.target)); if(mode!=='film'||!liveCinema.render(renderer,camera.aspect,()=>renderer.render(scene,camera)))renderer.render(scene,camera); project(); },
    stats() { return { flowMaxDeviation: +flow.maxDeviation().toFixed(4), flowVisible: flow.group.visible, solarPhotonSamples: sunCapture.count, solarPhotonActive: sunCapture.active, heroSunlightSamples: 0, heroSunlightActive: false, heroSunlightIntensity: 0, flowProducing: flow.producing, heroDeviation: +api.heroCheck().toFixed(5), cityWave: world.life.uWave.value, cityPtr: world.life.uPtrK.value, zone, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, fps: Math.round(fps), pixelRatio: renderer.getPixelRatio(), quality, modules: world.modules.count, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries }; },
    camera, controls, scene, renderer, sun, hemi,
    dispose() { opts.onBeaconProject?.([]); opts.onHeroPanelProject?.({ x: 0, y: 0, width: 0, height: 0, visible: false }); ro.disconnect(); renderer.setAnimationLoop(null); controls.dispose(); heroBackdrop.dispose(); liveCinema.dispose(); clearTimeout(envTimer);cloudMap.dispose();pmrem.dispose(); envRT?.dispose(); renderer.dispose(); },
  };
  return api;
}
export type Stage = ReturnType<typeof createStage>;
