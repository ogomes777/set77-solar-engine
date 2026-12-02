/**
 * TERRITÓRIO V0.6 “Rede Viva” — procedural, no MESMO mundo do galpão (coordenadas em experience/territory-plan.ts).
 * Subestação → cidade (dessaturada até a onda de energia chegar; ponteiro antecipa a luz) com casas FV, estádio com cobertura FV,
 * carport com recarga → linha rural → usina em solo e curral solar com gado.
 * Tudo é representação didática: sem cliente, sem dimensionamento executivo, sem promessa de abastecimento exclusivo.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FlowStepId } from '../core/solar-engine.ts';
import {
  ROAD, SUBSTATION, CITY, CITY_STREETS_X, CITY_STREETS_Z, STREET_W, STADIUM, CARPORT, HOUSE, POSTO, PLANT, BARN, PADDOCK, FARMHOUSE, AGRO,
  ruralLineXs, cityOrder, inRect, type Rect, type ZoneId,
} from '../experience/territory-plan.ts';
import * as T from './textures.ts';
import {buildCoastalWorld,createOpenOcean} from './coastal-world.ts';
import {AIRPORT,PORT} from '../experience/territory-plan.ts';

export type Conductor = { id: string; kind: 'dc' | 'ac'; steps: FlowStepId[]; pts: THREE.Vector3[] };
export interface LifeUniforms { uWave: { value: number }; uPtr: { value: THREE.Vector3 }; uPtrK: { value: number }; uGlow: { value: number } }
export interface TerritoryKit {
  root: THREE.Group; quality: 'high' | 'low'; rand: () => number;
  terrainHeight: (x: number, z: number) => number;
  carGeo: THREE.BufferGeometry; carMats: THREE.Material[]; carPalette: string[];
  canopyGeo: THREE.BufferGeometry; trunkGeo: THREE.BufferGeometry; leaf: THREE.Material; bark: THREE.Material;
  poleGeo: THREE.BufferGeometry; poleMat: THREE.Material; cableMat: THREE.Material;
  glowTex: THREE.Texture; shadowTex: THREE.Texture;
  nightMaterials: Array<{ mat: THREE.MeshStandardMaterial; max: number }>;
  gridEnd: THREE.Vector3; // topo do último poste da linha principal (condutor central)
}
export interface Territory {
  conductors: Conductor[];
  anchors: Record<string, THREE.Vector3>;
  parts: Record<string, THREE.Object3D[]>;
  life: LifeUniforms;
  /** objetos clicáveis no filme para entrar na exploração de cada lugar */
  zoneRoots: Partial<Record<ZoneId, THREE.Object3D>>;
  coastalTick(t:number,visible:boolean,oceanVisible:boolean):void;
  coastalLight(dir:THREE.Vector3,sky:THREE.Color,sun:THREE.Color,top:THREE.Color):void;
}

const LIME = new THREE.Color('#d7ec96');
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const hl = (p: THREE.MeshStandardMaterialParameters) => std({ ...p, emissive: LIME.clone(), emissiveIntensity: 0 }); // destacável no modo explorar

/**
 * Dessaturação/vida da cidade por instância (atributo aOrder) — a cor volta e as janelas acendem quando a onda (uWave) passa.
 * O ponteiro (uPtr/uPtrK) antecipa localmente. Mesma fórmula de cityLife() em territory-plan.ts.
 */
