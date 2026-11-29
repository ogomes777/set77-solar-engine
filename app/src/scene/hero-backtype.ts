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

export interface BacktypeFrame { visible: boolean; base: number; scale: number; hollow?: number }

/** Desenha o texto com métricas reais da fonte; devolve canvas justo ao texto e a razão altura/largura. */
function drawLettering(outline = false): { canvas: HTMLCanvasElement; aspect: number } {
  const px = 420; // corpo alto o bastante para ~1 texel por pixel de tela no maior enquadramento + mipmaps
  const font = `${L.fontWeight} ${px}px ${L.fontFamily}, Manrope, sans-serif`;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = font; (probe as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${L.tracking * px}px`;
  const m = probe.measureText(L.text);
  const pad = Math.round(px * (0.06 + L.stroke));
  const asc = Math.ceil(m.actualBoundingBoxAscent), desc = Math.ceil(Math.max(0, m.actualBoundingBoxDescent));
  const w = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2, h = asc + desc + pad * 2;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.font = font; (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${L.tracking * px}px`;
  g.fontKerning = 'normal'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff';
  if (outline) { g.lineJoin = 'miter'; g.lineWidth = px * L.stroke; g.strokeText(L.text, pad + m.actualBoundingBoxLeft, pad + asc); }
  else g.fillText(L.text, pad + m.actualBoundingBoxLeft, pad + asc);
  return { canvas: c, aspect: h / w };
}

export function createHeroBacktype() {
  const group = new THREE.Group();
  group.name = 'set77_solar_architectural_lettering';
  group.position.set(L.centerX, L.baseHidden, L.z); // plano XY, de frente para o sul: paralelo à fachada longa
  group.visible = false;
  // latão escovado: PBR metálico iluminado pelo mesmo sol e ambiente da cena (não é cor chapada)
  const metal = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(L.color), metalness: L.metalness, roughness: L.roughness, envMapIntensity: 2.2, emissive: new THREE.Color(L.glow), emissiveIntensity: 1, transparent: false, alphaTest: 0.5, alphaToCoverage: true, depthTest: true, depthWrite: true, side: THREE.FrontSide, fog: true });
  const mat = metal();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.name = 'solar_energy_lettering';
  // fase vazada: mesmo desenho, só o contorno (opaco, mesma oclusão real); o preenchimento se dissolve por cima
  const outMat = metal();
  const outMesh = new THREE.Mesh(mesh.geometry, outMat); outMesh.name = 'solar_energy_outline'; outMesh.visible = false;
  group.add(mesh, outMesh);
  let outTex: THREE.CanvasTexture | null = null;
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
    const o = drawLettering(true); outTex?.dispose(); outTex = new THREE.CanvasTexture(o.canvas);
    outTex.colorSpace = THREE.SRGBColorSpace; outTex.anisotropy = 8; outTex.minFilter = THREE.LinearMipmapLinearFilter;
    outMat.map = outTex; outMat.needsUpdate = true;
    // plano com a proporção exata do texto; base do plano = linha de base visual (desc. ≈ 0 em caixa-alta)
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(L.width, L.width * aspect).translate(0, (L.width * aspect) / 2, 0); outMesh.geometry = mesh.geometry;
    ready = true; apply();
  }
  // nunca desenhar com fonte de fallback: aguarda a Manrope Variable real
  const spec = `${L.fontWeight} 64px ${L.fontFamily}`;
  if (typeof document !== 'undefined' && document.fonts?.load) document.fonts.load(spec, L.text).then(build, build); else build();

  function apply() {
    group.visible = ready && mode === 'film' && last.visible;
    if (!group.visible) return;
    group.position.y = last.base;
    group.scale.set(last.scale, last.scale, 1);
    const h = Math.max(0, Math.min(1, last.hollow ?? 0));
    outMesh.visible = h > 0.001; mesh.visible = h < 0.999;
    const fade = h > 0.001; // durante a dissolução o preenchimento é translúcido por cima do contorno
    if (mat.transparent !== fade) { mat.transparent = fade; mat.depthWrite = !fade; mat.alphaToCoverage = !fade; mat.alphaTest = fade ? 0.02 : 0.5; mat.needsUpdate = true; }
    mat.opacity = 1 - h;
  }
  return {
    group,
    get ready() { return ready; },
    setFrame(f: BacktypeFrame) { last = f; apply(); },
    setMode(m: 'film' | 'inspect') { mode = m; apply(); },
    /** QA: posição e escala correntes (mundo) */
    info() { return { visible: group.visible, hollow: +(last.hollow ?? 0).toFixed(3), ready, base: +group.position.y.toFixed(3), scale: +group.scale.x.toFixed(4), z: group.position.z, width: L.width, height: ready ? +(L.width * (mesh.geometry.parameters as { height: number }).height / L.width).toFixed(3) : null }; },
    dispose() { disposed = true; mesh.geometry.dispose(); mat.dispose(); outMat.dispose(); tex?.dispose(); outTex?.dispose(); },
  };
}
