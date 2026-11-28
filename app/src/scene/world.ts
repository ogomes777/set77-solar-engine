/**
 * Construção procedural da cena industrial_rooftop_v01 (ver docs/scenes/INDUSTRIAL_ROOFTOP_V01.md).
 * Unidades: metros. Y para cima. −Z = norte. Galpão deslocado em BZ no eixo Z.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { computeRooftopLayout, type RooftopLayout } from '../core/industrial-layout.ts';
import { MODULE_GEOMETRY } from '../core/solar-engine.ts';
import * as T from './textures.ts';

export const SITE = { w: 150, d: 110, depth: 7 } as const;
export const BZ = -8; // deslocamento do galpão (centro da cumeeira) em Z

export interface World {
  root: THREE.Group;
  layout: RooftopLayout;
  modules: THREE.InstancedMesh;
  rails: THREE.InstancedMesh;
  parts: Record<'modules' | 'rails' | 'tray' | 'stringbox' | 'inverter' | 'qgbt' | 'cabin', THREE.Mesh[]>;
  nightMaterials: Array<{ mat: THREE.MeshStandardMaterial; max: number }>;
  nightGlows: Array<{ mat: THREE.MeshBasicMaterial; max: number }>;
  anchors: Record<string, THREE.Vector3>;
  bounds: THREE.Box3;
  setModulesShown(n: number): void;
}

/** PRNG determinístico (mulberry32) para a cena ser idêntica a cada carga. */
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

