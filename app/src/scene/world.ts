/**
 * Construção procedural da cena industrial_rooftop_v01 — V0.5 (materialidade arquitetônica).
 * Unidades: metros. Y para cima. −Z = norte. Galpão deslocado em BZ no eixo Z.
 * Topologia e layout dos módulos inalterados (core/industrial-layout.ts, testado). Spec: docs/scenes/INDUSTRIAL_ROOFTOP_V01.md
 */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { computeRooftopLayout, type RooftopLayout } from '../core/industrial-layout.ts';
import { MODULE_GEOMETRY, type FlowStepId } from '../core/solar-engine.ts';
import * as T from './textures.ts';
import { flatMask, treeBlocked, mainLineXs, coastalSeaFloor, coastalShoreZ, SEA_LEVEL } from '../experience/territory-plan.ts';
import { buildTerritory, type LifeUniforms } from './territory.ts';

export const SITE = { w: 150, d: 110, depth: 7 } as const;
export const BZ = -8; // deslocamento do galpão (centro da cumeeira) em Z

export interface World {
  root: THREE.Group;
  layout: RooftopLayout;
  modules: THREE.InstancedMesh;
  rails: THREE.InstancedMesh;
  parts: Record<string, THREE.Object3D[]>;
  /** onda de energia da cidade (uniforms compartilhados pelos materiais urbanos) */
  life: LifeUniforms;
  zoneRoots: Partial<Record<import('../experience/territory-plan.ts').ZoneId, THREE.Object3D>>;
  nightMaterials: Array<{ mat: THREE.MeshStandardMaterial; max: number }>;
  coastalTick(t:number,visible:boolean):void;
  coastalLight(dir:THREE.Vector3,sky:THREE.Color,sun:THREE.Color,top:THREE.Color):void;
  nightGlows: Array<{ mat: THREE.MeshBasicMaterial; max: number }>;
  anchors: Record<string, THREE.Vector3>;
  bounds: THREE.Box3;
  /** condutores reais (CC/CA) para o fluxo didático: polilinhas com cantos exatos */
  conductors: Array<{ id: string; kind: 'dc' | 'ac'; steps: FlowStepId[]; pts: THREE.Vector3[] }>;
  polePts: THREE.Vector3[];
  /** módulo de alta definição (ato "A Célula"): centro, normal e direção ao longo do comprimento */
  macro: {
    group: THREE.Group; index: number; center: THREE.Vector3; normal: THREE.Vector3; along: THREE.Vector3;
    lifter: THREE.Group; layers: Record<string, THREE.Object3D>; layerMats: Record<string, THREE.MeshStandardMaterial[]>;
    bars: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; base: THREE.Vector3 }>; baseMatrix: THREE.Matrix4; width: number; length: number; cable: THREE.Group | null;
  };
  setModulesShown(n: number): void;
}

/** PRNG determinístico (mulberry32) para a cena ser idêntica a cada carga. */
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const repeatTex = <Tx extends THREE.Texture>(t: Tx, x: number, y: number): Tx => { const c = t.clone() as Tx; c.needsUpdate = true; c.repeat.set(x, y); return c; };

/** Relevo suave e periódico usado no horizonte (plano perto do sítio, colinas ao longe). */
function terrainHeight(x: number, z: number): number {
  const seabed=coastalSeaFloor(x,z);if(seabed!==null)return seabed;
  const r = Math.hypot(x, z - BZ);
  const k = THREE.MathUtils.smoothstep(r, 320, 900);
  const h = Math.sin(x * 0.0061 + 1.3) * Math.cos(z * 0.0047 - 0.4) * 26 + Math.sin(x * 0.017 + z * 0.011) * 7 + Math.cos(z * 0.0023 + x * 0.0031) * 18;
  return Math.max(0, h + 8) * k * 0.75 * (1 - flatMask(x, z));
}

