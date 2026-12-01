import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reelGeometry,reelScroll} from '../src/experience/project-reel.ts';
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
