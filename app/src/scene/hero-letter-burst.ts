/**
 * SET77 SOLAR | 3D LETTER-BORNE LIGHT IMPULSE
 *
 * Uma única superfície atrás da tipografia física: raízes acumulam energia,
 * pulsa um halo quente, a onda translúcida expande e se recolhe para revelar o
 * galpão. Não é um efeito de geração elétrica nem brilho nas placas.
 * O plano herda transformações/perspectiva/oclusão do lettering original.
 */
import * as THREE from 'three';

export function createLetterBurstMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name:'set77_lettering_cinematic_light_burst',
    transparent:true,
    blending:THREE.AdditiveBlending,
    depthTest:true,
    depthWrite:false,
    toneMapped:false,
    side:THREE.FrontSide,
    uniforms:{
      uCharge:{value:0},
      uBurst:{value:0},
      uShock:{value:0},
      // Usa a máscara da PRÓPRIA palavra para iluminar os glifos durante o estouro.
      uGlyph:{value:null as THREE.Texture | null},
    },
    vertexShader:[
      'varying vec2 vUv;',
      'void main(){',
      '  vUv=uv;',
      '  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);',
      '}',
    ].join('\n'),
    fragmentShader:[
      'varying vec2 vUv;',
      'uniform float uCharge;',
      'uniform float uBurst;',
      'uniform float uShock;',
      'uniform sampler2D uGlyph;',
      'void main(){',
      '  vec2 p=(vUv-vec2(0.50,0.53))*vec2(1.55,1.0);',
      '  float r=length(p);',
      '  float angle=atan(p.y,p.x);',
      // A subtle reservoir of energy builds INSIDE the monumental word.
      '  float glyph=texture2D(uGlyph,vUv).a;',
      '  float charge=exp(-r*r*22.0)*0.20*uCharge;',
      // Short architecturally-shaped energy impulse, no chaotic sparks.
      '  float core=exp(-r*r*23.0)*0.87*uBurst;',
      '  float radius=0.065+0.53*uShock;',
      '  float shock=exp(-pow((r-radius)*19.0,2.0))*0.61*uBurst;',
      '  float rays=pow(abs(cos(angle*9.0)),17.0);',
      '  rays*=exp(-r*4.9)*smoothstep(0.035,0.20,r)*0.55*uBurst;',
      '  float haze=exp(-r*r*5.6)*0.12*uBurst;',
      '  float letterPulse=smoothstep(0.03,0.90,glyph)*(0.13*uCharge+0.35*uBurst);',
      '  float a=clamp(charge+core+shock+rays+haze+letterPulse,0.0,0.89);',
      '  if(a<0.004) discard;',
      '  vec3 solar=vec3(1.0,0.94,0.73);',
      '  gl_FragColor=vec4(solar,a);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  });
}
