/**
 * SET77 SOLAR | LETREIRO ARQUITETÔNICO V1.4 — “SOLAR ENERGY” atrás do volume do galpão.
 *
 * Substitui a V1.3 (depthTest:false + renderOrder 1000/1001 + clip-plane y=10,75 + rotation.z −0,07 +
 * fonte 800 + gradiente creme→verde). Agora:
 * - plano vertical no mundo, paralelo ao eixo longo do galpão (sem rotação): a base herda a perspectiva da cumeeira;
 * - material OPACO (alphaTest + alphaToCoverage para borda suave) com depthTest/depthWrite normais:
 *   o galpão oculta a parte de baixo pelo depth buffer real; árvores atrás ficam atrás das letras;
 * - nasce cheio atrás do telhado, vira contorno (vazado, pedido do usuário) e se recolhe atrás do volume do galpão;
 * - fonte real (Manrope Variable 720, pedido do usuário: mais grossa/luxo) desenhada só depois de document.fonts.load; marfim único, sem gradiente.
 * Geometria e números: experience/hero-lettering-plan.ts (validado por projeção em qa/hero-geometry.ts e testes).
 */
import * as THREE from 'three';
import { LETTERING as L } from '../experience/hero-lettering-plan.ts';
import { buildOrganicLetteringTexture, createOrganicLetteringMaterial } from './hero-organic-texture.ts';
import { createLetterBurstMaterial } from './hero-letter-burst.ts';

export interface BacktypeFrame { visible: boolean; base: number; scale: number; hollow?: number; organic?: number; charge?: number; burst?: number; shock?: number }

