/**
 * SET77 SOLAR | LETREIRO ARQUITETÔNICO V1.4 — “SOLAR ENERGY” atrás do volume do galpão.
 *
 * Substitui a V1.3 (depthTest:false + renderOrder 1000/1001 + clip-plane y=10,75 + rotation.z −0,07 +
 * fonte 800 + gradiente creme→verde). Agora:
 * - plano vertical no mundo, paralelo ao eixo longo do galpão (sem rotação): a base herda a perspectiva da cumeeira;
 * - material OPACO (alphaTest + alphaToCoverage para borda suave) com depthTest/depthWrite normais:
 *   o galpão oculta a parte de baixo pelo depth buffer real; árvores atrás ficam atrás das letras;
 * - nasce em marfim limpo, aquece brevemente e afunda sem fase vazada atrás do galpão;
 * - Anton, display condensada de alto peso, desenhada após document.fonts.load; degradê de luz solar na textura,
 *   com cores em sRGB e oclusão arquitetônica física preservada.
 * Geometria e números: experience/hero-lettering-plan.ts (validado por projeção em qa/hero-geometry.ts e testes).
 */
import * as THREE from 'three';
import { LETTERING as L, SOLAR_LIGHT_SPECTRUM } from '../experience/hero-lettering-plan.ts';
import { createLetterBurstMaterial } from './hero-letter-burst.ts';
import { SOLAR_BURST_COLORS as SOLAR } from '../experience/solar-burst-colors.ts';

export interface BacktypeFrame { visible: boolean; base: number; scale: number; hollow?: number; organic?: number; charge?: number; burst?: number; shock?: number; gold?: number; heat?: number }

