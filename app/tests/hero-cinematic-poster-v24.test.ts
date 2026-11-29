import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LETTERING as L, WAREHOUSE } from '../src/experience/hero-lettering-plan.ts';
import { heroFrameAt, letteringPose } from '../src/experience/hero-editorial.ts';

const read=(relative:string)=>readFileSync(new URL(relative,import.meta.url),'utf8');
const backtype=read('../src/scene/hero-backtype.ts');
const film=read('../src/ui/film.ts');
const stage=read('../src/scene/stage.ts');
const css=read('../src/styles/main.css');
const html=read('../index.html');

test('tipografia aberta Kanit Black aproxima a geometria larga sem fontes proprietárias',()=>{
 assert.equal(L.fontFamily,'"Kanit"');
 assert.equal(L.fontWeight,900);
 assert.ok(L.fontStretchX>=1.02);
 assert.ok(L.leading<1.05);
 assert.ok(L.width<=54);
 assert.match(html,/fonts\.googleapis\.com\/css2\?family=Bodoni\+Moda/);
 assert.match(html,/family=Kanit:wght@900/);
 assert.match(backtype,/g\.scale\(L\.fontStretchX, 1\)/);
 assert.match(backtype,/ms\[i\]\.actualBoundingBoxLeft/);
 assert.ok(!/font-family:\s*Druk|font-family:\s*Nofex/.test(css));
});

test('degradê branco a amarelo fica dentro da textura 3D do letreiro',()=>{
 assert.match(backtype,/SOLAR_LIGHT_SPECTRUM/);
 assert.match(backtype,/createLinearGradient/);
 assert.match(backtype,/new THREE\.CanvasTexture/);
 assert.match(backtype,/THREE\.SRGBColorSpace/);
 assert.match(backtype,/depthTest: true, depthWrite: true/);
 assert.match(backtype,/solarHeat\.value = Math\.max/);
 assert.ok(L.z<WAREHOUSE.z0,'titulo fica atrás da parede real');
});

test('A energia tem e uma arquitetura coexistem com SOLAR ENERGY no clímax',()=>{
 for(const T of [.80,.84,.87,.91,.92]){
  const f=heroFrameAt(T);
  assert.equal(f.backdrop,1);
  assert.equal(f.exit,1);
  assert.equal(f.outline,0);
  assert.equal(f.first,1);
  assert.equal(f.second,1);
  assert.equal(f.note,1);
 }
 assert.ok(heroFrameAt(.94).exit<1);
 assert.equal(heroFrameAt(.993).exit,0);
 assert.equal(letteringPose(heroFrameAt(1)).visible,false);
});

test('copy editorial: A energia e uma em Inter Black; tem e arquitetura em Playfair Display amarela',()=>{
 assert.match(read('../src/main.ts'),/@fontsource\/instrument-serif\/latin-400\.css/);
 assert.match(html,/hero-line-first"><span class="story-glow" data-glow="A"/);
 assert.match(html,/class="hero-energy-word story-glow" data-text="energia" data-glow="energia"/);
 assert.match(html,/data-glow="tem" data-glow-index="2"/);
 assert.match(html,/hero-line-second"><span class="story-glow" data-glow="uma"/);
 assert.match(html,/data-glow="arquitetura\." data-glow-index="4"/);
 assert.ok(css.includes('SOLAR CINEMATIC POSTER'));
 assert.match(html,/family=Playfair\+Display:ital,wght@1,600/);
 assert.match(css,/--hero-copy-italic: 'Playfair Display'/);
 assert.match(css,/\.act-0 \.hero-line-second > span \{/);
 assert.match(css,/font-weight: 900/);
 assert.match(css,/\.act-0 \.hero-line-second em/);
 assert.match(css,/font-weight: 600/);
 assert.ok(!html.includes('Do telhado ao território.'));
 assert.ok(!html.includes('class="hero-strap"'));
 assert.match(css,/\.act-0 \.hero-line-first em/);
 assert.match(css,/\.act-0 \.hero-line-second em/);
});

test('luz de golden hour é restrita ao hero; não altera cálculos de energia',()=>{
 assert.match(stage,/skyMat\.uniforms\.top\.value\.copy\(L\.top\)\.lerp/);
 assert.match(stage,/skyMat\.uniforms\.horizon\.value\.copy\(L\.horizon\)\.lerp/);
 assert.match(stage,/scene\.fog as THREE\.Fog/);
 assert.match(stage,/const clerestory = world\.nightMaterials\[0\]/);
 assert.match(film,/setHeroSunAccent\(f\.act === 0 && !opts\.reducedMotion \? hero\.warmth : 0\)/);
 assert.ok(!stage.includes('computeRooftopLayout('),'hero lighting must not alter rooftop geometry or technical model');
});

test('raio de sol elegante no clímax; burst continua contido',()=>{
 const burst=read('../src/scene/hero-letter-burst.ts');
 assert.match(burst,/float glint/);
 assert.match(burst,/float streak/);
 assert.match(burst,/uIntensity: \{ value: 0\.38 \}/);
 assert.match(burst,/depthWrite: false/);
 assert.match(burst,/depthTest: true/);
});

test('no mobile, headline sai antes para dar espaço ao título monumental',()=>{
 assert.match(film,/--hero-mobile-hide/);
 assert.match(css,/--hero-mobile-hide/);
 assert.match(css,/@media \(max-width: 640px\)/);
 assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
 for(const T of [0,.22,.84,1]){
  const f=heroFrameAt(T,true);
  assert.equal(f.backdrop,0);
  assert.equal(f.burst,0);
 }
});

test('sem regressão de timeline, geometria e reversibilidade',()=>{
 for(let i=0;i<=1000;i++){
  const a=heroFrameAt(i/1000),b=heroFrameAt(i/1000);
  assert.deepEqual(a,b);
  for(const value of Object.values(a))assert.ok(value>=0&&value<=1);
  assert.equal(a.organic,0);
  assert.equal(a.hollow,0);
 }
 assert.equal(heroFrameAt(0).backdrop,0);
 assert.equal(heroFrameAt(.995).backdrop,0);
});
