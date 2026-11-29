import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOLAR_LIGHT_SPECTRUM } from '../src/experience/hero-lettering-plan.ts';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';

const src=(relative: string)=>readFileSync(new URL(relative,import.meta.url),'utf8');

test('SOLAR ENERGY nasce branco de verdade e termina amarelo-ouro',()=>{
  const colors=SOLAR_LIGHT_SPECTRUM.map(s=>s.color.toUpperCase());
  assert.equal(colors[0],'#FFFFFF');
  assert.equal(colors.at(-1),'#F5C342');
  for(let i=1;i<SOLAR_LIGHT_SPECTRUM.length;i++){
    assert.ok(SOLAR_LIGHT_SPECTRUM[i].position>SOLAR_LIGHT_SPECTRUM[i-1].position);
    const r=parseInt(colors[i].slice(1,3),16),g=parseInt(colors[i].slice(3,5),16),b=parseInt(colors[i].slice(5,7),16);
    assert.ok(r>=g&&g>=b,colors[i]);
  }
  assert.ok(colors.some(c=>c==='#FFE25B'));
  assert.ok(!colors.includes('#CC9856'), 'sem o bege-acobreado antigo');
});
test('o scroll aquece a tipografia gradualmente, sem antecipar o amarelo',()=>{
  assert.equal(heroFrameAt(0).gold,0);
  assert.equal(heroFrameAt(.74).gold,0);
  assert.equal(heroFrameAt(.76).gold,0);
  const first=heroFrameAt(.79).gold,mid=heroFrameAt(.84).gold,peak=heroFrameAt(.9).gold;
  assert.ok(first>0 && first<mid);
  assert.ok(mid<peak);
  assert.equal(peak,1);
  assert.equal(letteringPose(heroFrameAt(.84)).gold,mid);
});
test('GPU mistura branco e degradê na mesma geometria, sem objeto novo',()=>{
  const code=src('../src/scene/hero-backtype.ts');
  assert.match(code,/mat\.onBeforeCompile/);
  assert.match(code,/shader\.uniforms\.uSolarBlend = solarBlend/);
  assert.match(code,/diffuseColor\.rgb = mix\(vec3\(1\.0\), diffuseColor\.rgb, clamp\(uSolarBlend, 0\.0, 1\.0\)\)/);
  assert.match(code,/solarBlend\.value = Math\.max/);
  assert.match(code,/group\.add\(\.\.\.depthLayers, mesh, burstMesh, solarFlare\)/);
  assert.match(code,/depthTest: true, depthWrite: true/);
  assert.ok(!code.includes('new THREE.Mesh(mesh.geometry, warmMat)'));
});
test('identidade global fica mais amarela e preserva o contraste',()=>{
  const css=src('../src/styles/main.css');
  assert.match(css,/--solar-gold:\s*#ffd447/i);
  assert.match(css,/--lime:\s*#ffd447/i);
  assert.match(css,/--solar-glow:\s*linear-gradient\(108deg,\s*#ffffff/);
  assert.match(css,/#ffe25b/i);
  assert.ok(!/--solar-glow:[^\n]*#cc9856/i.test(css));
  assert.ok(!/--lime:\s*#e8c889/i.test(css));
});
test('padrões de acessibilidade, brilho discreto e redução de movimento preservados',()=>{
  for(const T of [0,.77,.9,1]){
    const frame=heroFrameAt(T,true);
    assert.equal(frame.backdrop,0);
    assert.equal(frame.gold,0);
    assert.equal(frame.burst,0);
  }
  for(let n=0;n<=1000;n++){
    const f=heroFrameAt(n/1000);
    assert.ok(f.gold>=0 && f.gold<=1);
    assert.equal(f.hollow,0);
    assert.equal(f.organic,0);
  }
  const css=src('../src/styles/main.css');
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('prefers-contrast: more'));
});