function patchLife(mat: THREE.MeshStandardMaterial, u: LifeUniforms, o: { windows?: boolean; winMinY?: number; lamp?: number } = {}) {
  const key = `life-${o.windows ? 'w' : ''}${o.lamp ? 'l' : ''}-${o.winMinY ?? 0}`;
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aOrder; varying float vOrder; varying vec3 vWPos; varying vec3 vWN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vOrder = aOrder; vec4 wp = vec4(transformed, 1.0); mat3 nm = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; nm = nm * mat3(instanceMatrix);
        #endif
          wp = modelMatrix * wp; vWPos = wp.xyz; vWN = normalize(nm * objectNormal); }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uWave; uniform vec3 uPtr; uniform float uPtrK; uniform float uGlow; varying float vOrder; varying vec3 vWPos; varying vec3 vWN;
        float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float life = clamp((uWave * 1.2 - vOrder) / 0.16, 0.0, 1.0);
        life = max(life, uPtrK * (1.0 - smoothstep(28.0, 90.0, distance(vWPos.xz, uPtr.xz))));
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(vec3(lum) * vec3(0.93, 0.95, 0.97), diffuseColor.rgb, 0.08 + 0.92 * life);
        ${o.windows ? `if (abs(vWN.y) < 0.5) {
          float u = abs(vWN.x) > 0.5 ? vWPos.z : vWPos.x; float fy = fract(vWPos.y / 3.4); float fu = fract(u / 2.8);
          float win = step(0.3, fy) * step(fy, 0.8) * step(0.18, fu) * step(fu, 0.82) * step(${(o.winMinY ?? 1.2).toFixed(2)}, vWPos.y);
          float lit = step(0.4, h31(vec3(floor(u / 2.8), floor(vWPos.y / 3.4), vOrder * 97.0)));
          diffuseColor.rgb *= 1.0 - 0.5 * win;
          totalEmissiveRadiance += vec3(1.0, 0.74, 0.46) * win * lit * life * uGlow;
        }` : ''}
        ${o.lamp ? `totalEmissiveRadiance += vec3(1.0, 0.84, 0.6) * life * uGlow * ${o.lamp.toFixed(2)};` : ''}`);
  };
  return mat;
}
/** Geometria própria com aOrder por instância (InstancedBufferAttribute) ou por vértice (mesh única). */
function withOrder(geo: THREE.BufferGeometry, orders: number[] | number): THREE.BufferGeometry {
  const g = geo.clone();
  if (Array.isArray(orders)) g.setAttribute('aOrder', new THREE.InstancedBufferAttribute(new Float32Array(orders), 1));
  else g.setAttribute('aOrder', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(orders), 1));
  return g;
}
const shadow = <O extends THREE.Object3D>(m: O, cast = true, receive = true): O => { m.castShadow = cast; m.receiveShadow = receive; return m; };
/** UV do topo/fundo de uma caixa escalados para repetir a textura do módulo (u × v módulos). */
function pvBox(w: number, h: number, d: number, u: number, v: number): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
}
function canvasTex(W: number, H: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

export function buildTerritory(k: TerritoryKit): Territory {
  const { root, rand } = k; const hi = k.quality === 'high';
  const conductors: Conductor[] = []; const anchors: Record<string, THREE.Vector3> = {}; const parts: Record<string, THREE.Object3D[]> = {};
  const part = (key: string, ...objs: THREE.Object3D[]) => { (parts[key] ||= []).push(...objs); };
  const life: LifeUniforms = { uWave: { value: 0 }, uPtr: { value: V(0, 0, 1e6) }, uPtrK: { value: 0 }, uGlow: { value: 1 } };
  const zoneRoots: Territory['zoneRoots'] = {};

  // texturas compartilhadas
  const modMap = T.moduleTexture(); modMap.wrapS = modMap.wrapT = THREE.RepeatWrapping;
  const pvMat = () => hl({ map: modMap, roughness: 0.22, metalness: 0.3, envMapIntensity: 1.6 });
  const steel = std({ color: '#b9bec0', metalness: 0.85, roughness: 0.35 });
  const darkSteel = std({ color: '#5d6466', metalness: 0.7, roughness: 0.45 });
  const concreteMat = std({ color: '#cfccc4', roughness: 0.9 });
  const asphaltMat = std({ color: '#3d403f', roughness: 0.95 });
  const wireMat = new THREE.LineBasicMaterial({ color: '#3b3f40', transparent: true, opacity: 0.7 });

  // utilitários de linha aérea: postes + 3 fases (LineSegments) + condutor central amostrado com flecha
  const sagPts = (a: THREE.Vector3, b: THREE.Vector3, h: number, sag: number, n = 8, off = 0) => {
    const out: THREE.Vector3[] = [];
    for (let i = 1; i <= n; i++) { const t = i / n; out.push(V(a.x + (b.x - a.x) * t + (off ? 0 : 0), a.y + (b.y - a.y) * t + h - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t + off)); }
    return out;
  };
  function overhead(pts: THREE.Vector3[], h: number, sag: number, geo: THREE.BufferGeometry, mat: THREE.Material, phases: number[], alongX: boolean): THREE.Vector3[] {
    const im = new THREE.InstancedMesh(geo, mat, pts.length);
    pts.forEach((p, i) => { m4.makeRotationY(alongX ? 0 : Math.PI / 2).setPosition(p.x, p.y, p.z); im.setMatrixAt(i, m4); });
    root.add(shadow(im, true, false));
    const wire: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) for (const off of phases) {
      const a = pts[i], b = pts[i + 1]; const ox = alongX ? 0 : off, oz = alongX ? off : 0;
      let prev = V(a.x + ox, a.y + h, a.z + oz);
      for (const s of sagPts(a, b, h, sag)) { const c = V(s.x + ox, s.y, s.z + oz); wire.push(prev.x, prev.y, prev.z, c.x, c.y, c.z); prev = c; }
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3)); root.add(new THREE.LineSegments(wg, wireMat));
    const center: THREE.Vector3[] = [V(pts[0].x, pts[0].y + h, pts[0].z)];
    for (let i = 0; i < pts.length - 1; i++) center.push(...sagPts(pts[i], pts[i + 1], h, sag));
    return center;
  }
  const shortPoleGeo = mergeGeometries([new THREE.CylinderGeometry(0.11, 0.17, 8.4, 6).translate(0, 4.2, 0), new THREE.BoxGeometry(0.12, 0.12, 1.8).translate(0, 8.0, 0)])!;

  // ───────────────────────── SUBESTAÇÃO (chegada da linha que sai do galpão) ─────────────────────────
  const sub = new THREE.Group(); sub.name = 'substation'; root.add(sub);
  { const { x, z, w, d } = SUBSTATION;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), std({ color: '#a7a294', roughness: 1 })); base.position.set(x, 0.1, z); sub.add(shadow(base, false, true));
    const trMat = hl({ color: '#8c958f', roughness: 0.6, metalness: 0.4 });
    for (const dx of [-5, 5]) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 2.6), trMat); tr.position.set(x + dx, 1.8, z + 1.5); sub.add(shadow(tr)); part('substation', tr);
      for (const fx of [-1.2, 0, 1.2]) { const bu = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.4, 8), std({ color: '#7a5f4a', roughness: 0.5 })); bu.position.set(x + dx + fx, 4.1, z + 1.5); sub.add(bu); }
      for (const fz of [-0.9, 0.9]) { const rad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.25), trMat); rad.position.set(x + dx, 1.9, z + 1.5 + fz * 1.6); sub.add(rad); }
    }
    // pórtico de entrada da linha
    const gantry = mergeGeometries([new THREE.BoxGeometry(0.35, 9, 0.35).translate(-4, 4.5, 0), new THREE.BoxGeometry(0.35, 9, 0.35).translate(4, 4.5, 0), new THREE.BoxGeometry(8.6, 0.4, 0.4).translate(0, 8.8, 0)])!;
    const g1 = new THREE.Mesh(gantry, steel); g1.position.set(x + 2, 0, z - d / 2 + 1.5); sub.add(shadow(g1));
    const house = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 4), std({ color: '#d5d1c6', roughness: 0.85 })); house.position.set(x - 8, 1.6, z + 5.5); sub.add(shadow(house));
    // cerca
    const fence = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 2.2, d + 1), new THREE.MeshStandardMaterial({ color: '#9aa0a0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, metalness: 0.6 }));
    fence.position.set(x, 1.1, z); sub.add(fence);
    anchors.subestacao = V(x, 4, z);
    // linha principal → pórtico → transformador (CA): continuação do condutor ac_grid
    const gTop = V(x + 2, 8.6, z - d / 2 + 1.5);
    conductors.push({ id: 'ac_sub', kind: 'ac', steps: ['consumo'], pts: [k.gridEnd.clone(), ...sagPts(k.gridEnd, V(gTop.x, gTop.y - 10.45 + 10.45, gTop.z), 0, 0.8, 8).map((p) => p), V(x + 5, 3.5, z - 2), V(x + 5, 3.5, z + 1.5)] });
  }

  // ───────────────────────── CIDADE ─────────────────────────
  const xs = [...CITY_STREETS_X].sort((a, b) => b - a); // -415 → -727
  const zsN = CITY_STREETS_Z.filter((z) => z < ROAD.z0), zsS = CITY_STREETS_Z.filter((z) => z > ROAD.z1);
  const half = STREET_W / 2;
  const stadiumRect: Rect = { x0: STADIUM.x - STADIUM.outA - 2, x1: STADIUM.x + STADIUM.outA + 2, z0: STADIUM.z - STADIUM.outB - 2, z1: STADIUM.z + STADIUM.outB + 2 };
  const carportRect: Rect = { x0: CARPORT.x - CARPORT.w / 2 - 2, x1: CARPORT.x + CARPORT.w / 2 + 2, z0: CARPORT.z - CARPORT.d / 2 - 2, z1: CARPORT.z + CARPORT.d / 2 + 2 };
  type Block = Rect & { kind: 'tower' | 'mid' | 'house' };
  const blocks: Block[] = [];
  const zBandsN: Array<[number, number]> = []; for (let i = 0; i < zsN.length; i++) zBandsN.push([zsN[i] + half, (zsN[i + 1] ?? ROAD.z0 - 4) - (zsN[i + 1] ? half : 0)]);
  const zBandsS: Array<[number, number]> = []; zBandsS.push([ROAD.z1 + 4, zsS[0] - half]); for (let i = 0; i < zsS.length - 1; i++) zBandsS.push([zsS[i] + half, zsS[i + 1] - half]);
  for (let i = 0; i < xs.length - 1; i++) {
    const x1 = xs[i] - half, x0 = xs[i + 1] + half;
    for (const [z0, z1] of zBandsN) {
      const b: Rect = { x0, x1, z0, z1 }; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (inRect(cx, cz, stadiumRect) || inRect(cx, cz, carportRect)) continue;
      blocks.push({ ...b, kind: cx < -572 && cz > -62 ? 'tower' : 'mid' });
    }
    for (const [z0, z1] of zBandsS) blocks.push({ x0, x1, z0, z1, kind: 'house' });
  }
  // ruas (recortadas pelo estádio) + calçadas/quadras
  { const geos: THREE.BufferGeometry[] = [];
    const seg = (x0: number, z0: number, x1: number, z1: number) => geos.push(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.028, (z0 + z1) / 2));
    for (const x of xs) { const zTop = x < STADIUM.x + STADIUM.outA + 4 && x > STADIUM.x - STADIUM.outA - 4 ? STADIUM.z + STADIUM.outB + 4 : CITY.z0; seg(x - half, zTop, x + half, ROAD.z0); seg(x - half, ROAD.z1, x + half, CITY.z1); }
    for (const z of CITY_STREETS_Z) { if ((z > -70 && z < -60) || z > 100) { seg(CITY.x0, z - half, CITY.x1, z + half); continue; }
      seg(STADIUM.x + STADIUM.outA + 4, z - half, CITY.x1, z + half); }
    const streets = new THREE.Mesh(mergeGeometries(geos)!, asphaltMat); streets.name = 'city_streets'; root.add(shadow(streets, false, true));
    const pav: THREE.BufferGeometry[] = [], lawn: THREE.BufferGeometry[] = [];
    for (const b of blocks) (b.kind === 'house' ? lawn : pav).push(new THREE.BoxGeometry(b.x1 - b.x0, 0.14, b.z1 - b.z0).translate((b.x0 + b.x1) / 2, 0.07, (b.z0 + b.z1) / 2));
    for (const r of [stadiumRect, carportRect]) pav.push(new THREE.BoxGeometry(r.x1 - r.x0, 0.12, r.z1 - r.z0).translate((r.x0 + r.x1) / 2, 0.06, (r.z0 + r.z1) / 2));
    root.add(shadow(new THREE.Mesh(mergeGeometries(pav)!, concreteMat), false, true));
    root.add(shadow(new THREE.Mesh(mergeGeometries(lawn)!, std({ color: '#8f9a68', roughness: 1 })), false, true));
  }
  // edifícios (torres e médios) — caixas instanciadas com janelas procedurais e cobertura plana
  const bld: Array<{ x: number; z: number; w: number; d: number; h: number; c: string }> = [];
  const facadeColors = ['#d9d4c8', '#c8c3b8', '#e4e1da', '#b9b3a6', '#cfd4d6', '#a9aeae', '#d7c9b2', '#e9e6df'];
  const roofPV: Array<{ x: number; z: number; w: number; d: number; y: number }> = [];
  for (const b of blocks) {
    if (b.kind === 'house') continue;
    const W = b.x1 - b.x0, D = b.z1 - b.z0;
    const nx = b.kind === 'tower' ? 2 : rand() > 0.4 ? 3 : 2, nz = 2;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (b.kind === 'tower' && rand() < 0.25) continue;
      const lw = W / nx, ld = D / nz; const sb = 1.6 + rand() * 2.2;
      const w = lw - sb * 2, d = ld - sb * 2; if (w < 6 || d < 6) continue;
      const h = b.kind === 'tower' ? 30 + rand() * 46 : 7 + Math.floor(rand() * 6) * 3.4;
      const x = b.x0 + lw * (i + 0.5), z = b.z0 + ld * (j + 0.5);
      bld.push({ x, z, w, d, h, c: facadeColors[Math.floor(rand() * facadeColors.length)] });
      if (b.kind === 'mid' && rand() < 0.55) roofPV.push({ x, z, w: w - 2.4, d: d - 2.4, y: h });
    }
  }
  { const geo = withOrder(new THREE.BoxGeometry(1, 1, 1), bld.map((b) => cityOrder(b.x, b.z)));
    const facade = patchLife(std({ color: '#ffffff', roughness: 0.85 }), life, { windows: true });
    const roof = patchLife(std({ color: '#7d817f', roughness: 0.9 }), life);
    const im = new THREE.InstancedMesh(geo, [facade, facade, roof, roof, facade, facade], bld.length);
    bld.forEach((b, i) => { im.setMatrixAt(i, m4.makeScale(b.w, b.h, b.d).setPosition(b.x, b.h / 2 + 0.1, b.z)); im.setColorAt(i, new THREE.Color(b.c)); });
    im.name = 'city_buildings'; root.add(shadow(im)); part('city', im);
    // FV em coberturas comerciais (fileiras levemente inclinadas para o norte)
    const rows: Array<[number, number, number, number, number]> = [];
    for (const r of roofPV) for (let z = r.z - r.d / 2 + 1.2; z < r.z + r.d / 2 - 1; z += 2.9) rows.push([r.x, r.y + 0.45, z, r.w, cityOrder(r.x, r.z)]);
    const rg = withOrder(pvBox(1, 0.06, 2.2, 1, 1), rows.map((r) => r[4]));
    const rm = patchLife(pvMat(), life);
    const rim = new THREE.InstancedMesh(rg, rm, rows.length);
    rows.forEach(([x, y, z, w], i) => { m4.compose(p3.set(x, y, z), q.setFromEuler(e.set(-0.17, 0, 0)), s3.set(w, 1, 1)); rim.setMatrixAt(i, m4); });
    rm.map = modMap.clone(); rm.map.repeat.set(10, 1); rm.map.needsUpdate = true;
    rim.name = 'city_roof_pv'; root.add(shadow(rim)); part('city_pv', rim);
  }
  // casas: corpo + telhado de duas águas (cumeeira E-O); água norte com FV em ~60% delas
  { const houses: Array<{ x: number; z: number; c: string; pv: boolean; rot: number }> = [];
    const wall = ['#efe9dd', '#e6dccb', '#f2efe8', '#d9cdb8', '#e9e1d3', '#cfd6d2', '#efe3cf'];
    for (const b of blocks) {
      if (b.kind !== 'house') continue;
      const nLot = Math.floor((b.x1 - b.x0) / 10.5); const lw = (b.x1 - b.x0) / nLot;
      for (const zr of [b.z0 + 8, b.z1 - 8]) for (let i = 0; i < nLot; i++) {
        const x = b.x0 + lw * (i + 0.5);
        if (Math.abs(x - HOUSE.x) < 12 && Math.abs(zr - HOUSE.z) < 4) continue; // casa explorável é própria, com quintal dos dois lados (câmera do explorar)
        houses.push({ x, z: zr, c: wall[Math.floor(rand() * wall.length)], pv: rand() < 0.62, rot: 0 });
      }
    }
    const W = HOUSE.w, D = HOUSE.d, H = HOUSE.wallH, R = HOUSE.roofH;
    const body = new THREE.BoxGeometry(W, H, D).translate(0, H / 2 + 0.14, 0);
    const roofGeo = (() => { // prisma com beiral de 0,5 m, cumeeira ao longo de X
      const o = 0.5, w2 = W / 2 + o, d2 = D / 2 + o, y0 = H + 0.14, y1 = y0 + R;
      const v = [-w2, y0, -d2, w2, y0, -d2, w2, y1, 0, -w2, y1, 0, -w2, y0, d2, w2, y0, d2, w2, y1, 0, -w2, y1, 0];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.setIndex([0, 3, 2, 0, 2, 1, 4, 5, 6, 4, 6, 7, 0, 7, 3, 0, 4, 7, 1, 2, 6, 1, 6, 5]); g.computeVertexNormals(); return g;
    })();
    const orders = houses.map((h) => cityOrder(h.x, h.z));
    const bodyIm = new THREE.InstancedMesh(withOrder(body, orders), patchLife(std({ color: '#ffffff', roughness: 0.9 }), life, { windows: true, winMinY: 0.9 }), houses.length);
    const roofIm = new THREE.InstancedMesh(withOrder(roofGeo, orders), patchLife(std({ color: '#a4553c', roughness: 0.8 }), life), houses.length);
    const roofCols = ['#a4553c', '#8e4a36', '#6b6f70', '#b5654a', '#7c4535'];
    houses.forEach((h, i) => { m4.makeTranslation(h.x, 0, h.z); bodyIm.setMatrixAt(i, m4); roofIm.setMatrixAt(i, m4); bodyIm.setColorAt(i, new THREE.Color(h.c)); roofIm.setColorAt(i, new THREE.Color(roofCols[i % roofCols.length])); });
    bodyIm.name = 'city_houses'; roofIm.name = 'city_house_roofs'; root.add(shadow(bodyIm), shadow(roofIm)); part('city', bodyIm, roofIm);
    const slope = Math.atan2(R, D / 2 + 0.5);
    const withPv = houses.filter((h) => h.pv);
    const arr = pvBox(W - 1.6, 0.05, 3.2, 6, 1.4).translate(0, 0, 0);
    const pvIm = new THREE.InstancedMesh(withOrder(arr, withPv.map((h) => cityOrder(h.x, h.z))), patchLife(pvMat(), life), withPv.length);
    withPv.forEach((h, i) => { const zc = -(D / 4 + 0.25), yc = HOUSE.wallH + 0.14 + R / 2 + 0.09; m4.compose(p3.set(h.x, yc, h.z + zc), q.setFromEuler(e.set(-slope, 0, 0)), s3.set(1, 1, 1)); pvIm.setMatrixAt(i, m4); });
    pvIm.name = 'city_house_pv'; root.add(shadow(pvIm)); part('city_pv', pvIm);
  }
  // árvores urbanas + postes de iluminação (acendem com a onda)
  { const trees: Array<[number, number]> = [];
    for (const b of blocks) if (b.kind === 'house') for (let x = b.x0 + 4; x < b.x1; x += 11 + rand() * 4) trees.push([x, b.z0 + 1.5], [x + 3, b.z1 - 1.5]);
    for (let x = CITY.x1 - 6; x > CITY.x0; x -= 18) if (!xs.some((sx) => Math.abs(sx - x) < 7)) trees.push([x, ROAD.z1 + 2.2]);
    const ord = trees.map(([x, z]) => cityOrder(x, z));
    const leafLife = patchLife(std({ color: '#ffffff', roughness: 0.9, vertexColors: true }), life);
    const tr = new THREE.InstancedMesh(withOrder(k.trunkGeo, ord), k.bark, trees.length), cn = new THREE.InstancedMesh(withOrder(k.canopyGeo, ord), leafLife, trees.length);
    trees.forEach(([x, z], i) => { const s = 0.55 + rand() * 0.35; m4.compose(p3.set(x, 0.1, z), q.setFromEuler(e.set(0, rand() * 6, 0)), s3.set(s, s, s)); tr.setMatrixAt(i, m4); cn.setMatrixAt(i, m4); cn.setColorAt(i, new THREE.Color(['#4b5a33', '#55633a', '#435230'][i % 3])); });
    root.add(shadow(tr), shadow(cn));
    const lamps: Array<[number, number, number]> = [];
    for (let x = CITY.x1 + 2; x > CITY.x0; x -= 26) { lamps.push([x, ROAD.z0 - 1.2, 1], [x - 13, ROAD.z1 + 1.2, -1]); }
    const lampPole = mergeGeometries([new THREE.CylinderGeometry(0.07, 0.1, 8, 6).translate(0, 4, 0), new THREE.BoxGeometry(0.08, 0.08, 1.6).translate(0, 7.9, 0.8)])!;
    const lampHead = new THREE.BoxGeometry(0.7, 0.14, 0.32).translate(0, 7.82, 1.55);
    const lo = lamps.map(([x, z]) => cityOrder(x, z));
    const lp = new THREE.InstancedMesh(lampPole, darkSteel, lamps.length), lh = new THREE.InstancedMesh(withOrder(lampHead, lo), patchLife(std({ color: '#2d3132' }), life, { lamp: 2.4 }), lamps.length);
    lamps.forEach(([x, z, s], i) => { m4.makeRotationY(s > 0 ? Math.PI : 0).setPosition(x, 0, z); lp.setMatrixAt(i, m4); lh.setMatrixAt(i, m4); });
    root.add(shadow(lp, true, false), lh);
    // carros estacionados ao longo das ruas residenciais
    const slots: Array<[number, number, number]> = [];
    for (const b of blocks) if (b.kind !== 'house' || rand() < 0.7) for (let x = b.x0 + 3; x < b.x1 - 3; x += 5.4) if (rand() < 0.35) slots.push([x, b.z1 + 1.6, Math.PI / 2]);
    const cars = new THREE.InstancedMesh(k.carGeo, k.carMats, slots.length);
    slots.forEach(([x, z, r], i) => { m4.makeRotationY(r).setPosition(x, 0.02, z); cars.setMatrixAt(i, m4); cars.setColorAt(i, new THREE.Color(k.carPalette[Math.floor(rand() * k.carPalette.length)])); });
    root.add(shadow(cars));
  }
  // rede de distribuição urbana: alimentador ao sul da avenida + ramais pelas ruas (a energia chega por muitos caminhos)
  { const feeder: THREE.Vector3[] = []; for (let x = SUBSTATION.x - 13; x >= CITY.x0 + 4; x -= 26) feeder.push(V(x, 0.1, ROAD.z1 + 3.4));
    const fc = overhead(feeder, 8.0, 0.5, shortPoleGeo, k.poleMat, [-0.7, 0.7], true);
    conductors.push({ id: 'ac_city_feeder', kind: 'ac', steps: ['consumo'], pts: [V(SUBSTATION.x - 5, 3.5, SUBSTATION.z - 3), V(SUBSTATION.x - 5, 8.0, SUBSTATION.z - 8), V(feeder[0].x, 8.1, feeder[0].z), ...fc.slice(1)] });
    let n = 0;
    for (const sx of xs.slice(1, -1)) {
      const lx = sx + half + 1.2;
      const tap = fc.reduce((best, p) => (Math.abs(p.x - lx) < Math.abs(best.x - lx) ? p : best), fc[0]);
      const south: THREE.Vector3[] = []; for (let z = ROAD.z1 + 3.4 + 26; z <= CITY.z1 - 4; z += 26) south.push(V(lx, 0.1, z));
      const sc = overhead([V(lx, 0.1, ROAD.z1 + 3.4), ...south], 8.0, 0.5, shortPoleGeo, k.poleMat, [-0.7, 0.7], false);
      conductors.push({ id: `ac_city_s${n}`, kind: 'ac', steps: ['consumo'], pts: [tap.clone(), ...sc.slice(1)] });
      const zTop = lx < STADIUM.x + STADIUM.outA + 6 && lx > STADIUM.x - STADIUM.outA - 6 ? STADIUM.z + STADIUM.outB + 8 : CITY.z0 + 6;
      const north: THREE.Vector3[] = [V(lx, 0.1, ROAD.z0 - 5.5)]; for (let z = ROAD.z0 - 5.5 - 26; z >= zTop; z -= 26) north.push(V(lx, 0.1, z));
      const nc = overhead(north, 8.0, 0.5, shortPoleGeo, k.poleMat, [-0.7, 0.7], false);
      conductors.push({ id: `ac_city_n${n}`, kind: 'ac', steps: ['consumo'], pts: [tap.clone(), V(lx, 8.0, ROAD.z0 - 5.5), ...nc.slice(1)] });
      n++;
    }
  }

  // ───────────────────────── MANSÃO SOLAR EXPLORÁVEL ─────────────────────────
  { const g = new THREE.Group(); g.name = 'solar_mansion'; g.position.set(HOUSE.x, 0, HOUSE.z); root.add(g); zoneRoots.casa = g;
    const o = cityOrder(HOUSE.x, HOUSE.z);
    // Só a residência protagonista recebe arquitetura de mansão. A malha urbana instanciada fica intacta.
    const W = 17.5, D = 16, H = 6, R = 3.1;
    const wallM = patchLife(std({ color: '#efe6d6', roughness: 0.9 }), life, { windows: true, winMinY: 0.9 });
    const body = new THREE.Mesh(withOrder(new THREE.BoxGeometry(W, H, D).translate(0, H / 2 + 0.14, 0), o), wallM); g.add(shadow(body));
    const roofM = patchLife(std({ color: '#3e4144', roughness: 0.67, metalness: 0.18 }), life);
    const slope = Math.atan2(R, D / 2 + 0.5); const sl = Math.hypot(R, D / 2 + 0.5);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(withOrder(new THREE.BoxGeometry(W + 1, 0.12, sl), o), roofM); r.position.set(0, H + 0.14 + R / 2, s * (D / 4 + 0.25)); r.rotation.x = s * slope; g.add(shadow(r)); }
    const gable = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, R)]);
    for (const s of [-1, 1]) { const gm = new THREE.Mesh(withOrder(new THREE.ShapeGeometry(gable), o), wallM); gm.rotation.y = s * Math.PI / 2; gm.position.set(s * W / 2, H + 0.14, 0); g.add(gm); }

    // Linguagem de mansão: dois pavimentos, embasamento em pedra, pórtico de entrada,
    // janelas altas com caixilhos e varanda. Materiais usam a mesma onda luminosa da cidade.
    const stone = patchLife(std({ color: '#c6bba7', roughness: 0.8 }), life);
    const ivory = patchLife(std({ color: '#f6efe4', roughness: 0.77 }), life);
    const glass = patchLife(std({ color: '#38596c', metalness: 0.32, roughness: 0.18 }), life, { windows: true });
    const metal = patchLife(std({ color: '#b49b6c', roughness: 0.35, metalness: 0.58 }), life);
    const cube = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.MeshStandardMaterial) => {
      const mesh = new THREE.Mesh(withOrder(new THREE.BoxGeometry(w, h, d), o), mat);
      mesh.position.set(x, y, z); g.add(shadow(mesh)); return mesh;
    };
    cube(W + 1.8, 0.38, D + 2, 0, 0.18, 0, stone); // base ampla
    cube(W + 0.2, 0.34, D + 0.2, 0, H / 2 + 0.04, 0, stone); // friso entre andares
    cube(W + 0.5, 0.32, D + 0.5, 0, H - 0.06, 0, ivory); // coroamento
    for (const side of [-1, 1]) {
      // Molduras que prolongam a silhueta, visíveis inclusive na aproximação aérea.
      cube(0.46, H + 0.24, 0.46, side * (W / 2 - 0.5), H / 2, -D / 2 + 0.45, ivory);
      cube(0.46, H + 0.24, 0.46, side * (W / 2 - 0.5), H / 2, D / 2 - 0.45, ivory);
      // Janelas laterais em cada piso, deixando a lateral leste livre para o inversor.
      for (const y of [1.95, 4.85]) for (const z of [-3.7, 3.5]) {
        cube(0.08, 1.72, 1.62, side * (W / 2 + 0.065), y, z, glass);
        cube(0.11, 0.1, 1.82, side * (W / 2 + 0.13), y + 0.89, z, ivory);
        cube(0.11, 0.1, 1.82, side * (W / 2 + 0.13), y - 0.89, z, ivory);
      }
    }
    // Fachada principal ao norte, com janelas simétricas em dois andares.
    for (const y of [1.9, 4.8]) for (const x of [-6, -3.4, 3.4, 6]) {
      cube(1.55, 1.8, 0.09, x, y, -D / 2 - 0.065, glass);
      cube(1.68, 0.12, 0.16, x, y + 0.95, -D / 2 - 0.11, ivory);
      cube(1.68, 0.12, 0.16, x, y - 0.95, -D / 2 - 0.11, ivory);
      cube(0.1, 1.8, 0.13, x, y, -D / 2 - 0.13, ivory);
    }
    // A varanda nasce da laje do segundo pavimento; sem cobertura solta ou pilares duplicados.
    const front = -D/2;
    cube(6.1,.22,1.85,0,3.2,front-.86,stone);
    cube(4.4,2.25,.11,0,4.57,front-.07,metal);
    cube(4.12,2.04,.13,0,4.57,front-.13,glass);
    for(const x of [-1.38,0,1.38]) cube(.055,2.08,.17,x,4.57,front-.2,metal);
    // Guarda-corpo contínuo em vidro, com laterais e corrimão fino.
    const railGlass = std({color:'#a6c8d5',roughness:.13,metalness:.12,transparent:true,opacity:.52,depthWrite:false});
    cube(5.96,.93,.07,0,3.8,front-1.75,railGlass);
    for(const x of [-2.98,2.98]){
      cube(.07,.93,1.69,x,3.8,front-.89,railGlass);
      cube(.07,.08,1.75,x,4.27,front-.89,metal);
      cube(.065,.98,.065,x,3.8,front-1.75,metal);
    }
    cube(6.02,.075,.08,0,4.27,front-1.75,metal);
    // Entrada contemporânea: moldura de pedra, porta envidraçada e acesso junto à fachada.
    cube(3.8,.24,1.65,0,.27,front-.76,stone);
    cube(.29,2.86,.32,-1.58,1.65,front-.13,stone);
    cube(.29,2.86,.32,1.58,1.65,front-.13,stone);
    cube(3.44,.3,.35,0,2.98,front-.14,stone);
    cube(2.8,2.62,.13,0,1.58,front-.10,metal);
    cube(2.55,2.42,.15,0,1.58,front-.18,glass);
    cube(.075,2.38,.20,0,1.58,front-.24,metal);
    // Escadaria de acesso e dois jardins emolduram a casa sem ocupar a avenida.
    for (let i = 0; i < 3; i++) cube(5.4 + i * 0.35, 0.14, 0.62, 0, 0.09 + i * 0.105, -D / 2 - 3.4 + i * 0.42, stone);
    for (const x of [-W / 2 + 1.2, W / 2 - 1.2]) {
      cube(1.35, 0.55, 1.35, x, 0.46, -D / 2 - 2.25, stone);
      const crown = new THREE.Mesh(withOrder(new THREE.SphereGeometry(0.76, 12, 8), o), patchLife(std({ color: '#507043', roughness: 1 }), life));
      crown.position.set(x, 1.18, -D / 2 - 2.25); g.add(shadow(crown));
    }
    // FV na água norte: 36 módulos de tamanho real (3 × 12), com margem de manutenção.
    const pvM = patchLife(pvMat(), life);
    const pv = new THREE.Mesh(withOrder(pvBox(12 * 1.134, 0.04, 3 * 2.278, 12, 3), o), pvM);
    pv.position.set(0, H + 0.14 + R / 2 + 0.12, -(D / 4 + 0.25)); pv.rotation.x = -slope; g.add(shadow(pv)); part('casa_pv', pv);
    // inversor e string box na parede leste (sombreada), medidor na frente, ramal até o poste
    const inv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.5), hl({ color: '#e8ebe8', roughness: 0.4 })); inv.position.set(W / 2 + 0.12, 1.6, 1.5); g.add(shadow(inv)); part('casa_inversor', inv);
    const meter = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.2), hl({ color: '#cfd3cf', roughness: 0.5 })); meter.position.set(-2.4, 1.3, -D / 2 - 0.12); g.add(shadow(meter)); part('casa_medidor', meter);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 0.4), concreteMat); pillar.position.set(-2.4, 0.9, -D / 2 - 0.35); g.add(shadow(pillar));
    const loadM = hl({ color: '#3a3f42', roughness: 0.5 });
    const car = new THREE.Mesh(k.carGeo, k.carMats); car.position.set(2.6, 0.02, -D / 2 - 3.6); car.rotation.y = Math.PI / 2; g.add(shadow(car));
    const ac = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.3), loadM); ac.position.set(-W / 2 - 0.2, 2.2, 2.5); g.add(shadow(ac)); part('casa_cargas', ac);
    const cab = std({ color: '#2a2d2e', roughness: 0.6 });
    const wp = (x: number, y: number, z: number) => V(HOUSE.x + x, y, HOUSE.z + z);
    const roofEdge = wp(W / 2 + .56, H + .14 + R/2 + .1, -(D/4+.25));
    const tube = (pts: THREE.Vector3[], r: number) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const len = a.distanceTo(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), cab); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); root.add(m); } };
    const dcPts = [wp(6.4,H+.14+R/2+.1,-(D/4+.25)), roofEdge, wp(W/2+.56,H,-(D/4+.25)), wp(W/2+.08,H,-(D/4+.25)), wp(W/2+.08,1.9,1.5), wp(W/2+.12,1.85,1.5)];
    tube(dcPts.slice(1, 5), 0.025);
    conductors.push({ id: 'dc_house', kind: 'dc', steps: ['cc'], pts: dcPts });
    const acPts = [wp(W / 2 + 0.12, 1.35, 1.5), wp(W / 2 + 0.08, 0.35, 1.5), wp(W / 2 + 0.08, 0.35, -D / 2 - 0.08), wp(-2.4, 0.35, -D / 2 - 0.08), wp(-2.4, 1.05, -D / 2 - 0.12)];
    tube(acPts.slice(1, 4), 0.02);
    conductors.push({ id: 'ac_inv_house', kind: 'ac', steps: ['inversor'], pts: acPts });
    // ramal de ligação: medidor ↔ poste do alimentador em frente (bidirecional na rede; aqui mostrado no sentido da injeção)
    const pole = V(HOUSE.x - 1.2, 8.0, ROAD.z1 + 3.4); const mtop = wp(-2.4, 1.6, -D / 2 - 0.35);
    const drop = [mtop, wp(-2.4, 3.6, -D / 2 - 0.35), ...sagPts(wp(-2.4, 3.6 - 8, -D / 2 - 0.35), V(pole.x, 0, pole.z), 8, 0.4, 6)];
    { const lg = new THREE.BufferGeometry().setFromPoints(drop.flatMap((p, i) => (i ? [drop[i - 1], p] : []))); root.add(new THREE.LineSegments(lg, wireMat)); }
    conductors.push({ id: 'ac_house_drop', kind: 'ac', steps: ['consumo'], pts: drop });
    anchors.casa_pv = wp(0, H + R / 2 + 0.6, -(D / 4 + 0.25)); anchors.casa_inversor = wp(W / 2 + 0.3, 1.6, 1.5); anchors.casa_medidor = wp(-2.4, 1.4, -D / 2 - 0.4); anchors.casa_rede = drop[Math.floor(drop.length / 2)].clone(); anchors.casa_cargas = wp(-W / 2 - 0.3, 2.2, 2.5);
    part('casa_rede', pillar);
  }

  // ───────────────────────── ESTÁDIO (cobertura elíptica com módulos) ─────────────────────────
  { const S = STADIUM; const g = new THREE.Group(); g.name = 'stadium'; root.add(g); zoneRoots.estadio = g;
    const o = cityOrder(S.x, S.z + S.outB);
    const ell = (a: number, b: number, t: number, y: number) => V(S.x + Math.cos(t) * a, y, S.z + Math.sin(t) * b);
    const seg = hi ? 160 : 96;
    // arquibancada em degraus (perfil em zigue-zague girado sobre elipses interpoladas)
    const tiers = 13, prof: Array<[number, number]> = [[0, 1.0]];
    for (let i = 0; i < tiers; i++) { const r = i / tiers, r2 = (i + 1) / tiers, y = 1.0 + i * 1.45; prof.push([r, y + 1.45], [r2, y + 1.45]); }
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const cA = new THREE.Color('#2f5f66'), cB = new THREE.Color('#d8dcd8'), cC = new THREE.Color('#3b4448');
    for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI * 2;
      const sector = Math.floor((i / seg) * 16) % 2 ? cA : cB;
      for (const [r, y] of prof) { const a = S.inA + r * (S.outA - S.inA), b = S.inB + r * (S.outB - S.inB); const p = ell(a, b, t, y); pos.push(p.x, p.y, p.z); const c = r > 0.92 ? cC : sector; col.push(c.r, c.g, c.b); } }
    const np = prof.length;
    for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = (i + 1) * np + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const stands = new THREE.BufferGeometry(); stands.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); stands.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); stands.setIndex(idx); stands.computeVertexNormals();
    const standMat = patchLife(std({ color: '#ffffff', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), life);
    g.add(shadow(new THREE.Mesh(withOrder(stands, o), standMat)));
    // fachada externa com aletas verticais + mureta interna
    const topY = 1.0 + tiers * 1.45;
    const band = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, mat: THREE.Material, uvRep = 1) => {
      const p: number[] = [], uv: number[] = [], id: number[] = [];
      for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI * 2; const A = ell(a0, b0, t, y0), B = ell(a1, b1, t, y1); p.push(A.x, A.y, A.z, B.x, B.y, B.z); uv.push((i / seg) * uvRep, 0, (i / seg) * uvRep, 1); }
      for (let i = 0; i < seg; i++) { const a = i * 2; id.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); bg.setIndex(id); bg.computeVertexNormals();
      const m = new THREE.Mesh(withOrder(bg, o), mat); g.add(shadow(m)); return m;
    };
    const finTex = canvasTex(256, 64, (c) => { c.fillStyle = '#d8d6cf'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#9da3a3'; for (let x = 0; x < 256; x += 16) c.fillRect(x, 0, 5, 64); c.fillStyle = 'rgba(40,50,55,.55)'; c.fillRect(0, 26, 256, 12); }, true);
    band(S.outA, S.outB, S.outA, S.outB, 0, topY + 0.6, patchLife(std({ map: finTex, roughness: 0.8, side: THREE.DoubleSide }), life), 60);
    band(S.inA - 0.3, S.inB - 0.3, S.inA - 0.3, S.inB - 0.3, 0, 1.1, patchLife(std({ color: '#e6e6e0', roughness: 0.8, side: THREE.DoubleSide }), life));
    // cobertura: anel inclinado para dentro (drenagem) apoiado em pilares na borda externa
    const [ia, ib] = S.roofIn, [oa, ob] = S.roofOut;
    const roofSide = patchLife(std({ color: '#e3e5e2', metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide }), life);
    band(ia, ib, oa, ob, S.roofY, S.roofY + 2.2, roofSide);
    const colGeo = new THREE.CylinderGeometry(0.45, 0.6, S.roofY + 2.2, 8).translate(0, (S.roofY + 2.2) / 2, 0);
    const nCol = 40; const cols = new THREE.InstancedMesh(withOrder(colGeo, Array(nCol).fill(o)), patchLife(std({ color: '#d4d6d3', roughness: 0.6, metalness: 0.3 }), life), nCol);
    for (let i = 0; i < nCol; i++) { const t = (i / nCol) * Math.PI * 2; const pnt = ell(oa - 0.6, ob - 0.6, t, 0); cols.setMatrixAt(i, m4.makeTranslation(pnt.x, 0, pnt.z)); }
    g.add(shadow(cols));
    // módulos sobre a cobertura (fileiras ao longo da elipse; inclinação da própria cobertura)
    const mods: THREE.Matrix4[] = []; const tan = new THREE.Vector3(), rad = new THREE.Vector3(), up = new THREE.Vector3(), basis = new THREE.Matrix4();
    for (const f of [0.14, 0.32, 0.5, 0.68, 0.86]) {
      const a = ia + (oa - ia) * f, b = ib + (ob - ib) * f; const y = S.roofY + 2.2 * f + 0.09;
      const per = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); const n = Math.floor(per / 1.2);
      for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2;
        tan.set(-Math.sin(t) * a, 0, Math.cos(t) * b).normalize();
        rad.set(Math.cos(t) * (oa - ia), 2.2, Math.sin(t) * (ob - ib)).normalize(); // sobe para fora
        up.crossVectors(rad, tan).normalize(); if (up.y < 0) up.negate();
        const zAx = new THREE.Vector3().crossVectors(tan, up).normalize();
        basis.makeBasis(tan, up, zAx); const c = ell(a, b, t, y); basis.setPosition(c.x, c.y, c.z); mods.push(basis.clone()); }
    }
    const pvGeo = withOrder(pvBox(1.134, 0.04, 2.278, 1, 1), Array(mods.length).fill(o));
    const spv = new THREE.InstancedMesh(pvGeo, patchLife(pvMat(), life), mods.length); mods.forEach((mm, i) => spv.setMatrixAt(i, mm));
    spv.name = 'stadium_pv'; g.add(shadow(spv)); part('estadio_pv', spv);
    // refletores sob a borda interna da cobertura (cargas que acendem com a cidade)
    const nL = 28; const lights = new THREE.InstancedMesh(withOrder(new THREE.BoxGeometry(2.2, 0.5, 0.9), Array(nL).fill(o)), patchLife(std({ color: '#2b2f31' }), life, { lamp: 3.2 }), nL);
    for (let i = 0; i < nL; i++) { const t = (i / nL) * Math.PI * 2; const pnt = ell(ia + 0.8, ib + 0.8, t, S.roofY - 0.4); m4.makeRotationY(-t).setPosition(pnt.x, pnt.y, pnt.z); lights.setMatrixAt(i, m4); }
    g.add(lights); part('estadio_cargas', lights);
    // campo: gramado listrado com marcações + pista/entorno
    const [fw, fd] = S.field;
    const fieldTex = canvasTex(1024, 640, (c) => {
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#3f7a3a' : '#4a8a42'; c.fillRect((i * 1024) / 16, 0, 1024 / 16 + 1, 640); }
      c.strokeStyle = 'rgba(245,245,240,.9)'; c.lineWidth = 4; const m = 40; c.strokeRect(m, m, 1024 - 2 * m, 640 - 2 * m);
      c.beginPath(); c.moveTo(512, m); c.lineTo(512, 640 - m); c.stroke(); c.beginPath(); c.arc(512, 320, 70, 0, Math.PI * 2); c.stroke();
      c.strokeRect(m, 320 - 150, 130, 300); c.strokeRect(1024 - m - 130, 320 - 150, 130, 300);
    });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(fw + 8, fd + 6).rotateX(-Math.PI / 2), std({ map: fieldTex, roughness: 0.95 }));
    field.position.set(S.x, 0.16, S.z); g.add(shadow(field, false, true));
    const apron = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), std({ color: '#5d7a5a', roughness: 1 })); apron.scale.set(S.inA, 1, S.inB); apron.position.set(S.x, 0.14, S.z); g.add(shadow(apron, false, true));
    // sala técnica (inversores) junto à fachada leste + descida CC por um pilar
    const tx = S.x - S.outA - 3.2, tz = S.z - 6, t0 = Math.PI + Math.atan2(6, 80);
    const tech = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3, 6), hl({ color: '#cfd2cd', roughness: 0.6 })); tech.position.set(tx, 1.5, tz); g.add(shadow(tech)); part('estadio_inversores', tech);
    const colTop = ell(oa - 0.6, ob - 0.6, t0, S.roofY + 2.0), colBase = ell(oa - 0.6, ob - 0.6, t0, 2.8);
    conductors.push({ id: 'dc_stadium', kind: 'dc', steps: ['cc'], pts: [ell(ia + (oa - ia) * 0.5, ib + (ob - ib) * 0.5, t0, S.roofY + 1.25), colTop, colBase, V(tx + 1.62, 2.8, colBase.z), V(tx + 1.62, 2.8, tz)] });
    conductors.push({ id: 'ac_inv_stadium', kind: 'ac', steps: ['inversor'], pts: [V(tx - 1.62, 1.2, tz), V(tx - 2.4, 0.2, tz), V(tx - 2.4, 0.2, ROAD.z0 - 5.5)] });
    anchors.estadio_pv = ell(ia + (oa - ia) * 0.5, ib + (ob - ib) * 0.5, -0.9, S.roofY + 3); anchors.estadio_inversores = V(tx, 3.4, tz);
    anchors.estadio_cargas = ell(ia + 0.8, ib + 0.8, 2.6, S.roofY - 1); anchors.estadio_campo = V(S.x, 1, S.z);
  }

  // ───────────────────────── CARPORT COM RECARGA ─────────────────────────
  { const C = CARPORT; const g = new THREE.Group(); g.name = 'carport'; root.add(g); zoneRoots.carport = g;
    const o = cityOrder(C.x, C.z);
    const rows = C.rows, pitch = C.d / rows, len = C.w - 2;
    const canopyMat = patchLife(pvMat(), life); const slots: Array<[number, number, number]> = []; const colMat = patchLife(std({ color: '#c8ccce', metalness: 0.7, roughness: 0.35 }), life);
    for (let r = 0; r < rows; r++) {
      const z = C.z - C.d / 2 + pitch * (r + 0.5);
      const top = new THREE.Mesh(withOrder(pvBox(len, 0.06, 5.6, Math.round(len / 1.134), 2.45), o), canopyMat);
      top.position.set(C.x, 3.4, z); top.rotation.x = -0.09; g.add(shadow(top)); part('carport_pv', top);
      const beam = new THREE.Mesh(withOrder(new THREE.BoxGeometry(len, 0.3, 0.25), o), colMat); beam.position.set(C.x, 3.15, z); g.add(shadow(beam));
      for (let x = C.x - len / 2 + 2; x <= C.x + len / 2 - 2; x += 6) { const cl = new THREE.Mesh(withOrder(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 8), o), colMat); cl.position.set(x, 1.55, z); g.add(shadow(cl)); }
      // vagas dos dois lados da fileira de pilares
      for (let x = C.x - len / 2 + 1.6; x < C.x + len / 2 - 1; x += 2.7) for (const side of [-1, 1]) if (rand() < 0.72) slots.push([x, z + side * 2.6, side > 0 ? 0 : Math.PI]);
    }
    const cars = new THREE.InstancedMesh(k.carGeo, k.carMats, slots.length);
    slots.forEach(([x, z, r], i) => { m4.makeRotationY(r).setPosition(x, 0.14, z); cars.setMatrixAt(i, m4); cars.setColorAt(i, new THREE.Color(k.carPalette[Math.floor(rand() * k.carPalette.length)])); });
    g.add(shadow(cars));
    const lines = new THREE.Mesh(new THREE.PlaneGeometry(C.w, C.d).rotateX(-Math.PI / 2), std({ map: canvasTex(512, 512, (c) => { c.fillStyle = '#45484a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(240,240,235,.8)'; c.lineWidth = 3; for (let x = 0; x < 512; x += 36) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); } }), roughness: 0.95 }));
    lines.position.set(C.x, 0.13, C.z); g.add(shadow(lines, false, true));
    // carregadores (pedestais) na cabeceira leste de cada fileira, com status aceso
    const chgMat = hl({ color: '#e9ece9', roughness: 0.4 }); const ledMat = std({ color: '#203024', emissive: new THREE.Color('#9fe08a'), emissiveIntensity: 1.2 });
    for (let r = 0; r < rows; r++) for (const side of [-1, 1]) {
      const z = C.z - C.d / 2 + pitch * (r + 0.5) + side * 1.2;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.5, 0.5), chgMat); ped.position.set(C.x + len / 2 + 1.2, 0.85, z); g.add(shadow(ped)); part('carport_recarga', ped);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.3), ledMat); led.position.set(C.x + len / 2 + 1.2, 1.45, z); g.add(led);
    }
    const inv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.6), hl({ color: '#dfe2df', roughness: 0.4 })); inv.position.set(C.x + len / 2 - 2 + 0.25, 1.7, C.z - C.d / 2 + pitch * 0.5); g.add(shadow(inv)); part('carport_inversor', inv);
    const z0 = C.z - C.d / 2 + pitch * 0.5;
    conductors.push({ id: 'dc_carport', kind: 'dc', steps: ['cc'], pts: [V(C.x - 6, 3.25, z0), V(C.x + len / 2 - 2, 3.25, z0), V(C.x + len / 2 - 2, 2.1, z0), V(C.x + len / 2 - 2 + 0.1, 2.1, z0)] });
    conductors.push({ id: 'ac_inv_carport', kind: 'ac', steps: ['inversor'], pts: [V(C.x + len / 2 - 2 + 0.4, 1.4, z0), V(C.x + len / 2 + 1.2, 0.25, z0), V(C.x + len / 2 + 1.2, 0.25, C.z + C.d / 2 - pitch * 0.5), V(C.x + len / 2 + 1.2, 0.9, C.z + C.d / 2 - pitch * 0.5)] });
    anchors.carport_pv = V(C.x, 4.5, C.z); anchors.carport_recarga = V(C.x + len / 2 + 1.2, 1.9, C.z); anchors.carport_inversor = V(C.x + len / 2 - 1.7, 2.2, z0);
  }


  // ───────────────────────── POSTO COM COBERTURA FV E RECARGA (entrada da cidade) ─────────────────────────
  { const P = POSTO; const g = new THREE.Group(); g.name = 'posto'; root.add(g); zoneRoots.posto = g;
    const o = cityOrder(P.x, P.z);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(P.canopyW + 16, 0.12, ROAD.z0 - P.storeZ + 6), concreteMat); pad.position.set(P.x, 0.06, (ROAD.z0 + P.storeZ - 6) / 2); g.add(shadow(pad, false, true));
    const colM = patchLife(std({ color: '#e8eae8', roughness: 0.5, metalness: 0.3 }), life);
    const canopy = new THREE.Mesh(withOrder(new THREE.BoxGeometry(P.canopyW, 0.9, P.canopyD), o), patchLife(std({ color: '#f0f1ee', roughness: 0.5 }), life, { lamp: 0.6 }));
    canopy.position.set(P.x, 5.6, P.z); g.add(shadow(canopy));
    const pv = new THREE.Mesh(withOrder(pvBox(P.canopyW - 1, 0.05, P.canopyD - 1, Math.round((P.canopyW - 1) / 1.134), Math.round((P.canopyD - 1) / 2.278)), o), patchLife(pvMat(), life));
    pv.position.set(P.x, 6.1, P.z); pv.rotation.x = -0.05; g.add(shadow(pv)); part('posto_pv', pv);
    for (const dx of [-5, 5]) for (const dz of [-3, 3]) { const c = new THREE.Mesh(withOrder(new THREE.BoxGeometry(0.45, 5.2, 0.45), o), colM); c.position.set(P.x + dx, 2.6, P.z + dz); g.add(shadow(c)); }
    const dispM = patchLife(hl({ color: '#d7dad6', roughness: 0.45 }), life);
    for (const dx of [-5, 5]) for (const dz of [-3, 3]) { const d = new THREE.Mesh(withOrder(new THREE.BoxGeometry(1.2, 1.9, 0.6), o), dispM); d.position.set(P.x + dx + 1.4, 0.95, P.z + dz); g.add(shadow(d)); part('posto_bombas',d); }
    anchors.posto_bombas=V(P.x+6.4,1.8,P.z+3);
    const chgM = hl({ color: '#eef0ed', roughness: 0.4 }); const ledM = std({ color: '#203024', emissive: new THREE.Color('#9fe08a'), emissiveIntensity: 1.2 });
    for (const dz of [-3, 3]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 0.8), chgM); ch.position.set(P.x + P.canopyW / 2 + 2.5, 1.0, P.z + dz); g.add(shadow(ch)); part('posto_recarga', ch);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.5), ledM); led.position.set(P.x + P.canopyW / 2 + 2.5, 1.85, P.z + dz); g.add(led); }
    const store = new THREE.Mesh(withOrder(new THREE.BoxGeometry(16, 4, 8), o), patchLife(std({ color: '#e6e3dc', roughness: 0.85 }), life, { windows: true, winMinY: 0.6 }));
    store.position.set(P.x, 2.0, P.storeZ); g.add(shadow(store));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), std({ color: '#1d2a2e', roughness: 0.08, metalness: 0.8, emissive: new THREE.Color('#ffd9a8'), emissiveIntensity: 0.25 }));
    glass.position.set(P.x, 1.6, P.storeZ + 4.02); g.add(glass);
    const band = new THREE.Mesh(withOrder(new THREE.BoxGeometry(16.2, 0.7, 8.2), o), patchLife(std({ color: '#3f6f5a', roughness: 0.5 }), life)); band.position.set(P.x, 4.1, P.storeZ); g.add(band);
    const inv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.6), hl({ color: '#e1e4e1', roughness: 0.4 })); inv.position.set(P.x + 8.15, 1.8, P.storeZ + 1.5); g.add(shadow(inv)); part('posto_inversor', inv);
    const cars = new THREE.InstancedMesh(k.carGeo, k.carMats, 3);
    [[P.x - 3.6, P.z - 3], [P.x + 6.4, P.z + 3], [P.x + P.canopyW / 2 + 4.6, P.z - 3]].forEach(([x, z], i) => { m4.makeRotationY(Math.PI / 2).setPosition(x, 0.12, z); cars.setMatrixAt(i, m4); cars.setColorAt(i, new THREE.Color(k.carPalette[(i * 3) % k.carPalette.length])); });
    g.add(shadow(cars));
    const cx = P.x + 5, cz = P.z - 3;
    conductors.push({ id: 'dc_posto', kind: 'dc', steps: ['cc'], pts: [V(P.x - 4, 6.0, cz), V(cx, 6.0, cz), V(cx + 0.24, 5.1, cz), V(cx + 0.24, 0.3, cz), V(P.x + 8.15, 0.3, P.storeZ + 1.5), V(P.x + 8.15, 1.5, P.storeZ + 1.5)] });
    conductors.push({ id: 'ac_inv_posto', kind: 'ac', steps: ['inversor'], pts: [V(P.x + 8.15, 1.4, P.storeZ + 1.9), V(P.x + 8.4, 0.25, P.storeZ + 1.9), V(P.x + P.canopyW / 2 + 2.5, 0.25, P.storeZ + 1.9), V(P.x + P.canopyW / 2 + 2.5, 0.25, P.z + 3), V(P.x + P.canopyW / 2 + 2.5, 0.9, P.z + 3)] });
    anchors.posto_pv = V(P.x - 2, 7.2, P.z); anchors.posto_recarga = V(P.x + P.canopyW / 2 + 2.5, 2.4, P.z); anchors.posto_inversor = V(P.x + 8.5, 2.3, P.storeZ + 1.5);
  }

  // ───────────────────────── LINHA RURAL (subestação → avenida → campo) ─────────────────────────
  const ruralPts = ruralLineXs().map((x) => V(x, k.terrainHeight(x, ROAD.poleZ), ROAD.poleZ));
  // Reuse the city's actual solar charging station beside the highway after the barn.
  const roadsideX=-1110,roadsideZ=22;
  const originalStation=zoneRoots.posto;
  if(originalStation){
    const station=originalStation.clone(true);station.name='recarga_rodoviaria';
    const offset=V(roadsideX-POSTO.x,0,roadsideZ-POSTO.z);
    station.position.add(offset);root.add(station);
    for(const c of conductors.filter(c=>c.id==='dc_posto'||c.id==='ac_inv_posto'))conductors.push({...c,id:c.id+'_br',pts:c.pts.map(p=>p.clone().add(offset))});
    const feed=[V(roadsideX,10.45,ROAD.poleZ),V(roadsideX,6.2,roadsideZ),V(roadsideX+8,1.4,roadsideZ-18)];
    conductors.push({id:'ac_recarga_br',kind:'ac',steps:['consumo'],pts:feed});
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(feed),wireMat));
  }
  const ruralCenter = overhead(ruralPts, 10.45, 1.2, k.poleGeo, k.poleMat, [-1.1, 0, 1.1], true);
  // sentido da injeção diurna: do campo para a subestação (invertido à noite pelo fluxo)
  conductors.push({ id: 'ac_rural', kind: 'ac', steps: ['consumo'], pts: [...ruralCenter].reverse().concat([V(SUBSTATION.x - 2, 8.6, SUBSTATION.z - SUBSTATION.d / 2 + 1.5), V(SUBSTATION.x - 5, 3.5, SUBSTATION.z - 2)]) });

  // ───────────────────────── CAMPO: lavouras ─────────────────────────
  { const crop = (c1: string, c2: string, rows: number, rot = 0) => canvasTex(512, 512, (c) => { c.fillStyle = c1; c.fillRect(0, 0, 512, 512); c.fillStyle = c2; for (let i = 0; i < rows; i++) c.fillRect(0, (i * 512) / rows, 512, 512 / rows / 2.4); void rot; }, true);
    const field = (r: Rect, tex: THREE.CanvasTexture, rep: [number, number], rotY = 0) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(...rep); const m = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0).rotateX(-Math.PI / 2), std({ map: t, roughness: 1 })); if (rotY) m.geometry.rotateY(rotY); m.position.set((r.x0 + r.x1) / 2, 0.05, (r.z0 + r.z1) / 2); root.add(shadow(m, false, true)); };
    const soy = crop('#6f8a3f', '#4d6a2c', 64), cane = crop('#55703a', '#3d5629', 90), soil = crop('#8d7556', '#6e5a40', 70), corn = crop('#9a9a55', '#7a7d42', 60);
    field({ x0: AGRO.x0, x1: PLANT.x0 - 8, z0: AGRO.z0, z1: -20 }, cane, [1, 3]);
    field({ x0: PLANT.x1 + 10, x1: AGRO.x1, z0: AGRO.z0, z1: -20 }, soy, [2, 3]);
    field({ x0: AGRO.x0, x1: PADDOCK.x0 - 70, z0: 62, z1: AGRO.z1 }, corn, [2, 3]);
    field({ x0: PADDOCK.x1 + 14, x1: AGRO.x1, z0: 62, z1: AGRO.z1 }, soil, [2, 2]);
    field({ x0: PADDOCK.x0 - 4, x1: PADDOCK.x1 + 4, z0: PADDOCK.z1 + 8, z1: AGRO.z1 }, soy, [2, 1]);
  }

  // ───────────────────────── USINA EM SOLO (mesas fixas voltadas ao norte) ─────────────────────────
  { const P = PLANT; const g = new THREE.Group(); g.name = 'ground_plant'; root.add(g); zoneRoots.usina = g;
    const tilt = (P.tiltDeg * Math.PI) / 180; const gap = 1.6; const tables: Array<[number, number]> = [];
    const serviceZ = -125;
    for (let z = P.z0 + 3; z < P.z1 - 2; z += P.rowPitch) { if (Math.abs(z - serviceZ) < 5) continue; for (let x = P.x0 + P.tableLen / 2 + 2; x <= P.x1 - P.tableLen / 2; x += P.tableLen + gap) tables.push([x, z]); }
    const tableGeo = pvBox(P.tableLen, 0.05, P.tableDepth, 24, 2);
    const tm = pvMat(); tm.map = modMap.clone(); tm.map.needsUpdate = true;
    const tIm = new THREE.InstancedMesh(tableGeo, tm, tables.length);
    const yMid = 0.8 + Math.sin(tilt) * P.tableDepth / 2;
    tables.forEach(([x, z], i) => { m4.compose(p3.set(x, yMid, z), q.setFromEuler(e.set(-tilt, 0, 0)), s3.set(1, 1, 1)); tIm.setMatrixAt(i, m4); });
    tIm.name = 'plant_tables'; g.add(shadow(tIm)); part('usina_mesas', tIm);
    const posts: Array<[number, number, number]> = [];
    for (const [x, z] of tables) for (let dx = -P.tableLen / 2 + 1.5; dx <= P.tableLen / 2 - 1.4; dx += 6.2) { posts.push([x + dx, z - Math.cos(tilt) * P.tableDepth * 0.32, yMid - Math.sin(tilt) * P.tableDepth * 0.32], [x + dx, z + Math.cos(tilt) * P.tableDepth * 0.32, yMid + Math.sin(tilt) * P.tableDepth * 0.32]); }
    const postIm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 1, 0.12).translate(0, 0.5, 0), steel, posts.length);
    posts.forEach(([x, z, h], i) => postIm.setMatrixAt(i, m4.makeScale(1, h, 1).setPosition(x, 0, z))); g.add(shadow(postIm));
    // vias internas de brita, eletrocentros (inversor + transformador) e cabine de conexão
    const gravel = std({ color: '#b0aa98', roughness: 1 });
    const road1 = new THREE.Mesh(new THREE.PlaneGeometry(P.x1 - P.x0, 6).rotateX(-Math.PI / 2), gravel); road1.position.set((P.x0 + P.x1) / 2, 0.06, serviceZ); g.add(shadow(road1, false, true));
    const access = new THREE.Mesh(new THREE.PlaneGeometry(6, ROAD.z0 - P.z1 + 4).rotateX(-Math.PI / 2), gravel); access.position.set(P.x1 + 6, 0.06, (P.z1 + ROAD.z0) / 2); g.add(shadow(access, false, true));
    const skidMat = hl({ color: '#e6e8e4', roughness: 0.5, metalness: 0.2 });
    const skids: THREE.Vector3[] = [V(-1030, 1.3, serviceZ + 4.6), V(-940, 1.3, serviceZ + 4.6)];
    for (const s of skids) { const box = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2.6, 2.44), skidMat); box.position.copy(s); g.add(shadow(box)); part('usina_skid', box);
      const tr = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 1.8), hl({ color: '#8f9893', roughness: 0.6 })); tr.position.set(s.x + 4.6, 1.0, s.z); g.add(shadow(tr)); part('usina_skid', tr); }
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 3.4), hl({ color: '#d8d4c9', roughness: 0.85 })); cabin.position.set(P.x1 + 6, 1.5, P.z1 + 14); g.add(shadow(cabin)); part('usina_conexao', cabin);
    // armazenamento em baterias (BESS) junto à cabine de conexão: carrega de dia, devolve quando a geração cai
    const bess = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2.6, 2.44), hl({ color: '#f1f2ef', roughness: 0.45, metalness: 0.2 })); bess.position.set(P.x1 + 16, 1.3, P.z1 + 14); g.add(shadow(bess)); part('usina_bateria', bess);
    for (const dz of [-1.23, 1.23]) { const vent = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.04), std({ color: '#5b6264', roughness: 0.6 })); vent.position.set(P.x1 + 16, 2.0, P.z1 + 14 + dz); g.add(vent); }
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 1.0), std({ color: '#c3c7c5', roughness: 0.5 })); hvac.position.set(P.x1 + 14, 2.85, P.z1 + 14); g.add(shadow(hvac));
    conductors.push({ id: 'ac_bess', kind: 'ac', steps: ['consumo'], pts: [V(P.x1 + 8.5, 0.6, P.z1 + 14), V(P.x1 + 10, 0.2, P.z1 + 14), V(P.x1 + 12.95, 0.2, P.z1 + 14), V(P.x1 + 12.95, 1.0, P.z1 + 14)] });
    anchors.usina_bateria = V(P.x1 + 16, 3.4, P.z1 + 14);
    // cerca perimetral (mourões + tela translúcida)
    const per: Array<[number, number, number, number]> = [[P.x0 - 3, P.z0 - 3, P.x1 + 3, P.z0 - 3], [P.x1 + 3, P.z0 - 3, P.x1 + 3, P.z1 + 3], [P.x1 + 3, P.z1 + 3, P.x0 - 3, P.z1 + 3], [P.x0 - 3, P.z1 + 3, P.x0 - 3, P.z0 - 3]];
    const fpost: Array<[number, number]> = []; const mesh: THREE.BufferGeometry[] = [];
    for (const [ax, az, bx, bz] of per) { const L = Math.hypot(bx - ax, bz - az); for (let t = 0; t <= L; t += 4) fpost.push([ax + ((bx - ax) * t) / L, az + ((bz - az) * t) / L]); mesh.push(new THREE.PlaneGeometry(L, 2).rotateY(-Math.atan2(bz - az, bx - ax)).translate((ax + bx) / 2, 1, (az + bz) / 2)); }
    const fp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5).translate(0, 1.1, 0), darkSteel, fpost.length); fpost.forEach(([x, z], i) => fp.setMatrixAt(i, m4.makeTranslation(x, 0, z))); g.add(fp);
    g.add(new THREE.Mesh(mergeGeometries(mesh)!, new THREE.MeshStandardMaterial({ color: '#8e9696', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })));
    // condutores: strings CC ao longo de fileiras → eletrocentros; CA eletrocentro → cabine → poste da linha rural
    const rowZs = [...new Set(tables.map((t) => t[1]))].sort((a, b) => a - b);
    const lowEdge = (z: number) => z - Math.cos(tilt) * P.tableDepth / 2 - 0.06;
    let n = 0;
    for (const s of skids) for (const zr of [rowZs.find((z) => z > serviceZ)!, rowZs.filter((z) => z < serviceZ).at(-1)!]) {
      const zEdge = lowEdge(zr); const yE = 0.78;
      conductors.push({ id: `dc_plant_${n++}`, kind: 'dc', steps: ['cc'], pts: [V(s.x - 36, yE, zEdge), V(s.x - 2, yE, zEdge), V(s.x - 2, 0.3, zEdge), V(s.x - 2, 0.3, s.z + (zr > serviceZ ? 1.3 : -1.3)), V(s.x - 2, 1.0, s.z + (zr > serviceZ ? 1.25 : -1.25))] });
    }
    const pole = ruralPts.reduce((b, p) => (Math.abs(p.x - (P.x1 + 6)) < Math.abs(b.x - (P.x1 + 6)) ? p : b), ruralPts[0]);
    const riser = [V(P.x1 + 6, 3.1, P.z1 + 14), V(P.x1 + 6, 3.1, ROAD.poleZ - 6), V(pole.x, pole.y + 10.45, pole.z)];
    { const lg = new THREE.BufferGeometry().setFromPoints([riser[0], riser[1], riser[1], riser[2]]); root.add(new THREE.LineSegments(lg, wireMat)); }
    conductors.push({ id: 'ac_inv_plant', kind: 'ac', steps: ['inversor'], pts: [V(skids[0].x + 5.8, 1.0, serviceZ + 4.6), V(skids[0].x + 5.8, 0.2, serviceZ + 7), V(skids[1].x + 5.8, 0.2, serviceZ + 7), V(P.x1 + 6, 0.2, serviceZ + 7), V(P.x1 + 6, 0.2, P.z1 + 12.2), V(P.x1 + 6, 1.4, P.z1 + 12.2), ...riser.slice(0)] });
    anchors.usina_mesas = V(-990, 3, -160); anchors.usina_skid = V(skids[1].x, 3.4, skids[1].z); anchors.usina_conexao = V(P.x1 + 6, 3.6, P.z1 + 14); anchors.usina_rede = V(pole.x, pole.y + 11, pole.z);
  }

  // ───────────────────────── CURRAL SOLAR (cobertura do curral com FV na água norte) ─────────────────────────
  { const B = BARN; const g = new THREE.Group(); g.name = 'solar_barn'; root.add(g); zoneRoots.curral = g;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(B.len + 2, 0.18, B.w + 2), concreteMat); floor.position.set(B.x, 0.09, B.z); g.add(shadow(floor, false, true));
    const colGeo = new THREE.BoxGeometry(0.22, 1, 0.22).translate(0, 0.5, 0); const colsList: Array<[number, number, number]> = [];
    for (let x = B.x - B.len / 2; x <= B.x + B.len / 2 + 0.01; x += 6) { colsList.push([x, B.z - B.w / 2, B.eave], [x, B.z + B.w / 2, B.eave], [x, B.z, B.ridge]); }
    const ci = new THREE.InstancedMesh(colGeo, steel, colsList.length); colsList.forEach(([x, z, h], i) => ci.setMatrixAt(i, m4.makeScale(1, h, 1).setPosition(x, 0, z))); g.add(shadow(ci));
    const rise = B.ridge - B.eave, run = B.w / 2 + 0.8, sl = Math.hypot(rise, run), ang = Math.atan2(rise, run);
    const roofTex = T.roofTexture(); roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping; roofTex.repeat.set(B.len / 4, 2);
    const south = new THREE.Mesh(new THREE.BoxGeometry(B.len + 1.6, 0.1, sl), std({ map: roofTex, color: '#d9dcdc', metalness: 0.6, roughness: 0.4 }));
    south.position.set(B.x, (B.eave + B.ridge) / 2 - 0.05, B.z + run / 2); south.rotation.x = ang; g.add(shadow(south));
    const northDeck = new THREE.Mesh(new THREE.BoxGeometry(B.len + 1.6, 0.1, sl), std({ color: '#c7cbcb', metalness: 0.6, roughness: 0.4 }));
    northDeck.position.set(B.x, (B.eave + B.ridge) / 2 - 0.05, B.z - run / 2); northDeck.rotation.x = -ang; g.add(shadow(northDeck));
    const pv = new THREE.Mesh(pvBox(B.len - 1.2, 0.05, sl - 1.0, Math.round((B.len - 1.2) / 1.134), 4), pvMat());
    pv.position.set(B.x, (B.eave + B.ridge) / 2 + 0.06, B.z - run / 2); pv.rotation.x = -ang; g.add(shadow(pv)); part('curral_pv', pv);
    // cocho coberto (lado sul), bebedouros, ventiladores (cargas), quadro + inversor na cabeceira leste
    const bunk = new THREE.Mesh(new THREE.BoxGeometry(B.len - 4, 0.7, 1.0), concreteMat); bunk.position.set(B.x, 0.45, B.z + B.w / 2 - 1.2); g.add(shadow(bunk)); part('curral_trato', bunk);
    const feed = new THREE.Mesh(new THREE.BoxGeometry(B.len - 4.4, 0.08, 0.7), std({ color: '#c9b277', roughness: 1 })); feed.position.set(B.x, 0.82, B.z + B.w / 2 - 1.2); g.add(feed);
    const waterM = std({ color: '#5f8aa0', roughness: 0.15, metalness: 0.1 });
    for (const dx of [-18, 18]) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.7, 20), hl({ color: '#aeb4b4', roughness: 0.5 })); tr.position.set(B.x + dx, 0.45, B.z - 3); g.add(shadow(tr)); part('curral_agua', tr); const w = new THREE.Mesh(new THREE.CircleGeometry(1.25, 20).rotateX(-Math.PI / 2), waterM); w.position.set(B.x + dx, 0.79, B.z - 3); g.add(w); }
    const fanM = hl({ color: '#9aa1a2', roughness: 0.45, metalness: 0.6 });
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 16).rotateZ(Math.PI / 2), fanM); f.position.set(B.x - B.len / 2 + 6 + i * 9.6, B.eave - 1.0, B.z - B.w / 2 + 2); f.rotation.y = 0.3; g.add(shadow(f)); part('curral_ventilacao', f); const blades=new THREE.Group();blades.name='working_fan_blades';blades.position.x=.15;blades.rotation.z=Math.PI/2;for(let j=0;j<3;j++){const blade=new THREE.Mesh(new THREE.BoxGeometry(.14,.035,.43),std({color:'#252e35',metalness:.4,roughness:.5}));const a=j*Math.PI*2/3;blade.position.set(Math.sin(a)*.23,0,Math.cos(a)*.23);blade.rotation.y=a;blades.add(blade);}f.add(blades); }
    const inv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.75, 0.6), hl({ color: '#e1e4e1', roughness: 0.4 })); inv.position.set(B.x + B.len / 2 + 0.25, 1.7, B.z - 2); g.add(shadow(inv)); part('curral_inversor', inv);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 0.8), hl({ color: '#cdd1cd', roughness: 0.5 })); board.position.set(B.x + B.len / 2 + 0.25, 1.4, B.z + 1); g.add(shadow(board)); part('curral_inversor', board);
    // cerca do piquete (mourões de madeira + 3 réguas)
    const woodM = std({ color: '#7a6248', roughness: 1 }); const fp: Array<[number, number]> = []; const rails: THREE.BufferGeometry[] = [];
    const P2 = PADDOCK; const edges: Array<[number, number, number, number]> = [[P2.x0, P2.z0, P2.x1, P2.z0], [P2.x1, P2.z0, P2.x1, P2.z1], [P2.x1, P2.z1, P2.x0, P2.z1], [P2.x0, P2.z1, P2.x0, P2.z0]];
    for (const [ax, az, bx, bz] of edges) { const L = Math.hypot(bx - ax, bz - az); for (let t = 0; t <= L; t += 2.8) fp.push([ax + ((bx - ax) * t) / L, az + ((bz - az) * t) / L]);
      for (const y of [0.55, 0.95, 1.35]) rails.push(new THREE.BoxGeometry(L, 0.09, 0.05).rotateY(-Math.atan2(bz - az, bx - ax)).translate((ax + bx) / 2, y, (az + bz) / 2)); }
    const fpi = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 6).translate(0, 0.8, 0), woodM, fp.length); fp.forEach(([x, z], i) => fpi.setMatrixAt(i, m4.makeTranslation(x, 0, z))); g.add(shadow(fpi));
    g.add(shadow(new THREE.Mesh(mergeGeometries(rails)!, woodM)));
    const dirt = new THREE.Mesh(new THREE.PlaneGeometry(P2.x1 - P2.x0, P2.z1 - P2.z0).rotateX(-Math.PI / 2), std({ color: '#8d9163', roughness: 1 })); dirt.position.set((P2.x0 + P2.x1) / 2, 0.055, (P2.z0 + P2.z1) / 2); g.add(shadow(dirt, false, true));
    // gado (zebuíno, porte real ~2,2 m) — maioria sob a sombra da cobertura
    const cow = (() => {
      const body = new THREE.CapsuleGeometry(0.42, 1.25, 4, 10).rotateZ(Math.PI / 2).translate(0, 1.05, 0);
      const hump = new THREE.SphereGeometry(0.26, 10, 8).scale(1, 0.8, 0.9).translate(0.55, 1.42, 0);
      const neck = new THREE.CylinderGeometry(0.2, 0.26, 0.5, 8).rotateZ(-0.9).translate(0.95, 1.2, 0);
      const head = new THREE.BoxGeometry(0.46, 0.3, 0.26).translate(1.25, 1.12, 0);
      const ears = new THREE.BoxGeometry(0.06, 0.08, 0.5).translate(1.1, 1.25, 0);
      const legs: THREE.BufferGeometry[] = []; for (const lx of [-0.62, 0.55]) for (const lz of [-0.2, 0.2]) legs.push(new THREE.CylinderGeometry(0.07, 0.06, 0.78, 6).translate(lx, 0.39, lz));
      const tail = new THREE.CylinderGeometry(0.025, 0.02, 0.7, 4).rotateZ(0.25).translate(-1.05, 0.85, 0);
      const parts2 = [body, hump, neck, head, ears, ...legs, tail].map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; });
      const m = mergeGeometries(parts2)!; m.computeVertexNormals(); return m;
    })();
    const herd: Array<[number, number, number]> = [];
    for (let i = 0; i < (hi ? 40 : 26); i++) { const under = i < (hi ? 26 : 18);
      const x = under ? B.x - B.len / 2 + 3 + rand() * (B.len - 6) : P2.x0 + 6 + rand() * (P2.x1 - P2.x0 - 12);
      const z = under ? B.z - B.w / 2 + 3 + rand() * (B.w - 7) : (rand() < 0.5 ? P2.z0 + 4 + rand() * 20 : P2.z1 - 4 - rand() * 18);
      if (herd.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 6)) continue; herd.push([x, z, rand() * Math.PI * 2]); }
    const cattle = new THREE.InstancedMesh(cow, std({ color: '#ffffff', roughness: 0.85 }), herd.length);
    const coat = ['#e8e4dc', '#dedad1', '#f0ede6', '#cfc8bb', '#9a8f80', '#e4dfd5', '#5b4b3e'];
    herd.forEach(([x, z, r], i) => { m4.compose(p3.set(x, 0.1, z), q.setFromEuler(e.set(0, r, 0)), s3.setScalar(0.95 + rand() * 0.12)); cattle.setMatrixAt(i, m4); cattle.setColorAt(i, new THREE.Color(coat[i % coat.length])); });
    cattle.name = 'cattle'; g.add(shadow(cattle)); part('curral_gado', cattle);
    // sede, silo e fardos
    const fh = new THREE.Group(); fh.position.set(FARMHOUSE.x, 0, FARMHOUSE.z); g.add(fh);
    const fb = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 9).translate(0, 1.6, 0), std({ color: '#efe7d8', roughness: 0.9 })); fh.add(shadow(fb));
    const fr = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.78).translate(0, 4.5, 0), std({ color: '#9a4f37', roughness: 0.8 })); fh.add(shadow(fr));
    const silo = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(3, 3, 12, 20).translate(0, 6, 0), new THREE.ConeGeometry(3.2, 2, 20).translate(0, 13, 0)])!, std({ color: '#c9cdcd', metalness: 0.6, roughness: 0.4 }));
    silo.position.set(FARMHOUSE.x + 20, 0, FARMHOUSE.z + 40); g.add(shadow(silo));
    const bale = new THREE.CylinderGeometry(0.75, 0.75, 1.2, 14).rotateZ(Math.PI / 2); const baleIm = new THREE.InstancedMesh(bale, std({ color: '#c8b06c', roughness: 1 }), 14);
    for (let i = 0; i < 14; i++) baleIm.setMatrixAt(i, m4.makeTranslation(B.x + B.len / 2 + 8 + (i % 7) * 1.4, 0.75 + Math.floor(i / 7) * 1.4, B.z + 18));
    g.add(shadow(baleIm));
    // CC: cobertura → descida no pilar da cabeceira → inversor; CA: inversor → quadro → cargas (ventiladores) e ramal à linha rural
    const ex = B.x + B.len / 2;
    conductors.push({ id: 'dc_barn', kind: 'dc', steps: ['cc'], pts: [V(ex - 8, B.eave + 0.8, B.z - 3.5), V(ex + 0.1, B.eave + 0.6, B.z - 3.5), V(ex + 0.1, 2.1, B.z - 3.5), V(ex + 0.1, 2.1, B.z - 2), V(ex + 0.1, 2.08, B.z - 2)] });
    conductors.push({ id: 'ac_inv_barn', kind: 'ac', steps: ['inversor'], pts: [V(ex + 0.1, 1.3, B.z - 2), V(ex + 0.1, 0.9, B.z - 2), V(ex + 0.1, 0.9, B.z + 1), V(ex + 0.1, 1.95, B.z + 1)] });
    conductors.push({ id: 'ac_barn_load', kind: 'ac', steps: ['consumo'], pts: [V(ex + 0.1, 1.95, B.z + 1), V(ex + 0.1, B.eave - 0.4, B.z + 1), V(ex - 2, B.eave - 0.4, B.z - B.w / 2 + 2), V(B.x - B.len / 2 + 6, B.eave - 0.4, B.z - B.w / 2 + 2)] });
    const pole = ruralPts.reduce((b, p) => (Math.abs(p.x - ex) < Math.abs(b.x - ex) ? p : b), ruralPts[0]);
    const drop = [V(ex + 0.1, B.eave - 0.4, B.z + 1), V(ex + 1.5, 7.5, B.z - B.w / 2 - 6), V(pole.x, pole.y + 10.45, pole.z)];
    { const lg = new THREE.BufferGeometry().setFromPoints([drop[0], drop[1], drop[1], drop[2]]); root.add(new THREE.LineSegments(lg, wireMat)); }
    conductors.push({ id: 'ac_barn_drop', kind: 'ac', steps: ['consumo'], pts: drop });
    anchors.curral_pv = V(B.x - 8, B.ridge + 0.8, B.z - 4.5); anchors.curral_gado = V(B.x - 12, 2.2, B.z + 2); anchors.curral_agua = V(B.x + 18, 1.4, B.z - 3);
    anchors.curral_ventilacao = V(B.x - 5, B.eave - 1, B.z - B.w / 2 + 2); anchors.curral_inversor = V(ex + 0.6, 2.4, B.z - 0.5);
  }
  // Full-size independent world assets, not enlarged miniatures.
  const coastal=new THREE.Group();coastal.name='coastal_solar_territory';root.add(coastal);
  const facilities=buildCoastalWorld(k.quality),ocean=createOpenOcean();
  facilities.airport.position.set(AIRPORT.x,0,AIRPORT.z);facilities.port.position.set(PORT.x,0,PORT.z);
  coastal.add(facilities.airport,facilities.port,ocean.sea);zoneRoots.aeroporto=facilities.airport;zoneRoots.porto=facilities.port;
  const coastalAnchor=(key:string,site:{x:number;z:number},x:number,y:number,z:number,obj:THREE.Object3D)=>{anchors[key]=V(site.x+x,y,site.z+z);part(key,obj);};
  coastalAnchor('aeroporto_pv',AIRPORT,53,13,-123,facilities.airportParts[1]);
  coastalAnchor('aeroporto_operacao',AIRPORT,84,4,-37,facilities.airportParts[3]);
  coastalAnchor('aeroporto_bess',AIRPORT,172,4,103,facilities.airportParts[4]);
  coastalAnchor('porto_pv',PORT,-175,16,-112,facilities.portParts[1]);
  coastalAnchor('porto_logistica',PORT,-30,14,-23,facilities.portParts[2]);
  coastalAnchor('porto_navio',PORT,-112,18,182,facilities.portParts[3]);
  const roadLink=new THREE.Mesh(new THREE.BoxGeometry(15,.12,115),asphaltMat);roadLink.position.set(AIRPORT.x+90,.07,-19);coastal.add(roadLink);
  const coastPts=[ruralPts[ruralPts.length-1].clone()];for(let x=coastPts[0].x-40;x>=-3260;x-=40)coastPts.push(V(x,k.terrainHeight(x,ROAD.poleZ),ROAD.poleZ));
  const coastCenter=overhead(coastPts,10.45,1.2,k.poleGeo,k.poleMat,[-1.1,0,1.1],true);
  conductors.push({id:'ac_coastal',kind:'ac',steps:['consumo'],pts:coastCenter});
  for(const site of [AIRPORT,PORT]){
    const pole=coastPts.reduce((a,b)=>Math.abs(b.x-site.x)<Math.abs(a.x-site.x)?b:a,coastPts[0]);
    const pts=[V(pole.x,pole.y+10.45,pole.z),V(site.x,8,site.z),V(site.x,1.2,site.z)];
    conductors.push({id:site===AIRPORT?'ac_airport_drop':'ac_port_drop',kind:'ac',steps:['consumo'],pts});
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wireMat));
  }
  return { conductors, anchors, parts, life, zoneRoots, coastalLight:ocean.light, coastalTick(t:number,visible:boolean,oceanVisible:boolean){coastal.visible=visible;ocean.sea.visible=oceanVisible;if(visible){facilities.tick(t);if(oceanVisible)ocean.tick(t);}} };
}
