import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {industrialCutawayAt,cinemaCopyAt,cinemaPointerAt} from '../src/experience/industrial-cinema.ts';
test('cutaway opens more completely at its peak and restores exactly on exit',()=>{
 assert.equal(industrialCutawayAt(1).x,0);assert.equal(industrialCutawayAt(2).x,0);
 assert.ok(industrialCutawayAt(1.45).x>.9);assert.ok(industrialCutawayAt(1.45).z>.98);
 assert.equal(industrialCutawayAt(1.45,true).opening,0);
});
test('copy dissolves remain continuous and ordered through all shots',()=>{
 let last=cinemaCopyAt(1);
 for(let i=1;i<=2000;i++){const a=cinemaCopyAt(1+i/2000);for(const k of ['flash','room','analytics'] as const){assert.ok(a[k]>=0&&a[k]<=1);assert.ok(Math.abs(a[k]-last[k])<.025);}last=a;}
 assert.ok(cinemaCopyAt(1.60).flash>.99);assert.ok(cinemaCopyAt(1.74).room>.99);assert.ok(cinemaCopyAt(1.9).analytics>.99);
 assert.equal(cinemaCopyAt(1.6,true).flash,0);
});
test('pointer highlight is bounded, passive and does not hijack native scrolling',()=>{
 assert.deepEqual(cinemaPointerAt(100,50,200,100),{x:50,y:50,dx:0,dy:0});
 assert.equal(cinemaPointerAt(-20,900,200,100).x,0);assert.equal(cinemaPointerAt(-20,900,200,100).y,100);
 const ui=readFileSync(new URL('../src/ui/film.ts',import.meta.url),'utf8');
 assert.match(ui,/reactiveTitle.addEventListener\('touchmove',touchTitleLight,\{passive:true\}\)/);
 assert.match(ui,/reactiveTitle.addEventListener\('pointermove'/);
 const css=readFileSync(new URL('../src/styles/cinematic-v2.css',import.meta.url),'utf8');
 assert.match(css,/touch-action:pan-y/);assert.match(css,/--integrated-glint/);assert.match(css,/--title-x/);
});

test('glass lens enlarges the real headline glyphs and leaves white base text',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/styles/cinematic-v2.css',import.meta.url),'utf8');
 assert.match(html,/cinema-title-base/);assert.match(html,/cinema-title-refracted/);assert.match(html,/cinema-integrated-reflection/);
 assert.match(css,/transform:scale\(1.22,1.18\)/);assert.match(css,/clip-path:circle\(var\(--lens-radius\)/);
 assert.match(css,/cinema-title-base\{display:block;color:#fff/);
 assert.ok(!css.includes('#ffac52'));
 assert.match(css,/cinema-card-float/);assert.match(css,/cinema-card-glint/);assert.match(css,/rotateX\(var\(--card-rx/);
 const ui=readFileSync(new URL('../src/ui/film.ts',import.meta.url),'utf8');
 assert.match(ui,/card.addEventListener\('touchmove',touch,\{passive:true\}\)/);
});

test('two cinematic headlines have approved Montserrat 800 and independent white glint',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/styles/cinematic-v2.css',import.meta.url),'utf8');
 assert.match(html,/family=Montserrat:wght@800/);assert.match(html,/Da energia à inteligência\.<span class="cinema-integrated-reflection"/);
 assert.match(css,/font-family:'Montserrat'/);assert.match(css,/cinema-copy-white-glint 3.2s linear infinite/);
 assert.match(css,/text-shadow:0 0 5px #fff,0 0 13px #fff9/);
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/flowClock\+=dt\*\(15\+energy\*22\)/);assert.match(s,/u.time.value=flowClock/);assert.match(s,/vUv.x\*76.\+time/);
});

test('optical flow uses four asymmetric tapered paths at nominal intensity',()=>{
 const s=readFileSync(new URL('../src/scene/cinema-live.ts',import.meta.url),'utf8');
 assert.match(s,/const OPTICAL_INTENSITY=1/);
 assert.match(s,/const opticalRoutes=\[/);
 assert.match(s,/curve.getPointAt\(t,center\)/);
 assert.match(s,/pos.setXYZ\(id,vertex.x,vertex.y,vertex.z\)/);
 assert.match(s,/u.energy.value=energy\*OPTICAL_INTENSITY/);
 assert.match(s,/float pulse=.80\+.12\*stream\+.08\*wave/);
 assert.ok(!s.includes('i*2.399'));
});
