import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOLAR_LIGHT_SPECTRUM, LETTERING, WAREHOUSE } from '../src/experience/hero-lettering-plan.ts';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';

const read=(name:string)=>readFileSync(new URL(name,import.meta.url),'utf8');
const css=read('../src/styles/main.css');
const scene=read('../src/scene/hero-backtype.ts');

function hexRgb(hex:string){
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
function luminance(hex:string){
  const c=hexRgb(hex).map(v=>{const k=v/255;return k<=.04045?k/12.92:((k+.055)/1.055)**2.4;});
  return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
const contrast=(a:string,b:string)=>{
 const la=luminance(a),lb=luminance(b);
 return (Math.max(la,lb)+.05)/(Math.min(la,lb)+.05);
};

test('espectro solar em marfim e dourado sem verde/ciano',()=>{
 assert.equal(SOLAR_LIGHT_SPECTRUM.length,5);
 assert.equal(SOLAR_LIGHT_SPECTRUM[0].position,0);
 assert.equal(SOLAR_LIGHT_SPECTRUM.at(-1)?.position,1);
 for(let i=1;i<SOLAR_LIGHT_SPECTRUM.length;i++)
   assert.ok(SOLAR_LIGHT_SPECTRUM[i].position>SOLAR_LIGHT_SPECTRUM[i-1].position);
 for(const stop of SOLAR_LIGHT_SPECTRUM){
   const [r,g,b]=hexRgb(stop.color);
   assert.ok(r>=g && g>=b,'cor precisa ser solar quente: '+stop.color);
   assert.ok(b>55,'evitar amarelo saturado: '+stop.color);
 }
 assert.ok(!/#d7ec96|#8fe0ff|#c9eb88/i.test(css));
});

test('interface dourado e grafite com contraste adequado',()=>{
 assert.match(css,/--ink:\s*#15120e/i);
 assert.match(css,/--text:\s*#f8f1e5/i);
 assert.match(css,/--lime:\s*#ffd447/i);
 assert.match(css,/--ac:\s*#eebc3b/i);
 assert.ok(contrast('#FFD447','#15120E')>=7);
 assert.ok(contrast('#F8F1E5','#15120E')>=7);
});

test('gradiente solar desenhado na própria textura 3D, preservando oclusão',()=>{
 assert.match(scene,/createLinearGradient\(/);
 assert.match(scene,/SOLAR_LIGHT_SPECTRUM/);
 assert.match(scene,/addColorStop\(stop\.position,stop\.color\)/);
 assert.match(scene,/color: new THREE\.Color\('#ffffff'\)/);
 assert.match(scene,/depthTest: true/);
 assert.match(scene,/depthWrite: true/);
 assert.ok(!/renderOrder\s*=\s*1000|clippingPlanes:\s*\[/.test(scene));
 assert.match(scene,/alphaTest: 0.5, alphaToCoverage: true, depthTest: true, depthWrite: true/);
 assert.equal(LETTERING.z,-23);
 assert.equal(WAREHOUSE.z0,-21);
});

test('hero possui degradê com fade para outline e acessibilidade',()=>{
 assert.match(css,/\.act-0 \.hero-line-first/);
 assert.match(css,/\.act-0 \.hero-line em/);
 assert.match(css,/background-clip:\s*text/);
 assert.match(css,/--solar-glow:/);
 assert.match(css,/rgb\(255 255 255 \/ calc\(1 - var\(--hero-outline\)\)\)/);
 assert.match(css,/prefers-contrast: more/);
 assert.match(css,/prefers-reduced-motion: reduce/);
});

test('abertura limpa e sequência da arquitetura são preservadas',()=>{
 const first=heroFrameAt(0);
 assert.equal(first.backdrop,0);
 assert.equal(first.first,0);
 assert.equal(first.second,0);
 for(let i=0;i<=1000;i++){
  const state=heroFrameAt(i/1000);
  if(i>=800 && i<=920)assert.equal(state.backdrop*state.exit,1,'headline and block title share reference frame');
  assert.equal(state.organic,0);
  assert.equal(letteringPose(state).hollow,0);
 }
 assert.equal(heroFrameAt(1).backdrop,0);
});

test('favicon acompanha a paleta dourada',()=>{
 const favicon=read('../public/favicon.svg');
 assert.ok(favicon.includes('#ffd447'));
 assert.ok(!favicon.includes('#c9eb88'));
});
