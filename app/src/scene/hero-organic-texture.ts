/**
 * SET77 | Organic Architectural Typography
 * Procedural texture rendered once after font load. The organic paths are
 * masked by the actual lettering, so no roots float over the warehouse.
 */
import * as THREE from 'three';
import { SOLAR_BURST_COLORS as SOLAR } from '../experience/solar-burst-colors.ts';

const fract=(v:number)=>v-Math.floor(v);
const rand=(n:number)=>fract(Math.sin(n*127.17+89.12)*43758.5453123);

export function buildOrganicLetteringTexture(letterMask:HTMLCanvasElement):THREE.CanvasTexture {
  const canvas=document.createElement('canvas');
  canvas.width=letterMask.width;canvas.height=letterMask.height;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas2D indisponível para textura orgânica');
  const w=canvas.width,h=canvas.height,trunk=Math.max(2.8,w*.0058);

  // Delicate roots rise from within the shapes of the letters, never from the solar panels.
  for(let j=0;j<21;j++){
    const x=w*(.035+j*.045+(rand(j+32)-.5)*.014);
    const y=h*(.94+(rand(j*3+8)-.5)*.11);
    const span=h*(.38+.24*rand(j+16));
    const bend=w*(rand(j+45)-.5)*.035;
    const mx=x+bend;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+bend*.4,y-span*.25,mx-bend*.3,y-span*.70,mx,y-span);
    ctx.lineWidth=trunk*(.72+.46*rand(j+5));
    ctx.strokeStyle=j%4===0?'rgba(137,156,121,.9)':'rgba(48,76,61,.96)';
    ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
    for(let k=0;k<2;k++){
      const side=k%2===0?1:-1;
      const py=y-span*(.32+k*.21),px=x+bend*(.20+k*.34);
      const reach=w*(.012+.009*rand(j*7+k));
      ctx.beginPath();ctx.moveTo(px,py);
      ctx.quadraticCurveTo(px+side*reach*.8,py-span*.03,px+side*reach,py-span*.095);
      ctx.lineWidth=trunk*.38;ctx.strokeStyle='rgba(48,76,61,.9)';ctx.stroke();
      ctx.save();ctx.translate(px+side*reach,py-span*.095);ctx.rotate(side*.64);
      ctx.beginPath();ctx.ellipse(0,0,Math.max(4,w*.0073),Math.max(2,w*.0032),0,0,Math.PI*2);
      ctx.fillStyle='rgba(137,156,121,.84)';ctx.fill();ctx.restore();
    }
  }
  // Subtle mineral grains: no glow, sky beams or animated noise.
  for(let i=0;i<1050;i++){
    const x=rand(i*3+81)*w,y=rand(i*5+19)*h,r=.55+rand(i*11+7)*1.15;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=i%4===0?'rgba(48,76,61,.23)':'rgba(137,156,121,.18)';
    ctx.fill();
  }
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(letterMask,0,0);
  ctx.globalCompositeOperation='source-over';
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  return tex;
}

export function createOrganicLetteringMaterial():THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name:'set77_mineral_organic_overlay',
    transparent:true,depthWrite:false,depthTest:true,side:THREE.FrontSide,
    uniforms:{
      uPattern:{value:null as THREE.Texture|null},
      uReveal:{value:0},
      uStrength:{value:0},
      uCharge:{value:0},
      uBurst:{value:0},
      uSolarGold:{value:new THREE.Color(SOLAR.sunlight)},
      uSolarCream:{value:new THREE.Color(SOLAR.core)},
    },
    vertexShader:[
      'varying vec2 vUv;',
      'void main(){',
      '  vUv=uv;',
      '  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);',
      '}',
    ].join('\n'),
    fragmentShader:[
      'uniform sampler2D uPattern;',
      'uniform float uReveal;',
      'uniform float uStrength;',
      'uniform float uCharge;',
      'uniform float uBurst;',
      'uniform vec3 uSolarGold;',
      'uniform vec3 uSolarCream;',
      'varying vec2 vUv;',
      'void main(){',
      '  vec4 p=texture2D(uPattern,vUv);',
      '  float revealed=1.0-smoothstep(uReveal-0.10,uReveal+0.035,vUv.x);',
      '  float alpha=p.a*revealed*min(1.0,uStrength*(1.0+0.34*uCharge));',
      '  if(alpha<0.015)discard;',
      '  vec3 energized=mix(p.rgb,uSolarGold,clamp(0.22*uCharge+0.65*uBurst,0.0,0.70));',
      '  energized=mix(energized,uSolarCream,clamp(0.35*uBurst,0.0,0.35));',
      '  gl_FragColor=vec4(energized,alpha);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  });
}