export function buildWorld(quality: 'high' | 'low'): World {
  const root = new THREE.Group();
  root.name = 'industrial_rooftop_v01';
  const layout = computeRooftopLayout();
  const { lengthM: L, widthM: W, eaveHeightM: H } = layout.spec;
  const ridge = layout.ridgeHeightM;
  const rand = rng(77);
  const nightMaterials: World['nightMaterials'] = [];
  const nightGlows: World['nightGlows'] = [];
  const parts: Record<'modules' | 'rails' | 'tray' | 'stringbox' | 'inverter' | 'qgbt' | 'cabin', THREE.Mesh[]> = { modules: [], rails: [], tray: [], stringbox: [], inverter: [], qgbt: [], cabin: [] };
  const glowTex = T.glowTexture();
  const shadowTex = T.contactShadowTexture();
  const hi = quality === 'high';
  const shadow = <O extends THREE.Object3D>(m: O, cast = true, receive = true): O => { m.castShadow = cast; m.receiveShadow = receive; return m; };

  // ───────────────────────── TERRENO CONTÍNUO ATÉ O HORIZONTE ─────────────────────────
  const grass = T.grassSurface();
  const GS = 3400, seg = hi ? 200 : 120;
  const groundGeo = new THREE.PlaneGeometry(GS, GS, seg, seg);
  groundGeo.rotateX(-Math.PI / 2); groundGeo.translate(-300, 0, 0); // cobre do galpão ao campo (oeste)
  {
    const pos = groundGeo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const cA = new THREE.Color('#b3ad78'), cB = new THREE.Color('#cbb98a'), cC = new THREE.Color('#93a06a'), tmpC = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z) - 0.02);
      const n1 = Math.sin(x * 0.021 + Math.cos(z * 0.017) * 2.1) * 0.5 + 0.5;
      const n2 = Math.sin(z * 0.009 - x * 0.006 + 1.7) * 0.5 + 0.5;
      tmpC.copy(cA).lerp(cB, n1 * 0.55).lerp(cC, n2 * 0.5);
      col.set([tmpC.r, tmpC.g, tmpC.b], i * 3);
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    groundGeo.computeVertexNormals();
  }
  const ground = new THREE.Mesh(groundGeo, std({ map: repeatTex(grass.map, GS / 7, GS / 7), normalMap: repeatTex(grass.normal, GS / 7, GS / 7), normalScale: new THREE.Vector2(0.6, 0.6), vertexColors: true, roughness: 1, color: '#ffffff' }));
  ground.name = 'ground';
  root.add(shadow(ground, false, true));
  // A single connected coastal land strip, parameterized by the actual shoreline.
  // No rectangular hinterland tiles, hills in the sea, or submerged grass polygons.
  // Dense samples near port, coarse samples only beyond the visible inland distance.
  const coastXs:number[]=[];for(let x=-18000;x<-4200;x+=120)coastXs.push(x);
  for(let x=-4200;x<-2000;x+=hi?8:12)coastXs.push(x);coastXs.push(-2000);
  const coastRows=hi?120:80,coastVertices:number[]=[],coastUV:number[]=[],coastColors:number[]=[],coastIndices:number[]=[];
  const inland=new THREE.Color('#a6a47d'),sand=new THREE.Color('#c7b99a'),landColor=new THREE.Color();
  for(let i=0;i<coastXs.length;i++){
    const x=coastXs[i],shore=coastalShoreZ(x);
    for(let j=0;j<=coastRows;j++){
      const t=j/coastRows,z=shore-(shore+1700)*(1-t)*(1-t),distance=shore-z;
      // Preserve the old inland seam at x=-2000; flatten the coastal skyline.
      const join=THREE.MathUtils.smoothstep(x,-2250,-2000);
      const lowland=Math.max(0,1.7+1.1*Math.sin(x*.004+z*.006)+.7*Math.cos(z*.012));
      const flat=lowland*(1-flatMask(x,z));
      const height=THREE.MathUtils.lerp(flat,terrainHeight(x,z),join);
      const y=j===coastRows?SEA_LEVEL:THREE.MathUtils.lerp(SEA_LEVEL,height,THREE.MathUtils.smoothstep(distance,0,22))-.02;
      coastVertices.push(x,y,z);coastUV.push(x/7,z/7);
      landColor.copy(sand).lerp(inland,THREE.MathUtils.smoothstep(distance,8,40));coastColors.push(landColor.r,landColor.g,landColor.b);
    }
  }
  for(let i=0;i<coastXs.length-1;i++)for(let j=0;j<coastRows;j++){
    const a=i*(coastRows+1)+j,b=a+coastRows+1;coastIndices.push(a,a+1,b,b,a+1,b+1);
  }
  const coastGeo=new THREE.BufferGeometry();
  coastGeo.setAttribute('position',new THREE.Float32BufferAttribute(coastVertices,3));
  coastGeo.setAttribute('uv',new THREE.Float32BufferAttribute(coastUV,2));
  coastGeo.setAttribute('color',new THREE.Float32BufferAttribute(coastColors,3));
  coastGeo.setIndex(coastIndices);coastGeo.computeVertexNormals();
  const coastGround=new THREE.Mesh(coastGeo,std({map:repeatTex(grass.map,1,1),normalMap:repeatTex(grass.normal,1,1),normalScale:new THREE.Vector2(.3,.3),roughness:1,vertexColors:true,color:'#ffffff'}));coastGround.name='continuous_coastal_land';root.add(shadow(coastGround,false,true));
  // Northward extension joins the same inland edge, not the ocean.
  const hinterland=new THREE.Mesh(new THREE.PlaneGeometry(16000,8000).rotateX(-Math.PI/2),std({map:repeatTex(grass.map,16000/7,8000/7),color:'#a6a47d',roughness:1}));
  hinterland.position.set(-10000,-.04,-5700);root.add(hinterland);

  // pavimentos (malhas próprias = bordas nítidas e microtextura de perto)
  const asphalt = T.asphaltSurface(), concrete = T.concreteSurface();
  const pave = (x0: number, z0: number, x1: number, z1: number, kind: 'asphalt' | 'concrete' | 'gravel', y = 0.03) => {
    const w = x1 - x0, d = z1 - z0; const s = kind === 'asphalt' ? asphalt : concrete; const tile = kind === 'asphalt' ? 9 : 6;
    const m = std({
      map: repeatTex(s.map, w / tile, d / tile), normalMap: repeatTex(s.normal, w / tile, d / tile), normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: s.rough ? repeatTex(s.rough, w / tile, d / tile) : null,
      roughness: kind === 'asphalt' ? 0.84 : 0.86, color: kind === 'gravel' ? '#a7a294' : kind === 'concrete' ? '#d8d6cf' : '#ffffff',
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x0 + w / 2, y, z0 + d / 2);
    p.name = `pave_${kind}`; root.add(shadow(p, false, true)); return p;
  };
  const ROAD_Z0 = BZ + 48, ROAD_Z1 = BZ + 60; // via pública E-O que some no horizonte
  pave(-3260, ROAD_Z0, 1400, ROAD_Z1, 'asphalt', 0.025);
  pave(-44, BZ + 14.5, 70, BZ + 38, 'asphalt', 0.03);   // pátio de manobras
  pave(30, BZ - 26, 66, BZ + 14.5, 'asphalt', 0.031);   // estacionamento
  pave(4, BZ + 38, 22, ROAD_Z0, 'asphalt', 0.03);       // acesso
  pave(-27 - 1.6, BZ - 13 - 1.6, 27 + 1.6, BZ + 13 + 1.6, 'concrete', 0.034); // calçada perimetral
  pave(27, BZ - 9, 38.6, BZ + 9, 'concrete', 0.035);
  pave(-37, BZ - 2, -28.6, BZ + 15, 'gravel', 0.033);   // pátio técnico oeste
  pave(-56, BZ + 27, -42, BZ + 36, 'gravel', 0.033);    // base da cabine
  // sinalização horizontal (instanced, nítida)
  const lineMat = new THREE.MeshBasicMaterial({ color: '#eeeee6', transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const yellowMat = new THREE.MeshBasicMaterial({ color: '#e6c34a', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const stripes: Array<[number, number, number, number]> = [];
  for (let x = 31.3; x < 65; x += 2.6) { stripes.push([x, BZ - 21.5, 0.12, 5]); stripes.push([x, BZ - 3.5, 0.12, 5]); }
  for (let x = -3240; x < 1380; x += 9) stripes.push([x, (ROAD_Z0 + ROAD_Z1) / 2, 4.2, 0.16]);
  const lines = new THREE.InstancedMesh(quad, lineMat, stripes.length); const m4 = new THREE.Matrix4();
  stripes.forEach(([x, z, w, d], i) => lines.setMatrixAt(i, m4.makeScale(w, 1, d).setPosition(x, 0.045, z)));
  root.add(lines);
  const bays: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 5; i++) { const x = -18 + i * 9; bays.push([x - 2.2, BZ + 22, 0.14, 16]); bays.push([x + 2.2, BZ + 22, 0.14, 16]); }
  const bayLines = new THREE.InstancedMesh(quad, yellowMat, bays.length);
  bays.forEach(([x, z, w, d], i) => bayLines.setMatrixAt(i, m4.makeScale(w, 1, d).setPosition(x, 0.045, z)));
  root.add(bayLines);

  // sombras de contato (oclusão ambiente aproximada) — ancoram objetos ao chão
  const contact = (x: number, z: number, w: number, d: number, opacity = 0.55, rotY = 0) => {
    const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: shadowTex, color: '#000000', transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    m.scale.set(w, 1, d); m.rotation.y = rotY; m.position.set(x, 0.05, z); m.renderOrder = 1; root.add(m); return m;
  };
  contact(0, BZ, L + 7, W + 7, 0.6);
  contact(L / 2 + 5, BZ, 14, 18, 0.5);

  // ───────────────────────── GALPÃO (grafite arquitetônico) ─────────────────────────
  const bldg = new THREE.Group(); bldg.name = 'warehouse'; bldg.position.z = BZ; root.add(bldg);
  const rib = T.ribNormal(16);
  const facadeMat = (repeatX: number) => std({ color: '#292f35', roughness: 0.38, metalness: 0.64, normalMap: repeatTex(rib, repeatX, 1), normalScale: new THREE.Vector2(0.72, 0.72) });
  const trimMat = std({ color: '#b6bec2', roughness: 0.28, metalness: 0.78 });
  const plinthMat = std({ map: repeatTex(concrete.map, 12, 0.3), color: '#c9c6bd', roughness: 0.9 });
  const wallLong = new THREE.PlaneGeometry(L, H);
  const north = new THREE.Mesh(wallLong, facadeMat(L / 8)); north.position.set(0, H / 2, -W / 2); north.rotation.y = Math.PI;
  const south = new THREE.Mesh(wallLong, facadeMat(L / 8)); south.position.set(0, H / 2, W / 2);
  const gableShape = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(W / 2, H), new THREE.Vector2(0, H + ridge), new THREE.Vector2(-W / 2, H)]);
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  { const uv = gableGeo.attributes.uv as THREE.BufferAttribute; const pos = gableGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / 8, pos.getY(i) / H); }
  const east = new THREE.Mesh(gableGeo, facadeMat(1)); east.position.set(L / 2, 0, 0); east.rotation.y = Math.PI / 2;
  const west = new THREE.Mesh(gableGeo, facadeMat(1)); west.position.set(-L / 2, 0, 0); west.rotation.y = -Math.PI / 2;
  [north, south, east, west].forEach((m) => { m.name = 'walls'; bldg.add(shadow(m)); });
  // embasamento de concreto e rufos de canto/beiral
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(L + 0.24, 0.9, W + 0.24), plinthMat); plinth.position.y = 0.45; bldg.add(shadow(plinth));
  for (const [x, z] of [[-L / 2, -W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [L / 2, W / 2]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, 0.2), trimMat); c.position.set(x, H / 2, z); bldg.add(shadow(c)); }
  // faixa de vidro contínua (clerestório) — acende à noite
  const wb = T.windowBandTextures();
  const bandMat = std({ color: '#35414a', map: wb.map, emissiveMap: wb.emissive, emissive: new THREE.Color('#ffe7b7'), emissiveIntensity: 0, roughness: 0.14, metalness: 0.6, envMapIntensity: 2.15 });
  wb.map.repeat.set(L / 16, 1); wb.emissive.repeat.set(L / 16, 1);
  nightMaterials.push({ mat: bandMat, max: 1.6 });
  for (const s of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(L - 3, 1.25), bandMat); band.position.set(0, H - 1.75, s * (W / 2 + 0.03)); if (s < 0) band.rotation.y = Math.PI; bldg.add(band);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(L - 2.8, 0.08, 0.18), trimMat); sill.position.set(0, H - 2.42, s * (W / 2 + 0.08)); bldg.add(sill);
  }
  // telhado: duas águas, telha trapezoidal (normal map), beiral 0,4 m + rufo/calha
  const roofMat = std({ color: '#858d97', roughness: 0.25, metalness: 0.83, normalMap: repeatTex(T.roofNormal(), (L + 0.8) / 4, 1), normalScale: new THREE.Vector2(0.7, 0.7) });
  const slopeLen = layout.slopeLengthM + 0.4;
  for (const s of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(L + 0.8, 0.12, slopeLen), roofMat);
    const mid = slopeLen / 2;
    roof.position.set(0, H + ridge - Math.sin(layout.pitchRad) * mid, s * Math.cos(layout.pitchRad) * mid);
    roof.rotation.x = s * layout.pitchRad; roof.name = 'roof';
    bldg.add(shadow(roof));
    const gutter = new THREE.Mesh(new THREE.BoxGeometry(L + 0.9, 0.28, 0.24), trimMat);
    gutter.position.set(0, H - 0.08, s * (W / 2 + 0.33)); bldg.add(shadow(gutter, true, false));
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { // rufos de oitão (rake)
    const len = layout.slopeLengthM + 0.45; const rake = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, len), trimMat);
    rake.position.set(sx * (L / 2 + 0.42), H + ridge - Math.sin(layout.pitchRad) * len / 2 + 0.05, sz * Math.cos(layout.pitchRad) * len / 2);
    rake.rotation.x = sz * layout.pitchRad; bldg.add(shadow(rake));
  }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(L + 0.9, 0.14, 0.62), trimMat);
  cap.position.set(0, H + ridge + 0.08, 0); bldg.add(shadow(cap));
  // docas na fachada sul (portas, abrigos de vedação, niveladoras)
  const doorMat = std({ color: '#454c52', map: T.dockDoorTexture(), roughness: 0.48, metalness: 0.58 });
  const sealMat = std({ color: '#141617', roughness: 0.95 });
  const lampHeadMat = std({ color: '#2d3132', emissive: new THREE.Color('#ffe2b0'), emissiveIntensity: 0 });
  nightMaterials.push({ mat: lampHeadMat, max: 3 });
  for (let i = 0; i < 5; i++) {
    const x = -18 + i * 9;
    const door = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.9), doorMat); door.position.set(x, 1.2 + 1.95, W / 2 + 0.03); bldg.add(door);
    for (const sx of [-1, 1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 0.9), sealMat); side.position.set(x + sx * 1.95, 1.2 + 2.2, W / 2 + 0.45); bldg.add(shadow(side)); }
    const head = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.6, 0.9), sealMat); head.position.set(x, 1.2 + 4.3, W / 2 + 0.45); bldg.add(shadow(head));
    const leveler = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 1.4), plinthMat); leveler.position.set(x, 0.6, W / 2 + 0.7); bldg.add(shadow(leveler));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), lampHeadMat); lamp.position.set(x, 6.15, W / 2 + 1.6); bldg.add(lamp);
    addPool(x, BZ + W / 2 + 3.6, 7.5, '#ffcf8a', 0.55);
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(47, 0.22, 3.4), std({ color: '#2b2f32', metalness: 0.6, roughness: 0.4 }));
  canopy.position.set(0, 6.3, W / 2 + 1.7); bldg.add(shadow(canopy));
  // bloco administrativo (leste) — pele de vidro com caixilhos, laje em balanço
  const off = T.officeTextures();
  const glassMat = std({ color: '#577080', map: off.map, emissiveMap: off.emissive, emissive: new THREE.Color('#ffd9a0'), emissiveIntensity: 0, roughness: 0.09, metalness: 0.62, envMapIntensity: 2.25 });
  nightMaterials.push({ mat: glassMat, max: 1.35 });
  const slabMat = std({ color: '#dedbd3', roughness: 0.62 });
  const office = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 14), [glassMat, glassMat, slabMat, slabMat, glassMat, glassMat]);
  office.position.set(L / 2 + 5, 4, 0); office.name = 'office'; bldg.add(shadow(office));
  const slab = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.5, 16.4), slabMat); slab.position.set(L / 2 + 5.6, 8.25, 0); bldg.add(shadow(slab));
  const midSlab = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.3, 14.3), slabMat); midSlab.position.set(L / 2 + 5, 4.0, 0); bldg.add(shadow(midSlab));
  for (const z of [-7.1, 7.1]) { const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), slabMat); col.position.set(L / 2 + 11.4, 4, z); bldg.add(shadow(col)); }

  // ───────────────────────── MÓDULOS (instanced) ─────────────────────────
  const { lengthM: mL, widthM: mW, thicknessM: mT } = MODULE_GEOMETRY;
  const modTex = T.moduleTextureHi();
  const frameMat = std({ color: '#c3c8cc', metalness: 0.95, roughness: 0.3 });
  const modTop = new THREE.MeshPhysicalMaterial({ map: modTex.map, normalMap: modTex.normal, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.10, metalness: 0.22, clearcoat: 1, clearcoatRoughness: 0.045, envMapIntensity: 3.1, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const modGeo = new THREE.BoxGeometry(mW, mT, mL);
  const modules = new THREE.InstancedMesh(modGeo, [frameMat, frameMat, modTop, frameMat, frameMat, frameMat], layout.modules.length);
  modules.name = 'modules';
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  const standoff = 0.13;
  // módulo-herói do macro: água sul, bloco leste, fileira do beiral, primeira coluna (borda livre para a câmera)
  const macroIdx = layout.modules.findIndex((m) => m.slope === 'S' && m.block === 2 && m.row === layout.spec.rowsPerSlope - 1 && m.col === 0);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  layout.modules.forEach((m, i) => {
    const s = m.slope === 'N' ? -1 : 1;
    e.set(s * layout.pitchRad, 0, 0); q.setFromEuler(e);
    v.set(m.x, m.y + standoff, m.z + BZ);
    modules.setMatrixAt(i, i === macroIdx ? zero : m4.compose(v, q, sc));
  });
  modules.instanceMatrix.needsUpdate = true;
  modules.castShadow = true; modules.receiveShadow = true;
  modules.computeBoundingSphere();
  root.add(modules); parts.modules.push(modules);

  // módulo-herói de alta definição no lugar EXATO da instância macroIdx (mesmo pivô, inclinação e identidade).
  // Camadas físicas nomeadas para a explosão (experience/exploded.ts). A instância original permanece oculta (escala 0).
  const macro = (() => {
    const mm = layout.modules[macroIdx]; const s = mm.slope === 'N' ? -1 : 1;
    const g = new THREE.Group(); g.name = 'module_hero';
    g.position.set(mm.x, mm.y + standoff, mm.z + BZ); g.rotation.x = s * layout.pitchRad;
    const lifter = new THREE.Group(); lifter.name = 'hero_lifter'; g.add(lifter);
    const fw = 0.032, fh = mT, iw = mW - 2 * fw, il = mL - 2 * fw;
    const layerGroup = (key: string, y: number) => { const lg = new THREE.Group(); lg.name = `hero_${key}`; lg.position.y = y; lg.userData.baseY = y; lifter.add(lg); return lg; };
    // vidro frontal
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.01, transparent: true, opacity: 0.07, envMapIntensity: 1.6, depthWrite: false, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
    const glass = layerGroup('glass', fh / 2 - 0.003); glass.add(new THREE.Mesh(new THREE.BoxGeometry(iw + 0.004, 0.0032, il + 0.004), glassMat));
    // encapsulantes (quase transparentes laminados; leitosos quando separados)
    const evaMat = () => new THREE.MeshPhysicalMaterial({ color: '#f3f1e8', roughness: 0.45, metalness: 0, transparent: true, opacity: 0.06, depthWrite: false, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
    const evaTopMat = evaMat(), evaBotMat = evaMat();
    const evaTop = layerGroup('eva_top', fh / 2 - 0.0055); evaTop.add(new THREE.Mesh(new THREE.BoxGeometry(iw, 0.0012, il), evaTopMat));
    // células (mesma aparência das vizinhas: mesmo mapa e parâmetros)
    const cellsMat = (modTop as THREE.MeshPhysicalMaterial).clone();
    const cells = layerGroup('cells', fh / 2 - 0.0068); const cellsMesh = new THREE.Mesh(new THREE.PlaneGeometry(iw, il).rotateX(-Math.PI / 2), cellsMat); cells.add(shadow(cellsMesh, false, true));
    const evaBot = layerGroup('eva_bottom', fh / 2 - 0.0082); evaBot.add(new THREE.Mesh(new THREE.BoxGeometry(iw, 0.0012, il), evaBotMat));
    // filme traseiro
    const backMat = std({ color: '#ecece6', roughness: 0.75, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
    const back = layerGroup('backsheet', fh / 2 - 0.0098); back.add(shadow(new THREE.Mesh(new THREE.BoxGeometry(iw, 0.0014, il), backMat)));
    // caixa de junção + diodos (implícitos) + cabos CC com conectores, junto à borda superior (lado da cumeeira)
    const jbMat = std({ color: '#17191a', roughness: 0.55, metalness: 0.1, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
    const junction = layerGroup('junction', fh / 2 - 0.022);
    const jz = -s * (il / 2 - 0.22);
    const jb = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.1), jbMat); jb.position.set(0, 0, jz); junction.add(shadow(jb));
    for (const sx of [-1, 1]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.42, 6).rotateZ(Math.PI / 2), jbMat); cable.position.set(sx * 0.27, -0.004, jz); junction.add(cable);
      const mc4 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 8).rotateZ(Math.PI / 2), jbMat); mc4.position.set(sx * 0.5, -0.004, jz); junction.add(mc4);
    }
    // moldura: 4 perfis que se abrem no próprio plano
    const anod = std({ color: '#c9ced2', metalness: 1, roughness: 0.26, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
    const frame = new THREE.Group(); frame.name = 'hero_frame'; lifter.add(frame);
    const bars: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; base: THREE.Vector3 }> = [];
    for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, mL), anod); b.position.set(sx * (mW / 2 - fw / 2), 0, 0); frame.add(shadow(b)); bars.push({ mesh: b, dir: new THREE.Vector3(sx, 0, 0), base: b.position.clone() }); }
    for (const sz of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(iw, fh, fw), anod); b.position.set(0, 0, sz * (mL / 2 - fw / 2)); frame.add(shadow(b)); bars.push({ mesh: b, dir: new THREE.Vector3(0, 0, sz), base: b.position.clone() }); }
    // grampos = montagem (não fazem parte do módulo): ficam nos trilhos
    const clampMat = std({ color: '#9aa1a6', metalness: 0.9, roughness: 0.35 });
    for (const sx of [-1, 1]) for (const zf of [0.25, 0.75]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.07), clampMat); c.position.set(sx * (mW / 2 + 0.012), fh / 2 + 0.004, (zf - 0.5) * mL); g.add(shadow(c)); }
    root.add(g); parts.modules.push(cellsMesh);
    const layers: Record<string, THREE.Object3D> = { glass, eva_top: evaTop, cells, eva_bottom: evaBot, backsheet: back, junction, frame };
    const layerMats: Record<string, THREE.MeshStandardMaterial[]> = { glass: [glassMat], eva_top: [evaTopMat], cells: [cellsMat], eva_bottom: [evaBotMat], backsheet: [backMat], junction: [jbMat], frame: [anod] };
    const normal = new THREE.Vector3(0, 1, 0).applyEuler(g.rotation);
    const along = new THREE.Vector3(0, 0, 1).applyEuler(g.rotation);
    g.updateMatrixWorld(true);
    return { group: g, index: macroIdx, center: g.position.clone(), normal, along, lifter, layers, layerMats, bars, baseMatrix: g.matrixWorld.clone(), width: mW, length: mL, cable: null as THREE.Group | null };
  })();

  // trilhos (2 por fileira por bloco)
  const railCount = layout.blockBounds.length * layout.spec.rowsPerSlope * 2;
  const blockSpan = layout.blockBounds[0].x1 - layout.blockBounds[0].x0;
  const railMat = std({ color: '#aab0b4', metalness: 0.9, roughness: 0.3, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(blockSpan + 0.3, 0.05, 0.05), railMat, railCount);
  rails.name = 'rails';
  let ri = 0;
  for (const bb of layout.blockBounds) {
    const s = bb.slope === 'N' ? -1 : 1;
    for (let r = 0; r < layout.spec.rowsPerSlope; r++) for (const f of [0.25, 0.75]) {
      const sd = layout.spec.ridgeSetbackM + r * (mL + layout.spec.moduleGapM) + mL * f;
      e.set(s * layout.pitchRad, 0, 0); q.setFromEuler(e);
      rails.setMatrixAt(ri++, m4.compose(v.set((bb.x0 + bb.x1) / 2, H + ridge - sd * Math.sin(layout.pitchRad) + 0.07, s * sd * Math.cos(layout.pitchRad) + BZ), q, sc));
    }
  }
  rails.instanceMatrix.needsUpdate = true; rails.castShadow = true;
  root.add(rails); parts.rails.push(rails);

  // ───────────────────────── CABEAMENTO CC / EQUIPAMENTOS ─────────────────────────
  const trayMat = std({ color: '#9aa1a4', metalness: 0.85, roughness: 0.32, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const addTray = (a: THREE.Vector3, b: THREE.Vector3, w = 0.3) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, a.distanceTo(b)), trayMat);
    t.position.copy(a).add(b).multiplyScalar(0.5); t.lookAt(b); t.name = 'tray_dc';
    root.add(shadow(t, true, false)); parts.tray.push(t); return t;
  };
  const ry = H + ridge + 0.32;
  const wx = -L / 2;
  addTray(new THREE.Vector3(L / 2 - 1.5, ry, BZ), new THREE.Vector3(wx - 0.4, ry, BZ));
  addTray(new THREE.Vector3(wx - 0.4, ry, BZ), new THREE.Vector3(wx - 0.4, 3.3, BZ));
  addTray(new THREE.Vector3(wx - 0.4, 3.3, BZ), new THREE.Vector3(wx - 0.4, 3.3, BZ + 9.6));
  for (const bb of layout.blockBounds.filter((b) => b.slope === 'N')) for (const s of [-1, 1]) {
    const x = bb.x1 + layout.spec.walkwayM / 2; if (x > L / 2 - 1) continue;
    const far = layout.spec.ridgeSetbackM + layout.spec.rowsPerSlope * (mL + 0.02);
    addTray(new THREE.Vector3(x, ry - 0.05, BZ), new THREE.Vector3(x, H + ridge - far * Math.sin(layout.pitchRad) + 0.2, BZ + s * far * Math.cos(layout.pitchRad)), 0.2);
  }
  const eqCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 11.4), std({ color: '#2b2f32', metalness: 0.6, roughness: 0.4 }));
  eqCanopy.position.set(wx - 0.85, 3.8, BZ + 7); root.add(shadow(eqCanopy));
  const sbMat = std({ color: '#c6cac7', roughness: 0.45, metalness: 0.25, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const invBody = std({ color: '#eef0ec', roughness: 0.4, metalness: 0.2, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const invFace = std({ color: '#22282a', roughness: 0.35, metalness: 0.4 });
  const ledMat = std({ color: '#0b2', emissive: new THREE.Color('#5dff8a'), emissiveIntensity: 0.6 });
  nightMaterials.push({ mat: ledMat, max: 3.2 });
  for (let i = 0; i < 4; i++) {
    const z = BZ + 3.2 + i * 2.1;
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.45), sbMat); sb.position.set(wx - 0.13, 2.65, z); sb.name = `stringbox_${i + 1}`;
    root.add(shadow(sb)); parts.stringbox.push(sb);
    const inv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.85, 0.68), [invFace, invBody, invBody, invBody, invBody, invBody]);
    inv.position.set(wx - 0.17, 1.45, z); inv.name = `inverter_${i + 1}`;
    root.add(shadow(inv)); parts.inverter.push(inv);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.12), ledMat); led.position.set(wx - 0.33, 1.7, z); root.add(led);
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55), trayMat); cd.position.set(wx - 0.12, 2.15, z); root.add(cd);
  }
  const qMat = std({ color: '#c4c9c6', roughness: 0.5, metalness: 0.3, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const qgbt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.1, 1.6), qMat); qgbt.position.set(wx - 0.35, 1.05, BZ + 11.6); qgbt.name = 'qgbt';
  root.add(shadow(qgbt)); parts.qgbt.push(qgbt);
  contact(wx - 0.6, BZ + 8, 2.2, 13, 0.45);
  // cabine de medição/transformação (conceitual) + linha de distribuição até o horizonte
  const cabMat = std({ color: '#d9d7cf', roughness: 0.85, map: repeatTex(concrete.map, 1, 1), emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 3.2), cabMat); cabin.position.set(-49, 1.5, BZ + 31); cabin.name = 'cabin_metering';
  root.add(shadow(cabin)); parts.cabin.push(cabin);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 3.6), std({ color: '#8f948f' })); cabRoof.position.set(-49, 3.1, BZ + 31); root.add(shadow(cabRoof));
  const cabDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), std({ color: '#596366', metalness: 0.4 })); cabDoor.position.set(-48.5, 1.05, BZ + 32.62); root.add(cabDoor);
  contact(-49, BZ + 31, 6, 5, 0.5);
  const poleMat = std({ color: '#8d8f88', roughness: 0.8 });
  const poleGeo = mergeGeometries([new THREE.CylinderGeometry(0.14, 0.22, 11, 7).translate(0, 5.5, 0), new THREE.BoxGeometry(0.14, 0.14, 2.6).translate(0, 10.4, 0)])!; // cruzeta transversal à linha (fases em Z)
  const polePts: THREE.Vector3[] = [];
  for (const x of mainLineXs()) polePts.push(new THREE.Vector3(x, terrainHeight(x, ROAD_Z0 - 3), ROAD_Z0 - 3)); // termina na subestação (BUG-07)
  polePts.unshift(new THREE.Vector3(-56, 0, BZ + 36));
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, polePts.length);
  polePts.forEach((p, i) => poles.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)));
  shadow(poles, true, false); root.add(poles);
  { const wire: number[] = []; // catenária entre postes (3 condutores)
    for (let i = 0; i < polePts.length - 1; i++) for (const off of [-1.1, 0, 1.1]) {
      const a = polePts[i], b = polePts[i + 1];
      for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8; const sag = (t: number) => -1.4 * 4 * t * (1 - t);
        wire.push(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0 + 10.45 + sag(t0), a.z + (b.z - a.z) * t0 + off, a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1 + 10.45 + sag(t1), a.z + (b.z - a.z) * t1 + off); }
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
    root.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#3b3f40', transparent: true, opacity: 0.7 }))); }

  // ───────────────────────── CONDUTORES (grafo elétrico colado à geometria física) ─────────────────────────
  // Cada rota é uma polilinha com cantos exatos sobre a face externa do condutor real (eletrocalha, eletroduto, cabo, rede aérea).
  // CC só antes do inversor; CA depois. Representação educativa, não traçado executivo.
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const pipeMat = std({ color: '#7f8689', metalness: 0.7, roughness: 0.4 });
  const cableMat = std({ color: '#141617', roughness: 0.6 });
  const pipe = (pts: THREE.Vector3[], r: number, mat: THREE.Material) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = a.distanceTo(b); if (len < 1e-3) continue;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
      c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      root.add(shadow(c, true, false));
    }
  };
  const farTray = layout.spec.ridgeSetbackM + layout.spec.rowsPerSlope * (mL + 0.02);
  const trayEnds = (x: number, sgn: number) => ({ a: V(x, ry - 0.05, BZ), b: V(x, H + ridge - farTray * Math.sin(layout.pitchRad) + 0.2, BZ + sgn * farTray * Math.cos(layout.pitchRad)) });
  const onTray = (x: number, sgn: number, z: number) => { const { a, b } = trayEnds(x, sgn); const t = THREE.MathUtils.clamp((z - a.z) / (b.z - a.z), 0, 1); return V(x, a.y + (b.y - a.y) * t + 0.075, z); };
  const walkX = (block: number) => layout.blockBounds.find((b) => b.slope === 'N' && b.block === block)!.x1 + layout.spec.walkwayM / 2;
  const top = ry + 0.085;              // face superior das eletrocalhas horizontais
  const wallX = wx - 0.62;             // face externa das eletrocalhas no oitão
  const sbZ = [0, 1, 2, 3].map((i) => BZ + 3.2 + i * 2.1);
  // cabo do módulo-herói: caixa de junção → borda do módulo → eletrocalha do corredor
  const hero = macro.group; hero.updateMatrixWorld(true);
  const local = (x: number, y: number, z: number) => hero.localToWorld(V(x, y, z));
  const jzL = -(macro.length / 2 - 0.032 - 0.22);
  const jbW = local(0, mT / 2 - 0.03, jzL), edgeW = local(-macro.width / 2 - 0.03, mT / 2 - 0.03, jzL);
  const xHero = walkX(1); const trayPt = onTray(xHero, 1, edgeW.z);
  const heroCable = new THREE.Group(); heroCable.name = 'hero_cable'; const before = root.children.length;
  pipe([jbW, edgeW, V(trayPt.x, trayPt.y - 0.03, trayPt.z)], 0.006, cableMat);
  for (const c of root.children.splice(before)) heroCable.add(c); root.add(heroCable); macro.cable = heroCable;
  const ridgeWest = [V(wx - 0.4, top, BZ), V(wallX, top, BZ), V(wallX, 3.3, BZ)];
  const conductors: World['conductors'] = [];
  conductors.push({ id: 'dc_hero', kind: 'dc', steps: ['modulo', 'cc'], pts: [jbW, edgeW, trayPt, V(xHero, top, BZ), ...ridgeWest] });
  const xN = walkX(0); const nEnd = trayEnds(xN, -1).b;
  conductors.push({ id: 'dc_north', kind: 'dc', steps: ['modulo', 'cc'], pts: [V(xN, nEnd.y + 0.075, nEnd.z), V(xN, top, BZ), ...ridgeWest] });
  // eletrocalha do oitão → cada caixa de proteção (string box) → eletroduto curto → inversor
  sbZ.forEach((z, i) => {
    conductors.push({ id: `dc_sb${i + 1}`, kind: 'dc', steps: ['cc'], pts: [V(wallX, 3.3, BZ), V(wallX, 3.3, z), V(wallX, 3.05, z), V(wx - 0.13, 3.05, z), V(wx - 0.13, 2.93, z)] });
    conductors.push({ id: `dc_inv${i + 1}`, kind: 'dc', steps: ['cc', 'inversor'], pts: [V(wx - 0.165, 2.4, z), V(wx - 0.165, 1.9, z)] });
  });
  // CA: saída de cada inversor → eletroduto CA na parede → quadro geral
  const acY = 0.62, acX = wx - 0.25;
  pipe([V(acX, acY, sbZ[0] - 0.2), V(acX, acY, BZ + 10.8)], 0.028, pipeMat);
  sbZ.forEach((z, i) => {
    pipe([V(acX, 1.02, z), V(acX, acY, z)], 0.018, pipeMat);
    conductors.push({ id: `ac_inv${i + 1}`, kind: 'ac', steps: ['inversor', 'consumo'], pts: [V(acX - 0.035, 1.02, z), V(acX - 0.035, acY, z), V(acX - 0.035, acY, BZ + 10.8), V(wx - 0.66, acY, BZ + 11.2)] });
  });
  // quadro → cargas internas (passa pela parede e termina nela) e → cabine de medição (vala) → rede aérea
  conductors.push({ id: 'ac_load', kind: 'ac', steps: ['consumo'], pts: [V(wx - 0.66, 1.25, BZ + 11.6), V(wx - 0.02, 1.25, BZ + 11.6)] });
  const riser = [V(-47.1, 3.25, BZ + 31.2), V(-55.2, 10.2, BZ + 35.6), V(-56, 10.45, BZ + 36)];
  pipe(riser.slice(0, 2), 0.02, cableMat);
  const grid: THREE.Vector3[] = [V(wx - 0.4, 0.1, BZ + 12.45), V(wx - 0.4, 0.08, BZ + 13.8), V(-36, 0.08, BZ + 26), V(-46.9, 0.08, BZ + 30.4), V(-46.9, 3.25, BZ + 30.4), ...riser];
  for (let i = 0; i < polePts.length - 1; i++) {
    const a = polePts[i], b = polePts[i + 1];
    for (let k = 1; k <= 8; k++) { const t = k / 8; grid.push(V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + 10.45 - 1.4 * 4 * t * (1 - t), a.z + (b.z - a.z) * t)); }
  }
  conductors.push({ id: 'ac_grid', kind: 'ac', steps: ['consumo'], pts: grid });

  // ───────────────────────── VEÍCULOS (perfil extrudado, sem caixas de brinquedo) ─────────────────────────
  const carGeo = (() => {
    const prof = new THREE.Shape([[-2.2, 0.34], [2.2, 0.34], [2.22, 0.7], [1.98, 0.86], [0.92, 0.96], [0.36, 1.4], [-1.08, 1.44], [-1.86, 0.99], [-2.22, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)));
    const body = new THREE.ExtrudeGeometry(prof, { depth: 1.62, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2, steps: 1 });
    body.translate(0, 0, -0.81);
    const glassShape = new THREE.Shape([[0.86, 0.98], [0.37, 1.36], [-1.03, 1.4], [-1.74, 1.01]].map(([x, y]) => new THREE.Vector2(x, y)));
    const glass = new THREE.ExtrudeGeometry(glassShape, { depth: 1.7, bevelEnabled: false }); glass.translate(0, 0, -0.85);
    const wheels: THREE.BufferGeometry[] = [];
    for (const x of [-1.38, 1.38]) for (const z of [-0.84, 0.84]) wheels.push(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14).rotateX(Math.PI / 2).translate(x, 0.33, z));
    const g = mergeGeometries([body, glass, mergeGeometries(wheels)!.toNonIndexed()], true)!;
    g.rotateY(Math.PI / 2); // comprimento ao longo de Z (vagas N-S)
    return g;
  })();
  const carSlots: Array<[number, number]> = [];
  for (let x = 32.6; x < 64; x += 2.6) for (const z of [BZ - 19, BZ - 1]) if (rand() > 0.3) carSlots.push([x, z]);
  const cars = new THREE.InstancedMesh(carGeo, [std({ roughness: 0.28, metalness: 0.6 }), std({ color: '#0d1214', roughness: 0.05, metalness: 0.9 }), std({ color: '#121314', roughness: 0.9 })], carSlots.length);
  const palette = ['#e9ebe8', '#1f2326', '#8b9196', '#3b4a5a', '#c9c3b6', '#5a1f22', '#2e3f36', '#d8d8d3'];
  const carShadow = new THREE.InstancedMesh(quad, new THREE.MeshBasicMaterial({ map: shadowTex, color: '#000', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), carSlots.length);
  carSlots.forEach(([x, z], i) => {
    cars.setMatrixAt(i, m4.makeTranslation(x, 0.02, z)); cars.setColorAt(i, new THREE.Color(palette[Math.floor(rand() * palette.length)]));
    carShadow.setMatrixAt(i, m4.makeScale(2.6, 1, 5.4).setPosition(x, 0.05, z));
  });
  cars.name = 'vehicles'; shadow(cars); root.add(cars, carShadow);
  // carretas nas docas
  const trailerMat = std({ color: '#eceeea', roughness: 0.5, metalness: 0.2, normalMap: repeatTex(rib, 6, 1), normalScale: new THREE.Vector2(0.5, 0.5) });
  const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16).rotateZ(Math.PI / 2);
  const tireMat = std({ color: '#141516', roughness: 0.9 });
  for (const x of [-9, 9]) {
    const z0 = BZ + W / 2 + 1.5;
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.9, 13), trailerMat); trailer.position.set(x, 2.65, z0 + 6.5); root.add(shadow(trailer));
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 13), tireMat); chassis.position.set(x, 1.05, z0 + 6.5); root.add(chassis);
    for (const zz of [z0 + 10.2, z0 + 11.6]) for (const sx of [-1, 1]) { const w = new THREE.Mesh(wheelGeo, tireMat); w.position.set(x + sx * 1.05, 0.5, zz); root.add(shadow(w)); }
    const tcab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.7, 2.4), std({ color: x < 0 ? '#2d4a3e' : '#3a3f44', roughness: 0.32, metalness: 0.5 }));
    tcab.position.set(x, 1.95, z0 + 14.6); root.add(shadow(tcab));
    const wind = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), std({ color: '#111619', roughness: 0.05, metalness: 0.9 })); wind.position.set(x, 2.55, z0 + 15.81); root.add(wind);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(wheelGeo, tireMat); w.position.set(x + sx * 1.05, 0.5, z0 + 14.6); root.add(w); }
    contact(x, z0 + 8, 3.6, 17, 0.55);
  }

  // ───────────────────────── VEGETAÇÃO (eucaliptos e copas suaves) ─────────────────────────
  /** Copa por aglomerado de lóbulos com oclusão por vértice (base/interior escuros, topo iluminado). */
  const lobeCanopy = (lobes: number, seed: number, stretchY = 1, radius = 2.2) => {
    const r2 = rng(seed); const parts2: THREE.BufferGeometry[] = [];
    for (let i = 0; i < lobes; i++) {
      let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(radius * (0.42 + r2() * 0.34), hi ? 2 : 1);
      g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) { const f = 1 + (r2() - 0.5) * 0.34; p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * stretchY, p.getZ(k) * f); }
      const a = r2() * Math.PI * 2, el = (r2() - 0.35) * 1.4, d = radius * (0.25 + r2() * 0.55);
      g.translate(Math.cos(a) * d, el * radius * 0.55 * stretchY, Math.sin(a) * d);
      parts2.push(g);
    }
    const m = mergeGeometries(parts2)!; m.computeVertexNormals();
    m.computeBoundingBox(); const bb = m.boundingBox!; const p = m.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3); const cy = (bb.min.y + bb.max.y) / 2, hgt = bb.max.y - bb.min.y;
    for (let k = 0; k < p.count; k++) {
      const yN = (p.getY(k) - bb.min.y) / hgt; const rad = Math.hypot(p.getX(k), p.getZ(k), (p.getY(k) - cy) * 0.6) / (radius * 1.1);
      const ao = THREE.MathUtils.clamp(0.42 + yN * 0.5 + Math.min(1, rad) * 0.25, 0.35, 1.1);
      const speckle = .90 + .10 * Math.sin(p.getX(k) * 2.8 + p.getZ(k) * 3.4 + k * .37);
      const warmth = .90 + .10 * yN;
      col.set([ao * .88 * warmth * speckle, ao * .97 * speckle, ao * .82 * speckle], k * 3);
    }
    m.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return m;
  };
  const broadCanopy = mergeGeometries([lobeCanopy(9, 3), lobeCanopy(7, 4, 0.9, 1.8).translate(1.1, 0.6, -0.6)])!.translate(0, 5.2, 0);
  const broadTrunk = new THREE.CylinderGeometry(0.16, 0.28, 4.6, 6).translate(0, 2.3, 0);
  const eucCanopy = mergeGeometries([lobeCanopy(7, 9, 2.2, 1.5).translate(0, 16.5, 0), lobeCanopy(6, 12, 1.9, 1.25).translate(0.4, 12, 0.3)])!;
  const eucTrunk = new THREE.CylinderGeometry(0.09, 0.2, 15, 6).translate(0, 7.5, 0);
  const farCanopy = lobeCanopy(3, 21, 1.1, 3.2).translate(0, 6.5, 0);
  const leaf = std({ roughness: 0.77, color: '#e1e8d9', vertexColors: true, metalness: 0.02 });
  const bark = std({ color: '#6f6658', roughness: 1 });
  const barkLight = std({ color: '#8f877a', roughness: 0.9 });
  type Tree = [number, number, number, number]; // x, z, escala, rot
  const near: Tree[] = [], euc: Tree[] = [], far: Tree[] = [];
  const blocked = (x: number, z: number) =>
    (x > -40 && x < 41 && z > BZ - 17 && z < BZ + 40) || (x > 28 && x < 68 && z > BZ - 28 && z < BZ + 16) ||
    (x > -60 && x < -40 && z > BZ + 24 && z < BZ + 40) || (z > ROAD_Z0 - 4 && z < ROAD_Z1 + 4) || (x > 2 && x < 24 && z > BZ + 36 && z < ROAD_Z0);
  for (let x = -96; x <= 98; x += 6.5 + rand() * 3) euc.push([x, BZ - 57 + (rand() - 0.5) * 5, 0.65 + rand() * 0.3, rand() * 6]); // quebra-vento norte
  let guard = 0;
  while (near.length < (hi ? 110 : 60) && guard++ < 6000) {
    const x = -130 + rand() * 280, z = BZ - 70 + rand() * 170;
    if (blocked(x, z) || Math.abs(x) < 90 && z < BZ - 34 && z > BZ - 42) continue;
    if (Math.sin(x * 0.05) * Math.cos(z * 0.06) < -0.15 && rand() > 0.2) continue; // agrupamentos naturais
    if (near.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 14)) continue;
    near.push([x, z, 0.7 + rand() * 0.8, rand() * 6]);
  }
  guard = 0;
  while (far.length < (hi ? 480 : 220) && guard++ < 20000) {
    const a = rand() * Math.PI * 2, r = 170 + Math.pow(rand(), 0.7) * 900;
    const x = Math.cos(a) * r, z = BZ + Math.sin(a) * r;
    if (Math.sin(x * 0.011 + 0.7) * Math.cos(z * 0.013) < 0.05) continue; // manchas de mata
    if (z > ROAD_Z0 - 6 && z < ROAD_Z1 + 6) continue;
    if (treeBlocked(x, z)) continue;
    far.push([x, z, 0.9 + rand() * 1.1, rand() * 6]);
  }
  const greens = ['#3c472b', '#46522f', '#353f27', '#4d5833', '#414c2d', '#525c37'];
  const plant = (geo: THREE.BufferGeometry, mat: THREE.Material, list: Tree[], colorize: boolean, name: string, castShadow = true) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length); const s3 = new THREE.Vector3();
    list.forEach(([x, z, s, r], i) => {
      m4.compose(v.set(x, terrainHeight(x, z), z), q.setFromEuler(e.set(0, r, 0)), s3.set(s, s * (0.9 + ((i * 7919) % 100) / 250), s));
      im.setMatrixAt(i, m4); if (colorize) im.setColorAt(i, new THREE.Color(greens[(i * 31) % greens.length]));
    });
    im.name = name; im.castShadow = castShadow; im.receiveShadow = true; root.add(im); return im;
  };
  plant(broadTrunk, bark, near, false, 'trees'); plant(broadCanopy, leaf, near, true, 'trees');
  plant(eucTrunk, barkLight, euc, false, 'trees'); plant(eucCanopy, leaf, euc, true, 'trees');
  plant(farCanopy, leaf, far, true, 'trees_far', false);

  // ───────────────────────── TERRITÓRIO (V0.6): subestação, cidade, linha rural, campo ─────────────────────────
  const territory = buildTerritory({
    root, quality, rand, terrainHeight,
    carGeo, carMats: cars.material as THREE.Material[], carPalette: palette,
    canopyGeo: broadCanopy, trunkGeo: broadTrunk, leaf, bark,
    poleGeo, poleMat, cableMat, glowTex, shadowTex, nightMaterials,
    gridEnd: conductors.find((c) => c.id === 'ac_grid')!.pts.at(-1)!.clone(),
  });
  conductors.push(...territory.conductors);

  // ───────────────────────── ILUMINAÇÃO EXTERNA (noite) ─────────────────────────
  for (const [x, z] of [[-30, BZ + 39], [-6, BZ + 39], [18, BZ + 39], [42, BZ + 39], [48, BZ - 12], [62, BZ - 12], [-34, BZ - 2]] as Array<[number, number]>) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), poleMat); p.position.set(x, 4, z); root.add(shadow(p, true, false));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.35), lampHeadMat); head.position.set(x, 8, z); root.add(head);
    addPool(x, z, 11, '#ffd9a0', 0.5);
  }
  function addPool(x: number, z: number, size: number, color: string, max: number) {
    const mat = new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.06, z); pool.renderOrder = 2;
    root.add(pool); nightGlows.push({ mat, max });
  }

  // ───────────────────────── ÂNCORAS DOS HOTSPOTS (inalteradas) ─────────────────────────
  const blockN1 = layout.modules.find((m) => m.slope === 'N' && m.block === 1 && m.row === 1 && m.col === 7)!;
  const edgeS = layout.modules.find((m) => m.slope === 'S' && m.block === 0 && m.row === 3 && m.col === 0)!;
  const anchors: Record<string, THREE.Vector3> = {
    modulos: new THREE.Vector3(blockN1.x, blockN1.y + 0.4, blockN1.z + BZ),
    estrutura: new THREE.Vector3(edgeS.x - 0.4, edgeS.y + 0.1, edgeS.z + BZ + 1.0),
    cabeamento: new THREE.Vector3(wx + 3, ry + 0.4, BZ),
    protecao: new THREE.Vector3(wx - 0.4, 2.7, BZ + 3.2),
    inversores: new THREE.Vector3(wx - 0.4, 1.5, BZ + 6.4),
    quadro: new THREE.Vector3(wx - 0.6, 2.3, BZ + 11.6),
    medicao: new THREE.Vector3(-49, 3.6, BZ + 31),
  };
  const bounds = new THREE.Box3(new THREE.Vector3(-SITE.w / 2, -SITE.depth, -SITE.d / 2), new THREE.Vector3(SITE.w / 2, 14, SITE.d / 2));

  return {
    root, layout, modules, rails, coastalTick:territory.coastalTick, coastalLight:territory.coastalLight, parts: { ...parts, ...territory.parts }, life: territory.life, zoneRoots: { ...territory.zoneRoots, industrial: bldg }, nightMaterials, nightGlows, anchors: { ...anchors, ...territory.anchors }, bounds, macro, conductors, polePts,
    setModulesShown(n: number) {
      modules.count = Math.max(0, Math.min(layout.modules.length, Math.round(n)));
      macro.group.visible = modules.count > macroIdx;
    },
  };
}
