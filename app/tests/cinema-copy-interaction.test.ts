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