/** Desenha as linhas (centralizadas, empilhadas) com métricas reais da fonte; canvas justo ao bloco e razão altura/largura. */
function drawLettering(outline = false): { canvas: HTMLCanvasElement; aspect: number } {
  const px = 520; // ~1 texel por pixel de tela no maior enquadramento + mipmaps
  const font = `${L.fontWeight} ${px}px ${L.fontFamily}, Manrope, sans-serif`;
  const setup = (g: CanvasRenderingContext2D) => { g.font = font; (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${L.tracking * px}px`; g.fontKerning = 'normal'; };
  const probe = document.createElement('canvas').getContext('2d')!; setup(probe);
  const ms = L.lines.map((t) => probe.measureText(t));
  const cap = Math.ceil(Math.max(...ms.map((m) => m.actualBoundingBoxAscent)));
  const lead = Math.round(cap * L.leading); // distância entre linhas de base
  const pad = Math.round(px * (0.06 + L.stroke));
  const widths = ms.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  const w = Math.ceil(Math.max(...widths)) + pad * 2, h = cap + lead * (L.lines.length - 1) + pad * 2;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; setup(g);
  g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.lineJoin = 'miter'; g.lineWidth = px * L.stroke;
  L.lines.forEach((t, i) => { const x = (w - widths[i]) / 2 + ms[i].actualBoundingBoxLeft, y = pad + cap + lead * i; if (outline) g.strokeText(t, x, y); else g.fillText(t, x, y); });
  return { canvas: c, aspect: h / w };
}

export function createHeroBacktype() {
  const group = new THREE.Group();
  group.name = 'set77_solar_architectural_lettering';
  group.position.set(L.centerX, L.baseHidden, L.z); // plano XY, de frente para o sul: paralelo à fachada longa
  group.visible = false;
  // cor luminosa limpa (sem tone mapping): verde solar, céu ou luz do sol — sem gradiente, sem metal fosco
  const metal = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(L.color), toneMapped: false, transparent: false, alphaTest: 0.5, alphaToCoverage: true, depthTest: true, depthWrite: true, side: THREE.FrontSide, fog: true });
  const mat = metal();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.name = 'solar_energy_lettering';
  // fase vazada: mesmo desenho, só o contorno (opaco, mesma oclusão real); o preenchimento se dissolve por cima
  const outMat = metal();
  const outMesh = new THREE.Mesh(mesh.geometry, outMat); outMesh.name = 'solar_energy_outline'; outMesh.visible = false;
  // A camada orgânica nasce dentro das letras, respeitando a oclusão real pelo galpão.
  const organicMat = createOrganicLetteringMaterial();
  const organicMesh = new THREE.Mesh(mesh.geometry, organicMat);
  organicMesh.name = 'solar_energy_roots_inside_letters';
  organicMesh.position.z = 0.018;
  organicMesh.visible = false;
  // Halo em torno da tipografia (não nas placas): um plano físico, atrás dos glifos.
  const burstMat = createLetterBurstMaterial();
  const burstMesh = new THREE.Mesh(mesh.geometry, burstMat);
  burstMesh.name = 'solar_energy_cinematic_letter_burst';
  burstMesh.position.z = -0.09;
  burstMesh.visible = false;
  group.add(mesh, outMesh, organicMesh, burstMesh);
  let outTex: THREE.CanvasTexture | null = null;
  let organicTex: THREE.CanvasTexture | null = null;
  let tex: THREE.CanvasTexture | null = null; let ready = false; let disposed = false;
  let last: BacktypeFrame = { visible: false, base: L.baseHidden, scale: 1 }; let mode: 'film' | 'inspect' = 'film';

  function build() {
    if (disposed) return;
    const { canvas, aspect } = drawLettering();
    tex?.dispose();
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    mat.map = tex; mat.needsUpdate = true;
    organicTex?.dispose();
    organicTex = buildOrganicLetteringTexture(canvas);
    organicMat.uniforms.uPattern.value = organicTex;
    const o = drawLettering(true); outTex?.dispose(); outTex = new THREE.CanvasTexture(o.canvas);
    outTex.colorSpace = THREE.SRGBColorSpace; outTex.anisotropy = 8; outTex.minFilter = THREE.LinearMipmapLinearFilter;
    outMat.map = outTex; outMat.needsUpdate = true;
    // plano com a proporção exata do texto; base do plano = linha de base visual (desc. ≈ 0 em caixa-alta)
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(L.width, L.width * aspect).translate(0, (L.width * aspect) / 2, 0); outMesh.geometry = mesh.geometry; organicMesh.geometry = mesh.geometry; burstMesh.geometry = mesh.geometry;
    ready = true; apply();
  }
  // nunca desenhar com fonte de fallback: aguarda a Manrope Variable real
  const spec = `${L.fontWeight} 64px ${L.fontFamily}`;
  if (typeof document !== 'undefined' && document.fonts?.load) document.fonts.load(spec, L.lines.join(' ')).then(build, build); else build();

  function apply() {
    group.visible = ready && mode === 'film' && last.visible;
    if (!group.visible) return;
    group.position.y = last.base;
    group.scale.set(last.scale, last.scale, 1);
    const h = Math.max(0, Math.min(1, last.hollow ?? 0));
    const nature = Math.max(0, Math.min(1, last.organic ?? 0));
    const charge = Math.max(0, Math.min(1, last.charge ?? 0));
    const burst = Math.max(0, Math.min(1, last.burst ?? 0));
    const shock = Math.max(0, Math.min(1, last.shock ?? 0));
    outMesh.visible = h > 0.001; mesh.visible = h < 0.999;
    organicMesh.visible = nature > 0.008 && h < .99;
    organicMat.uniforms.uReveal.value = Math.min(1.1, nature * 1.12);
    organicMat.uniforms.uStrength.value = Math.min(1, nature * (1 - h));
    organicMat.uniforms.uCharge.value = charge;
    organicMat.uniforms.uBurst.value = burst;
    burstMesh.visible = charge > .012 || burst > .012;
    burstMat.uniforms.uCharge.value = charge;
    burstMat.uniforms.uBurst.value = burst;
    burstMat.uniforms.uShock.value = shock;
    const fade = h > 0.001; // durante a dissolução o preenchimento é translúcido por cima do contorno
    if (mat.transparent !== fade) { mat.transparent = fade; mat.depthWrite = !fade; mat.alphaToCoverage = !fade; mat.alphaTest = fade ? 0.02 : 0.5; mat.needsUpdate = true; }
    mat.opacity = 1 - h;
  }
  return {
    group,
    get ready() { return ready; },
    setFrame(f: BacktypeFrame) { last = f; apply(); },
    setMode(m: 'film' | 'inspect') { mode = m; apply(); },
    /** QA/direção de arte: troca a cor sem reconstruir */
    setColor(hex: string) { mat.color.set(hex); outMat.color.set(hex); },
    /** QA: posição e escala correntes (mundo) */
    info() { return { visible: group.visible, hollow: +(last.hollow ?? 0).toFixed(3), organic: +(last.organic ?? 0).toFixed(3), charge: +(last.charge ?? 0).toFixed(3), burst: +(last.burst ?? 0).toFixed(3), shock: +(last.shock ?? 0).toFixed(3), ready, base: +group.position.y.toFixed(3), scale: +group.scale.x.toFixed(4), z: group.position.z, width: L.width, height: ready ? +(L.width * (mesh.geometry.parameters as { height: number }).height / L.width).toFixed(3) : null }; },
    dispose() { disposed = true; mesh.geometry.dispose(); mat.dispose(); outMat.dispose(); organicMat.dispose(); burstMat.dispose(); tex?.dispose(); outTex?.dispose(); organicTex?.dispose(); },
  };
}