/** Desenha as linhas (centralizadas, empilhadas) com métricas reais da fonte; canvas justo ao bloco e razão altura/largura. */
function drawLettering(px: number, maxTextureSize: number): { canvas: HTMLCanvasElement; aspect: number } {
  // Resolução adaptativa: ~2x amostragem no desktop, limitada pelo hardware WebGL.
  const font = `${L.fontWeight} ${px}px ${L.fontFamily}, Manrope, sans-serif`;
  const setup = (g: CanvasRenderingContext2D) => { g.font = font; (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${L.tracking * px}px`; g.fontKerning = 'normal'; };
  const probe = document.createElement('canvas').getContext('2d')!; setup(probe);
  const ms = L.lines.map((t) => probe.measureText(t));
  const cap = Math.ceil(Math.max(...ms.map((m) => m.actualBoundingBoxAscent)));
  const lead = Math.round(cap * L.leading); // distância entre linhas de base
  const pad = Math.round(px * (0.06 + L.stroke));
  const widths = ms.map((m) => (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * L.fontStretchX);
  const w = Math.ceil(Math.max(...widths)) + pad * 2, h = cap + lead * (L.lines.length - 1) + pad * 2;
  const renderScale = Math.min(1, maxTextureSize / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.ceil(w * renderScale); c.height = Math.ceil(h * renderScale);
  const g = c.getContext('2d')!; setup(g); g.scale(renderScale, renderScale);
  g.textBaseline = 'alphabetic';
  const sunlight = g.createLinearGradient(w * 0.06, h * 0.12, w * 0.96, h * 0.90);
  for(const stop of SOLAR_LIGHT_SPECTRUM) sunlight.addColorStop(stop.position,stop.color);
  g.fillStyle = sunlight; g.strokeStyle = sunlight;
  // A referência tem hastes mais encorpadas e uma leve inclinação editorial.
  g.lineJoin = 'round'; g.lineWidth = px * 0.031;
  // A forma real dos glifos é alongada horizontalmente com 1.18x, mantendo a
  // espessura gráfica da Anton e a centralização rigorosa do canvas.
  L.lines.forEach((t, i) => {
    const y = pad + cap + lead * i;
    g.save();
    g.translate((w - widths[i]) / 2 + px * .027, 0);
    g.scale(L.fontStretchX, 1);
    g.transform(1, 0, -0.038, 1, 0, 0);
    g.strokeText(t, ms[i].actualBoundingBoxLeft, y);
    g.fillText(t, ms[i].actualBoundingBoxLeft, y);
    g.restore();
  });
  return { canvas: c, aspect: h / w };
}

export function createHeroBacktype(targetPx = 1000, maxTextureSize = 4096) {
  const group = new THREE.Group();
  group.name = 'set77_solar_architectural_lettering';
  group.position.set(L.centerX, L.baseHidden, L.z); // plano XY, de frente para o sul: paralelo à fachada longa
  group.visible = false;
  // Branco neutro no material: a textura sRGB carrega o degradê real da luz solar.
  const metal = () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff'), toneMapped: false, transparent: false, alphaTest: 0.5, alphaToCoverage: true, depthTest: true, depthWrite: true, side: THREE.FrontSide, fog: true });
  const mat = metal();
  // Um único draw call tipográfico: Three decodifica a textura sRGB e
  // mistura o branco com o espectro amarelo pelo scroll (sem recriar Canvas).
  const solarBlend = { value: 0 };
  const solarHeat = { value: 0 };
  const solarLemon = { value: new THREE.Color('#FFED9A') };
  const solarGold = { value: new THREE.Color('#FFE000') };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSolarBlend = solarBlend;
    shader.uniforms.uSolarHeat = solarHeat;
    shader.uniforms.uSolarLemon = solarLemon;
    shader.uniforms.uSolarGold = solarGold;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', [
        'uniform float uSolarBlend;',
        'uniform float uSolarHeat;',
        'uniform vec3 uSolarLemon;',
        'uniform vec3 uSolarGold;',
        'void main() {',
      ].join('\n'))
      .replace('#include <map_fragment>', [
        '#include <map_fragment>',
        'diffuseColor.rgb = mix(vec3(1.0), diffuseColor.rgb, clamp(uSolarBlend, 0.0, 1.0));',
        // O calor cresce ANTES do flash, mantendo o gradiente real da tipografia.
        'float preBurstHeat = clamp(uSolarHeat, 0.0, 1.0);',
        'vec3 hotSpectrum = mix(uSolarLemon, uSolarGold, smoothstep(0.12, 0.92, vMapUv.x));',
        'diffuseColor.rgb = mix(diffuseColor.rgb, hotSpectrum, preBurstHeat * 0.46);',
      ].join('\n'));
  };
  mat.customProgramCacheKey = () => 'set77-solar-golden-climax-v27';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.name = 'solar_energy_lettering';
  // Halo em torno da tipografia (não nas placas): um plano físico, atrás dos glifos.
  const burstMat = createLetterBurstMaterial();
  const burstMesh = new THREE.Mesh(mesh.geometry, burstMat);
  burstMesh.name = 'solar_energy_cinematic_letter_burst';
  // Fica sobre o próprio título, MAS atrás da geometria do galpão via depthTest.
  burstMesh.position.z = 0.035;
  burstMesh.visible = false;
  // Espessura real em planos de profundidade, com teste Z. Não é uma imagem da referência.
  // A estratificação aparece só nas bordas, como um bisel escuro sob o sol.
  const depthMat = new THREE.MeshBasicMaterial({
    color: '#394153', alphaTest: .5, alphaToCoverage: true, depthTest: true,
    depthWrite: true, toneMapped: false, fog: true, side: THREE.FrontSide,
  });
  // Uma única sombra curtíssima e grafite-azulada, sem as 6 lâminas marrons anteriores.
  const edge = new THREE.Mesh(mesh.geometry, depthMat);
  edge.name = 'solar_energy_letter_depth';
  edge.position.set(.105, -.035, -.018);
  // Flare procedural no plano XY 3D: núcleo, halo, estrela e risco horizontal,
  // posicionado no encontro da letra final com o horizonte (com oclusão pelo prédio).
  const flareMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthTest: true,
    depthWrite: false, toneMapped: false, side: THREE.FrontSide,
    uniforms: { uGlow: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uGlow;
      void main(){
        vec2 p=vUv-vec2(.5);
        float d=dot(p*vec2(1.15,1.55),p*vec2(1.15,1.55));
        float core=exp(-d*890.0)*1.55;
        float corona=exp(-d*75.0)*.48;
        float halo=exp(-d*10.0)*.14;
        float streak=exp(-abs(p.y)*190.0)*exp(-abs(p.x)*3.0)*.75;
        float diagonal=exp(-abs(p.y+p.x*.42)*65.0)*exp(-abs(p.x)*5.0)*.17;
        float opposite=exp(-abs(p.y-p.x*.42)*65.0)*exp(-abs(p.x)*5.0)*.15;
        float a=clamp((core+corona+halo+streak+diagonal+opposite)*uGlow,0.,.88);
        if(a<.002) discard;
        vec3 color=mix(vec3(1.0,.67,.28),vec3(1.0,.97,.81),clamp(core+corona,0.,1.));
        gl_FragColor=vec4(color,a);
        #include <colorspace_fragment>
      }`,
  });
  const solarFlare = new THREE.Mesh(new THREE.PlaneGeometry(21, 10.5), flareMat);
  solarFlare.name = 'solar_energy_worldspace_sun_glint';
  solarFlare.position.set(25.5, 10.4, .12);
  solarFlare.visible = false;
  group.add(edge, mesh, burstMesh, solarFlare);
  const mineralColor = new THREE.Color('#ffffff'); // não neutralizar o degradê com uma tintura marfim
  const warmGoldColor = new THREE.Color(SOLAR.gold);
  const sunHotspotColor = new THREE.Color(SOLAR.hotspot);
  let tex: THREE.CanvasTexture | null = null; let ready = false; let disposed = false;
  let last: BacktypeFrame = { visible: false, base: L.baseHidden, scale: 1 }; let mode: 'film' | 'inspect' = 'film';

  function build() {
    if (disposed) return;
    const { canvas, aspect } = drawLettering(targetPx, maxTextureSize);
    tex?.dispose();
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    mat.map = tex; mat.needsUpdate = true;
    depthMat.map = tex; depthMat.needsUpdate = true;
    burstMat.uniforms.uGlyph.value = tex;
    // plano com a proporção exata do texto; base do plano = linha de base visual (desc. ≈ 0 em caixa-alta)
    mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(L.width, L.width * aspect).translate(0, (L.width * aspect) / 2, 0); burstMesh.geometry = mesh.geometry; edge.geometry = mesh.geometry;
    ready = true; apply();
  }
  // aguarda a família Kanit Black, cuja construção é mais larga e pesada que a Anton antiga
  const spec = `${L.fontWeight} 64px ${L.fontFamily}`;
  if (typeof document !== 'undefined' && document.fonts?.load) document.fonts.load(spec, L.lines.join(' ')).then(build, build); else build();

  function apply() {
    group.visible = ready && mode === 'film' && last.visible;
    if (!group.visible) return;
    group.position.y = last.base;
    group.scale.set(last.scale, last.scale, 1);
    // Eliminado o contorno que gerava a transição suja; o próprio edifício
    // oculta o preenchimento sólido à medida que o letreiro desce.
    const charge = Math.max(0, Math.min(1, last.charge ?? 0));
    const burst = Math.max(0, Math.min(1, last.burst ?? 0));
    const shock = Math.max(0, Math.min(1, last.shock ?? 0));
    solarBlend.value = Math.max(0, Math.min(1, last.gold ?? 0));
    solarHeat.value = Math.max(0, Math.min(1, last.heat ?? 0));
    burstMesh.visible = charge > .012 || burst > .012;
    burstMat.uniforms.uCharge.value = charge;
    burstMat.uniforms.uBurst.value = burst;
    burstMat.uniforms.uShock.value = shock;
    flareMat.uniforms.uGlow.value = Math.min(.94, .16 * solarBlend.value + .65 * charge + .28 * burst);
    solarFlare.visible = flareMat.uniforms.uGlow.value > .08;
    // Mínimo reflexo solar nas letras; preservar o marfim como cor dominante.
    mat.color.copy(mineralColor)
      .lerp(warmGoldColor, Math.min(.10, charge * .025 + burst * .075))
      .lerp(sunHotspotColor, Math.min(.08, burst * .07));
  }
  return {
    group,
    get ready() { return ready; },
    setFrame(f: BacktypeFrame) { last = f; apply(); },
    setMode(m: 'film' | 'inspect') { mode = m; apply(); },
    /** QA/direção de arte: troca a cor sem reconstruir */
    setColor(hex: string) { mineralColor.set(hex); mat.color.copy(mineralColor); },
    /** QA: posição e escala correntes (mundo) */
    info() { return { visible: group.visible, hollow: 0, organic: 0, gold: +solarBlend.value.toFixed(3), heat: +solarHeat.value.toFixed(3), charge: +(last.charge ?? 0).toFixed(3), burst: +(last.burst ?? 0).toFixed(3), shock: +(last.shock ?? 0).toFixed(3), ready, base: +group.position.y.toFixed(3), scale: +group.scale.x.toFixed(4), z: group.position.z, width: L.width, height: ready ? +(L.width * (mesh.geometry.parameters as { height: number }).height / L.width).toFixed(3) : null }; },
    dispose() { disposed = true; mesh.geometry.dispose(); solarFlare.geometry.dispose(); mat.dispose(); depthMat.dispose(); flareMat.dispose(); burstMat.dispose(); tex?.dispose(); },
  };
}
