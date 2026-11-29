/**
 * SET77 SOLAR | CINEMATIC SUN-BURST FROM THE ACTUAL LETTERS
 *
 * Solar palette in linear space via THREE.Color uniforms, converted to the
 * renderer output with colorspace_fragment. No detached sky fireworks, timers,
 * flashes on the panels, bloom postprocessing, or new textures.
 */
import * as THREE from 'three';
import { SOLAR_BURST_COLORS as C } from '../experience/solar-burst-colors.ts';

export function createLetterBurstMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'set77_lettering_cinematic_solar_burst',
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.FrontSide,
    uniforms: {
      uCharge: { value: 0 },
      uBurst: { value: 0 },
      uShock: { value: 0 },
      // V2.0: redução explícita da intensidade, preservando cor solar e profundidade.
      uIntensity: { value: 0.38 },
      // The real typography's alpha mask, not a circular flash detached from it.
      uGlyph: { value: null as THREE.Texture | null },
      uHotspot: { value: new THREE.Color(C.hotspot) },
      uCore: { value: new THREE.Color(C.core) },
      uGold: { value: new THREE.Color(C.gold) },
      uSunlight: { value: new THREE.Color(C.sunlight) },
      uAmber: { value: new THREE.Color(C.amber) },
    },
    vertexShader: [
      'varying vec2 vUv;',
      'void main(){',
      '  vUv=uv;',
      '  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);',
      '}',
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vUv;',
      'uniform float uCharge;',
      'uniform float uBurst;',
      'uniform float uShock;',
      'uniform float uIntensity;',
      'uniform sampler2D uGlyph;',
      'uniform vec3 uHotspot;',
      'uniform vec3 uCore;',
      'uniform vec3 uGold;',
      'uniform vec3 uSunlight;',
      'uniform vec3 uAmber;',
      'void main(){',
      '  vec2 p=(vUv-vec2(0.50,0.53))*vec2(1.55,1.0);',
      '  float r=length(p);',
      '  float angle=atan(p.y,p.x);',
      '  float charge=clamp(uCharge,0.0,1.0);',
      '  float burst=clamp(uBurst,0.0,1.0);',
      '  float progress=clamp(uShock,0.0,1.0);',
      '  float glyph=texture2D(uGlyph,vUv).a;',
      // Four samples produce a *tight* optical halo along the letterforms.
      '  float around=max(max(texture2D(uGlyph,vUv+vec2(0.004,0.0)).a,',
      '                       texture2D(uGlyph,vUv-vec2(0.004,0.0)).a),',
      '                   max(texture2D(uGlyph,vUv+vec2(0.0,0.007)).a,',
      '                       texture2D(uGlyph,vUv-vec2(0.0,0.007)).a));',
      '  float contour=max(0.0,around-glyph);',
      // Warming within the actual letters, before the solar eruption.
      '  float letterPulse=smoothstep(0.02,0.93,glyph)*(0.13*charge+0.39*burst);',
      '  float letterHalo=contour*(0.07*charge+0.20*burst);',
      '  float reservoir=exp(-r*r*19.0)*(0.14*charge+0.13*burst);',
      // The solar event has three clearly distinguishable optical scales.
      '  float hotspot=exp(-r*r*86.0)*0.40*burst;',
      '  float core=exp(-r*r*21.0)*0.50*burst;',
      '  float radius=0.052+0.55*progress;',
      '  float shock=exp(-pow((r-radius)*20.0,2.0))*0.32*burst;',
      '  float rays=pow(abs(cos(angle*9.0)),23.0);',
      '  rays*=smoothstep(0.035,0.16,r)*exp(-r*4.5)*0.18*burst;',
      '  float afterglow=exp(-r*r*5.7)*0.065*burst;',
      // Uma risca solar fotográfica atravessa o bloco na golden hour.
      // Continua limitada ao mesmo shader / alpha / oclusão arquitetônica.
      '  vec2 lens=vUv-vec2(0.71,0.47);',
      '  float glint=exp(-dot(lens,lens)*260.0)*(0.14*charge+0.32*burst);',
      '  float streak=exp(-abs(lens.y)*220.0)*exp(-abs(lens.x)*9.0)*(0.045*charge+0.14*burst);',
      '  float a=clamp((letterPulse+letterHalo+reservoir+hotspot+core+shock+rays+afterglow+glint+streak)*uIntensity,0.0,0.38);',
      '  if(a<0.004)discard;',
      // White-hot nucleus -> champagne-gold corona -> controlled amber rim.
      // The glyph itself stays hot, so the explosion is not detached from text.
      '  vec3 solar=mix(uHotspot,uCore,smoothstep(0.025,0.11,r));',
      '  solar=mix(solar,uGold,smoothstep(0.10,0.36,r));',
      '  solar=mix(solar,uAmber,0.86*smoothstep(0.35,0.71,r));',
      '  solar=mix(solar,uSunlight,0.38*clamp(rays*2.2+shock*0.9,0.0,1.0));',
      '  solar=mix(solar,uHotspot,0.54*clamp(hotspot*2.0+glyph*burst*0.20+glint*1.3,0.0,1.0));',
      '  gl_FragColor=vec4(solar,a);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  });
}
