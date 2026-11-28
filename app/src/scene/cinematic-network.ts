/**
 * SET77 SOLAR | Rede Viva — costura luminosa ORIGINAL.
 * Referência de linguagem: percurso em primeira pessoa e onda urbana, sem reutilizar assets/código Giallo.
 * Metáfora visual didática: circuitos reais são modelados em flow.ts / territory.ts.
 *
 * Camadas:
 * 1) Passagem espectral de 190m pela linha ao lado da estrada.
 * 2) Pulsos discretos que perseguem a câmera em sentido reversível.
 * 3) Onda de luz em ruas/bairros + clímax radial sem flash de tela.
 * 4) Halo local na cidade, seguindo cursor e toque.
 */
import * as THREE from 'three';
import { CITY, CITY_STREETS_X, CITY_STREETS_Z } from '../experience/territory-plan.ts';
import { conduitEnvelope, urbanBurstEnvelope, districtActivation, clamp01 } from '../experience/network-effects.ts';

type Quality = 'high' | 'low';

export function createCinematicNetwork(quality: Quality, reducedMotion: boolean) {
  const root = new THREE.Group();
  root.name = 'cinematic_network_original_set77';
  const tunnel = new THREE.Group();
  tunnel.name = 'conduit_memory';
  root.add(tunnel);

  const ringGeo = new THREE.TorusGeometry(8.8, 0.065, 4, quality === 'high' ? 64 : 32);
  const ribs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; order: number }> = [];
  const ringCount = quality === 'high' ? 18 : 10;
  for (let i = 0; i < ringCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 4 === 0 ? '#eff8da' : '#9ac3ae',
      transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(-132 - (i / Math.max(1, ringCount - 1)) * 190, 12.6, 44);
    mesh.renderOrder = 6;
    tunnel.add(mesh);
    ribs.push({ mesh, mat, order: i / Math.max(1, ringCount - 1) });
  }

  // Três fios de luz contínuos, de leve torção, não a textura amarela de outra marca.
  const strands: THREE.MeshBasicMaterial[] = [];
  for (let s = 0; s < 3; s++) {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      points.push(new THREE.Vector3(
        -112 - u * 226,
        12.6 + Math.cos(u * 18 + s * 2.094) * (4.5 - 1.5 * u),
        44 + Math.sin(u * 18 + s * 2.094) * (4.5 - 1.5 * u),
      ));
    }
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const geometry = new THREE.TubeGeometry(curve, quality === 'high' ? 160 : 96, 0.075, 5, false);
    const mat = new THREE.MeshBasicMaterial({ color: '#c7eaa3', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const line = new THREE.Mesh(geometry, mat); line.renderOrder = 6; tunnel.add(line); strands.push(mat);
  }

  // Passagem de partículas: instancing em vez de centenas de draw calls.
  const count = quality === 'high' ? 36 : 16;
  const particleMat = new THREE.MeshBasicMaterial({ color: '#f4ffe3', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const flecks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.18, 0), particleMat, count);
  flecks.frustumCulled = false; flecks.renderOrder = 7; tunnel.add(flecks);
  const dummy = new THREE.Object3D();
  let T = 0, clock = 0, tunnelK = 0, burstK = 0;
  const rootCity = new THREE.Group(); rootCity.name = 'urban_wave'; root.add(rootCity);
  const roads: Array<{ mat: THREE.MeshBasicMaterial; order: number }> = [];
  // A onda acende a malha sem pintar tudo de uma vez.
  const roadMat = (a: THREE.Vector3, b: THREE.Vector3, order: number) => {
    const g = new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, 0.13, 4, false);
    const mat = new THREE.MeshBasicMaterial({ color: '#c7e5b4', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const obj = new THREE.Mesh(g, mat); obj.renderOrder = 5; rootCity.add(obj); roads.push({ mat, order });
  };
  CITY_STREETS_X.forEach((x, i) => roadMat(new THREE.Vector3(x, 0.35, CITY.z0), new THREE.Vector3(x, 0.35, CITY.z1), i / Math.max(1, CITY_STREETS_X.length - 1)));
  CITY_STREETS_Z.forEach((z, i) => roadMat(new THREE.Vector3(CITY.x0, 0.35, z), new THREE.Vector3(CITY.x1, 0.35, z), i / Math.max(1, CITY_STREETS_Z.length - 1)));

  // Onda radial de luz no chão: metáfora artística, não arco elétrico físico.
  const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; order: number }> = [];
  const haloGeometry = new THREE.RingGeometry(0.995, 1.005, quality === 'high' ? 96 : 48);
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: '#def8ce', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(haloGeometry, mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(-540, 0.38 + i * 0.008, 26); mesh.renderOrder = 5;
    rootCity.add(mesh); rings.push({ mesh, mat, order: i / 4 });
  }
  const ptrMat = new THREE.MeshBasicMaterial({ color: '#c8f2a8', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const ptrHalo = new THREE.Mesh(haloGeometry, ptrMat);
  ptrHalo.rotation.x = -Math.PI / 2; ptrHalo.position.y = 0.42; ptrHalo.scale.setScalar(22);
  ptrHalo.visible = false; ptrHalo.renderOrder = 6; rootCity.add(ptrHalo);

  const update = () => {
    tunnelK = reducedMotion ? 0 : conduitEnvelope(T);
    burstK = reducedMotion ? 0 : urbanBurstEnvelope(T);
    tunnel.visible = tunnelK > 0.002;
    for (const r of ribs) {
      const near = Math.sin(Math.PI * clamp01((T - 4.19) / 0.75));
      r.mat.opacity = tunnelK * (0.055 + 0.10 * near) * (r.order % 0.2 < 0.05 ? 1.4 : 1);
    }
    for (const m of strands) m.opacity = tunnelK * 0.17;
    particleMat.opacity = tunnelK * 0.76;
    // Várias frentes que crescem em sequência. Limite de brilho para evitar clip e flashes.
    roads.forEach(({mat, order}) => {
      mat.opacity = clamp01(districtActivation(T, order) * (0.10 + burstK * 0.16));
    });
    for (const r of rings) {
      const phase = clamp01((T - (5.22 + r.order * 0.18)) / 0.62);
      const radius = 12 + phase * 370;
      r.mesh.scale.setScalar(radius);
      r.mat.opacity = burstK * (1 - phase) * 0.24;
    }
    ptrMat.opacity = reducedMotion ? 0 : (T >= 4.95 && T <= 6.08 ? 0.26 : 0);
    rootCity.visible = T > 5.10 || ptrHalo.visible;
    if (tunnel.visible) tickParticles();
  };
  const tickParticles = () => {
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count + T * 0.28 + clock * 0.045) % 1;
      const phase = u * 18 + i * 2.399;
      dummy.position.set(-112 - 226 * u, 12.6 + Math.sin(phase) * 3.2, 44 + Math.cos(phase) * 3.2);
      const s = 0.5 + Math.sin(Math.PI * u) * 0.9;
      dummy.scale.setScalar(s); dummy.updateMatrix();
      flecks.setMatrixAt(i, dummy.matrix);
    }
    flecks.instanceMatrix.needsUpdate = true;
  };
  update();
  return {
    root,
    get active() { return tunnelK > 0.002 && !reducedMotion; },
    setProgress(value: number) {
      if (Math.abs(value - T) < 0.0001) return false;
      T = value; update(); return true;
    },
    setPointer(p: THREE.Vector3 | null) {
      ptrHalo.visible = !!p && T >= 4.95 && T <= 6.08 && !reducedMotion;
      if (p) ptrHalo.position.set(p.x, 0.42, p.z);
      ptrMat.opacity = ptrHalo.visible ? 0.26 : 0;
      rootCity.visible = T > 5.10 || ptrHalo.visible;
    },
    tick(dt: number) {
      if (!this.active) return;
      clock += Math.min(dt, 0.05);
      tickParticles();
    },
  };
}