export function buildWorld(quality: 'high' | 'low'): World {
  const root = new THREE.Group();
  root.name = 'industrial_rooftop_v01';
  const layout = computeRooftopLayout();
  const { lengthM: L, widthM: W, eaveHeightM: H } = layout.spec;
  const ridge = layout.ridgeHeightM;
  const rand = rng(77);
  const nightMaterials: World['nightMaterials'] = [];
  const nightGlows: World['nightGlows'] = [];
  const parts: World['parts'] = { modules: [], rails: [], tray: [], stringbox: [], inverter: [], qgbt: [], cabin: [] };
  const glowTex = T.glowTexture();

  const shadow = (m: THREE.Object3D, cast = true, receive = true) => { m.castShadow = cast; m.receiveShadow = receive; return m; };

  // ───────────────────────── TERRENO / DIORAMA ─────────────────────────
  const toPx = (x: number, z: number, Wp: number, Hp: number): [number, number] => [((x + SITE.w / 2) / SITE.w) * Wp, ((z + SITE.d / 2) / SITE.d) * Hp];
  const siteMap = T.siteTexture((g, Wp, Hp) => {
    const P = (x: number, z: number) => toPx(x, z, Wp, Hp);
    const rect = (x0: number, z0: number, x1: number, z1: number, fill: string) => { const [a, b] = P(x0, z0); const [c, d] = P(x1, z1); g.fillStyle = fill; g.fillRect(a, b, c - a, d - b); };
    // grama com manchas
    g.fillStyle = '#6f8752'; g.fillRect(0, 0, Wp, Hp);
    const r2 = rng(5);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${70 + r2() * 40},${92 + r2() * 40},${50 + r2() * 25},${0.10 + r2() * 0.18})`; const s = 8 + r2() * 46; g.beginPath(); g.arc(r2() * Wp, r2() * Hp, s, 0, Math.PI * 2); g.fill(); }
    // via de acesso (leste → pátio) e pátio asfaltado
    rect(-44, BZ + 13 + 1.5, 75, BZ + 13 + 26, '#575d5f');
    rect(30, BZ - 26, 66, BZ + 13 + 2, '#5a6063'); // estacionamento
    rect(-27 - 9, BZ - 13 - 1.5, -27, BZ + 13 + 1.5, '#8e928c'); // pátio técnico oeste (brita/concreto)
    rect(-27 - 1.5, BZ - 13 - 1.5, 27 + 1.5, BZ + 13 + 1.5, '#b9bbb4'); // calçada perimetral
    rect(27, BZ - 10, 39, BZ + 8, '#b9bbb4');
    // faixas e vagas
    g.strokeStyle = 'rgba(240,240,230,.75)'; g.lineWidth = 2.4;
    for (let x = 32; x < 64; x += 2.6) { for (const z0 of [BZ - 24, BZ - 6]) { const [a, b] = P(x, z0); const [, d] = P(x, z0 + 5); g.beginPath(); g.moveTo(a, b); g.lineTo(a, d); g.stroke(); } }
    g.setLineDash([22, 18]); g.strokeStyle = 'rgba(240,230,170,.7)';
    { const [a, b] = P(-40, BZ + 13 + 20); const [c] = P(75, 0); g.beginPath(); g.moveTo(a, b); g.lineTo(c, b); g.stroke(); }
    g.setLineDash([]);
    // demarcação das docas
    g.strokeStyle = 'rgba(245,215,90,.8)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) { const x = -18 + i * 9; const [a, b] = P(x - 2.2, BZ + 14); const [c, d] = P(x + 2.2, BZ + 30); g.strokeRect(a, b, c - a, d - b); }
    // canaleta subterrânea CA (indicação discreta em planta)
    g.setLineDash([8, 10]); g.strokeStyle = 'rgba(30,40,40,.45)'; g.lineWidth = 3;
    { const pts = [P(-28.5, BZ + 11.5), P(-36, BZ + 26), P(-48, BZ + 30)]; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.stroke(); }
    g.setLineDash([]);
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SITE.w, SITE.d), std({ map: siteMap, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.name = 'ground';
  root.add(shadow(ground, false, true));
  // laterais do diorama
  const soil = T.soilTexture();
  const sideMat = std({ map: soil, roughness: 1 });
  const sides = new THREE.Mesh(new THREE.BoxGeometry(SITE.w, SITE.depth, SITE.d), [sideMat, sideMat, std({ color: '#000' }), std({ color: '#1d1813' }), sideMat, sideMat]);
  (soil as THREE.Texture).repeat.set(6, 1);
  sides.position.y = -SITE.depth / 2 - 0.02; sides.name = 'diorama_base';
  root.add(sides);

  // ───────────────────────── GALPÃO ─────────────────────────
  const bldg = new THREE.Group(); bldg.name = 'warehouse'; bldg.position.z = BZ; root.add(bldg);
  const clad = T.claddingTexture();
  const wallMat = (repeatX: number) => { const t = clad.clone(); t.needsUpdate = true; t.repeat.set(repeatX, 1); return std({ map: t, roughness: 0.75, metalness: 0.15 }); };
  const wallLong = new THREE.PlaneGeometry(L, H);
  const north = new THREE.Mesh(wallLong, wallMat(L / 16)); north.position.set(0, H / 2, -W / 2); north.rotation.y = Math.PI;
  const south = new THREE.Mesh(wallLong, wallMat(L / 16)); south.position.set(0, H / 2, W / 2);
  const gableShape = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(W / 2, H), new THREE.Vector2(0, H + ridge), new THREE.Vector2(-W / 2, H)]);
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  { // UV do oitão proporcional ao mesmo tamanho de chapa
    const uv = gableGeo.attributes.uv as THREE.BufferAttribute; const pos = gableGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / 16, pos.getY(i) / H);
  }
  const east = new THREE.Mesh(gableGeo, wallMat(1)); east.position.set(L / 2, 0, 0); east.rotation.y = Math.PI / 2;
  const west = new THREE.Mesh(gableGeo, wallMat(1)); west.position.set(-L / 2, 0, 0); west.rotation.y = -Math.PI / 2;
  [north, south, east, west].forEach((m) => { m.name = 'walls'; bldg.add(shadow(m)); });
  // faixa de janelas (clerestório) — acende à noite
  const wb = T.windowBandTextures();
  const bandMat = std({ map: wb.map, emissiveMap: wb.emissive, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: 0.3, metalness: 0.4 });
  wb.map.repeat.set(L / 16, 1); wb.emissive.repeat.set(L / 16, 1);
  nightMaterials.push({ mat: bandMat, max: 1.5 });
  for (const s of [-1, 1]) { const band = new THREE.Mesh(new THREE.PlaneGeometry(L - 2, 1.1), bandMat); band.position.set(0, H - 1.7, s * (W / 2 + 0.03)); if (s < 0) band.rotation.y = Math.PI; bldg.add(band); }
  // telhado: duas águas, beiral de 0,4 m
  const roofTex = T.roofTexture(); roofTex.repeat.set((L + 0.8) / 4, 1);
  const roofMat = std({ map: roofTex, roughness: 0.42, metalness: 0.65, color: '#f2f2ee' });
  const slopeLen = layout.slopeLengthM + 0.4;
  for (const s of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(L + 0.8, 0.12, slopeLen), roofMat);
    const mid = slopeLen / 2;
    roof.position.set(0, H + ridge - Math.sin(layout.pitchRad) * mid, s * Math.cos(layout.pitchRad) * mid);
    roof.rotation.x = s * layout.pitchRad; roof.name = 'roof';
    bldg.add(shadow(roof));
    // calha
    const gutter = new THREE.Mesh(new THREE.BoxGeometry(L + 0.8, 0.22, 0.22), std({ color: '#c9ccc8', metalness: 0.6, roughness: 0.4 }));
    gutter.position.set(0, H - 0.08, s * (W / 2 + 0.32)); bldg.add(shadow(gutter, true, false));
  }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(L + 0.8, 0.12, 0.6), std({ color: '#d7dad6', metalness: 0.6, roughness: 0.35 }));
  cap.position.set(0, H + ridge + 0.07, 0); bldg.add(shadow(cap));
  // docas na fachada sul
  const doorTex = T.dockDoorTexture();
  const doorMat = std({ map: doorTex, roughness: 0.6, metalness: 0.3 });
  const lampHeadMat = std({ color: '#2d3132', emissive: new THREE.Color('#ffe2b0'), emissiveIntensity: 0 });
  nightMaterials.push({ mat: lampHeadMat, max: 3 });
  for (let i = 0; i < 5; i++) {
    const x = -18 + i * 9;
    const door = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.4), doorMat); door.position.set(x, 2.2 + 1.1, W / 2 + 0.02); bldg.add(door);
    const leveler = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 1.2), std({ color: '#5b605f', roughness: 0.9 })); leveler.position.set(x, 0.55, W / 2 + 0.6); bldg.add(shadow(leveler));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.3), lampHeadMat); lamp.position.set(x, 6.4, W / 2 + 0.2); bldg.add(lamp);
    addPool(x, BZ + W / 2 + 3.2, 7, '#ffcf8a', 0.55);
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(46, 0.18, 3.2), std({ color: '#cfd2cd', metalness: 0.5, roughness: 0.4 }));
  canopy.position.set(0, 6.0, W / 2 + 1.6); bldg.add(shadow(canopy));

  // bloco administrativo (leste)
  const off = T.officeTextures();
  const offMat = std({ map: off.map, emissiveMap: off.emissive, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: 0.18, metalness: 0.55 });
  nightMaterials.push({ mat: offMat, max: 1.35 });
  const office = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 14), [offMat, offMat, std({ color: '#d4d6d1', roughness: 0.8 }), offMat, offMat, offMat]);
  office.position.set(L / 2 + 5, 4, 0); office.name = 'office'; bldg.add(shadow(office));
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.6, 14.4), std({ color: '#e7e8e3', roughness: 0.7 }));
  parapet.position.set(L / 2 + 5, 8.3, 0); bldg.add(shadow(parapet));

  // ───────────────────────── MÓDULOS (instanced) ─────────────────────────
  const { lengthM: mL, widthM: mW, thicknessM: mT } = MODULE_GEOMETRY;
  const frameMat = std({ color: '#b9bec2', metalness: 0.85, roughness: 0.35 });
  const modTop = new THREE.MeshPhysicalMaterial({ map: T.moduleTexture(), roughness: 0.16, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const modGeo = new THREE.BoxGeometry(mW, mT, mL);
  const modules = new THREE.InstancedMesh(modGeo, [frameMat, frameMat, modTop, frameMat, frameMat, frameMat], layout.modules.length);
  modules.name = 'modules';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  const standoff = 0.13;
  layout.modules.forEach((m, i) => {
    const s = m.slope === 'N' ? -1 : 1;
    e.set(s * layout.pitchRad, 0, 0); q.setFromEuler(e);
    v.set(m.x, m.y + standoff, m.z + BZ);
    modules.setMatrixAt(i, m4.compose(v, q, sc));
  });
  modules.instanceMatrix.needsUpdate = true;
  modules.castShadow = true; modules.receiveShadow = true;
  modules.computeBoundingSphere();
  root.add(modules); parts.modules.push(modules);

  // trilhos (2 por fileira por bloco)
  const railCount = layout.blockBounds.length * layout.spec.rowsPerSlope * 2;
  const blockSpan = layout.blockBounds[0].x1 - layout.blockBounds[0].x0;
  const railMat = std({ color: '#aab0b4', metalness: 0.9, roughness: 0.3, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(blockSpan + 0.3, 0.05, 0.05), railMat, railCount);
  rails.name = 'rails';
  let ri = 0;
  for (const bb of layout.blockBounds) {
    const s = bb.slope === 'N' ? -1 : 1;
    for (let r = 0; r < layout.spec.rowsPerSlope; r++) {
      for (const f of [0.25, 0.75]) {
        const sd = layout.spec.ridgeSetbackM + r * (mL + layout.spec.moduleGapM) + mL * f;
        const y = H + ridge - sd * Math.sin(layout.pitchRad) + 0.07;
        const z = s * sd * Math.cos(layout.pitchRad) + BZ;
        e.set(s * layout.pitchRad, 0, 0); q.setFromEuler(e);
        rails.setMatrixAt(ri++, m4.compose(v.set((bb.x0 + bb.x1) / 2, y, z), q, sc));
      }
    }
  }
  rails.instanceMatrix.needsUpdate = true; rails.castShadow = true;
  root.add(rails); parts.rails.push(rails);

  // ───────────────────────── CABEAMENTO CC / EQUIPAMENTOS ─────────────────────────
  const trayMat = std({ color: '#8f9699', metalness: 0.8, roughness: 0.35, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const addTray = (a: THREE.Vector3, b: THREE.Vector3, w = 0.3) => {
    const len = a.distanceTo(b);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, len), trayMat);
    t.position.copy(a).add(b).multiplyScalar(0.5); t.lookAt(b); t.name = 'tray_dc';
    root.add(shadow(t, true, false)); parts.tray.push(t); return t;
  };
  const ry = H + ridge + 0.32;
  const wx = -L / 2; // oitão oeste
  addTray(new THREE.Vector3(L / 2 - 1.5, ry, BZ), new THREE.Vector3(wx - 0.4, ry, BZ));
  addTray(new THREE.Vector3(wx - 0.4, ry, BZ), new THREE.Vector3(wx - 0.4, 3.3, BZ));
  addTray(new THREE.Vector3(wx - 0.4, 3.3, BZ), new THREE.Vector3(wx - 0.4, 3.3, BZ + 9.6));
  // eletrocalha transversal em cada corredor (liga fileiras à calha de cumeeira)
  for (const bb of layout.blockBounds.filter((b) => b.slope === 'N')) {
    for (const s of [-1, 1]) {
      const x = bb.x1 + layout.spec.walkwayM / 2;
      if (x > L / 2 - 1) continue;
      const far = layout.spec.ridgeSetbackM + layout.spec.rowsPerSlope * (mL + 0.02);
      addTray(new THREE.Vector3(x, ry - 0.05, BZ), new THREE.Vector3(x, H + ridge - far * Math.sin(layout.pitchRad) + 0.2, BZ + s * far * Math.cos(layout.pitchRad)), 0.2);
    }
  }
  // cobertura técnica + equipamentos na fachada oeste
  const eqCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 11), std({ color: '#d5d8d3', metalness: 0.4, roughness: 0.5 }));
  eqCanopy.position.set(wx - 0.8, 3.75, BZ + 7); root.add(shadow(eqCanopy));
  const sbMat = std({ color: '#bfc4c2', roughness: 0.5, metalness: 0.2, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const invBody = std({ color: '#eef0ec', roughness: 0.45, metalness: 0.15, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const invFace = std({ color: '#262c2e', roughness: 0.4, metalness: 0.3 });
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
    // conduítes curtos string box → inversor
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55), trayMat); cd.position.set(wx - 0.12, 2.15, z); root.add(cd);
  }
  const qMat = std({ color: '#c4c9c6', roughness: 0.5, metalness: 0.3, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const qgbt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.1, 1.6), qMat); qgbt.position.set(wx - 0.35, 1.05, BZ + 11.6); qgbt.name = 'qgbt';
  root.add(shadow(qgbt)); parts.qgbt.push(qgbt);
  // cabine de medição/transformação (conceitual) + poste
  const cabMat = std({ color: '#d9d7cf', roughness: 0.85, emissive: new THREE.Color('#d7ec96'), emissiveIntensity: 0 });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 3.2), cabMat); cabin.position.set(-49, 1.5, BZ + 31); cabin.name = 'cabin_metering';
  root.add(shadow(cabin)); parts.cabin.push(cabin);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 3.6), std({ color: '#9da29d' })); cabRoof.position.set(-49, 3.1, BZ + 31); root.add(shadow(cabRoof));
  const cabDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), std({ color: '#596366', metalness: 0.4 })); cabDoor.position.set(-48.5, 1.05, BZ + 32.62); root.add(cabDoor);
  const poleMat = std({ color: '#8d8f88', roughness: 0.8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 11, 8), poleMat); pole.position.set(-56, 5.5, BZ + 36); root.add(shadow(pole));
  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.14), poleMat); cross.position.set(-56, 10.4, BZ + 36); root.add(cross);

  // ───────────────────────── VEÍCULOS ─────────────────────────
  const carGeo = (() => {
    const body = new THREE.BoxGeometry(1.8, 0.75, 4.3); body.translate(0, 0.62, 0);
    const cab = new THREE.BoxGeometry(1.6, 0.6, 2.2); cab.translate(0, 1.28, -0.2);
    return mergeGeometries([body, cab])!;
  })();
  const carSlots: Array<[number, number]> = [];
  for (let x = 33.3; x < 63; x += 2.6) for (const z of [BZ - 21.5, BZ - 3.5]) if (rand() > 0.32) carSlots.push([x, z]);
  const cars = new THREE.InstancedMesh(carGeo, std({ roughness: 0.32, metalness: 0.55 }), carSlots.length);
  const palette = ['#e9ebe8', '#1f2326', '#8b9196', '#3b4a5a', '#c9c3b6', '#6d1f22', '#2e3f36'];
  carSlots.forEach(([x, z], i) => { cars.setMatrixAt(i, m4.makeTranslation(x, 0, z)); cars.setColorAt(i, new THREE.Color(palette[Math.floor(rand() * palette.length)])); });
  cars.name = 'vehicles'; shadow(cars); root.add(cars);
  // caminhões nas docas
  const truckMat = std({ color: '#e8e9e5', roughness: 0.6 });
  for (const x of [-9, 9]) {
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.0, 12.5), truckMat); trailer.position.set(x, 2.5, BZ + W / 2 + 7.8); root.add(shadow(trailer));
    const tcab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.6), std({ color: x < 0 ? '#2d4a3e' : '#3a3f44', roughness: 0.4, metalness: 0.4 }));
    tcab.position.set(x, 1.9, BZ + W / 2 + 15.6); root.add(shadow(tcab));
  }

  // ───────────────────────── VEGETAÇÃO ─────────────────────────
  const treeSpots: Array<[number, number, number]> = [];
  const nTrees = quality === 'high' ? 70 : 40;
  const blocked = (x: number, z: number) =>
    (x > -38 && x < 40 && z > BZ - 16 && z < BZ + 13 + 27) || (x > 28 && x < 68 && z > BZ - 28 && z < BZ + 16) ||
    (x > -60 && x < -40 && z > BZ + 24 && z < BZ + 42) || (z > BZ + 13 + 1 && z < BZ + 13 + 27);
  let guard = 0;
  while (treeSpots.length < nTrees && guard++ < 4000) {
    const edge = rand();
    let x: number, z: number;
    if (edge < 0.45) { x = -70 + rand() * 140; z = -52 + rand() * 9; } else if (edge < 0.7) { x = -72 + rand() * 12; z = -50 + rand() * 98; } else if (edge < 0.85) { x = 66 + rand() * 7; z = -50 + rand() * 98; } else { x = -70 + rand() * 140; z = 46 + rand() * 7; }
    if (blocked(x, z) || treeSpots.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 9)) continue;
    treeSpots.push([x, z, 0.75 + rand() * 0.7]);
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 2.6, 6).translate(0, 1.3, 0), std({ color: '#5a4636', roughness: 1 }), treeSpots.length);
  const crownGeo = new THREE.IcosahedronGeometry(2.3, 1); crownGeo.translate(0, 4.2, 0);
  const crown = new THREE.InstancedMesh(crownGeo, std({ roughness: 0.9, flatShading: true }), treeSpots.length);
  const greens = ['#4f6b3b', '#5b7a44', '#3f5a33', '#6a8550', '#48633a'];
  treeSpots.forEach(([x, z, s], i) => {
    m4.compose(v.set(x, 0, z), q.setFromEuler(e.set(0, rand() * 6, 0)), new THREE.Vector3(s, s * (0.9 + rand() * 0.4), s));
    trunk.setMatrixAt(i, m4); crown.setMatrixAt(i, m4); crown.setColorAt(i, new THREE.Color(greens[i % greens.length]));
  });
  trunk.name = crown.name = 'trees'; shadow(trunk); shadow(crown); root.add(trunk, crown);

  // ───────────────────────── ILUMINAÇÃO EXTERNA (noite) ─────────────────────────
  for (const [x, z] of [[-30, BZ + 36], [-6, BZ + 36], [18, BZ + 36], [42, BZ + 36], [48, BZ - 12], [62, BZ - 12], [-34, BZ - 2]] as Array<[number, number]>) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), poleMat); p.position.set(x, 4, z); root.add(shadow(p, true, false));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.35), lampHeadMat); head.position.set(x, 8, z); root.add(head);
    addPool(x, z, 11, '#ffd9a0', 0.5);
  }

  function addPool(x: number, z: number, size: number, color: string, max: number) {
    const mat = new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.05, z); pool.renderOrder = 2;
    root.add(pool); nightGlows.push({ mat, max });
  }

  // ───────────────────────── ÂNCORAS DOS HOTSPOTS ─────────────────────────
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
    root, layout, modules, rails, parts, nightMaterials, nightGlows, anchors, bounds,
    setModulesShown(n: number) { modules.count = Math.max(0, Math.min(layout.modules.length, Math.round(n))); },
  };
}
