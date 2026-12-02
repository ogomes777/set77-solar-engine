import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reelGeometry,reelScroll,reelHoverSelection} from '../src/experience/project-reel.ts';
test('five elastic slices fit the viewport at any focus and selected image',()=>{
 for(const width of [280,320,360,768,1280])for(let i=0;i<5;i++)for(const open of [-1,i]){
  const a=reelGeometry(5,width,360,i,open);assert.equal(a.length,5);
  assert.ok(a.every(v=>Number.isFinite(v.width)&&v.width>0&&v.height>0));
  assert.ok(a.reduce((s,v)=>s+v.width,0)<=width);
  if(open>=0){assert.ok(a[open].selected);assert.ok(a[open].width>a[(open+1)%5].width);}
 }
});
test('scroll reveal and focus are reversible and bounded',()=>{
 const forward=Array.from({length:101},(_,i)=>reelScroll(900-i*18,1600,1000,5));
 const reverse=Array.from({length:101},(_,i)=>reelScroll(900-(100-i)*18,1600,1000,5)).reverse();
 assert.deepEqual(forward,reverse);assert.equal(forward[0].reveal,0);assert.equal(forward.at(-1)?.reveal,1);assert.ok(forward.every(f=>f.focus>=0&&f.focus<=4));
});
test('gallery has five existing local assets, native drag and no wheel interception',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),ui=readFileSync(new URL('../src/ui/project-reel.ts',import.meta.url),'utf8'),css=readFileSync(new URL('../src/styles/project-reel.css',import.meta.url),'utf8');
 assert.equal((html.match(/data-pr-index="/g)||[]).length,5);
 assert.match(html,/id="projects-title">Destaques/);assert.match(ui,/setPointerCapture/);assert.doesNotMatch(ui,/addEventListener\('wheel'/);assert.match(css,/touch-action:pan-y/);
});

test('selected project exposes a real detail link without cluttering the closed reel',()=>{const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const ui=readFileSync(new URL('../src/ui/project-reel.ts',import.meta.url),'utf8');assert.equal((html.match(/data-pr-link="/g)||[]).length,5);assert.match(html,/data-pr-more[^>]*hidden>Saiba mais/);assert.match(ui,/more.hidden=open<0/);assert.match(ui,/more.href=cards\[open\].dataset.prLink/);});

test('wide reel fills the available track at every focus and open state',()=>{
 for(const width of [280,320,390,768,1024,1440,1580])for(const height of [240,320,420,590])for(let focus=0;focus<=4;focus+=.125)for(const open of [-1,0,1,2,3,4]){
  const a=reelGeometry(5,width,height,focus,open),gap=Math.min(10,Math.max(3,width/60));
  assert.ok(Math.abs(a.reduce((sum,v)=>sum+v.width,0)+gap*4-width)<.001);
  assert.ok(a.every(v=>v.width>0&&v.height>0&&v.height<=height));
  if(open>=0)assert.ok(a[open].width>=width*.48);
 }
});

test('crystal title sits above the gallery with controlled overlap and no secondary heading',()=>{const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const css=readFileSync(new URL('../src/styles/project-reel-v117.css',import.meta.url),'utf8');assert.doesNotMatch(html,/<p>Projetos principais<\/p>/);assert.match(html,/id="projects-title">Destaques/);assert.match(css,/\.pr-heading\{\s*grid-area:1\/1;position:relative;inset:auto;align-self:end;z-index:0/);assert.match(css,/\.pr-gallery\{grid-area:2\/1;[^}]*margin:var\(--pr-overlap\) auto 0;z-index:1/);assert.match(css,/--pr-overlap:calc\(-\.14 \* var\(--pr-gallery-height\) - \.20 \* var\(--pr-title-size\)\)/);assert.match(css,/margin-top:clamp\(180px,32svh,360px\)/);assert.match(css,/pr-crystal-sweep/);assert.match(css,/background-clip:text/);});

test('polished title grows above the unchanged gallery track',()=>{const css=readFileSync(new URL('../src/styles/project-reel-v117.css',import.meta.url),'utf8');assert.match(css,/scale\(1\.10\)/);assert.match(css,/transform-origin:center bottom/);assert.match(css,/rgba\(255,255,255,\.83\)/);assert.match(css,/translateY\(-10px\) scale\(1\.08\)/);});

test('hovering a different image restores all elastic widths, opacity and sharpness',()=>{
 for(let selected=0;selected<5;selected++)for(let hover=0;hover<5;hover++){
  const open=reelHoverSelection(selected,hover);
  assert.equal(open,selected===hover?selected:-1);
  if(selected!==hover){
   const g=reelGeometry(5,1200,420,hover,open);
   assert.ok(g.every(v=>!v.selected&&v.dim===1&&v.blur===0));
   assert.ok(g[hover].width>g[(hover+1)%5].width);
  }
 }
 assert.equal(reelHoverSelection(-1,3),-1);
});
test('outside click, Escape and drag restore original reel without blocking other controls',()=>{
 const ui=readFileSync(new URL('../src/ui/project-reel.ts',import.meta.url),'utf8');
 assert.match(ui,/function resetSelection\(\)\{\s*const g=gesture;gesture=null;open=-1;hover=null/);
 assert.match(ui,/document.addEventListener\('click',e=>\{[\s\S]*?more.contains\(e.target as Node\|null\)[\s\S]*?resetSelection\(\);\s*\},\{capture:true\}\)/);
 assert.match(ui,/if\(g.drag\)\{open=-1;hover=clampIndex/);
 assert.match(ui,/window.addEventListener\('pointerup'/);
});
