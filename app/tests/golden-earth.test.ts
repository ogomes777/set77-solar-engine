import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {goldenEarthAt,parseEarthObj} from '../src/ui/golden-earth.ts';
test('final Earth rotates fully and reveals light, copy and black background reversibly',()=>{
 const a=goldenEarthAt(0),b=goldenEarthAt(1);assert.equal(a.light,0);assert.equal(a.background,0);assert.equal(a.first,0);assert.equal(a.second,0);assert.equal(b.light,1);assert.equal(b.background,1);assert.equal(b.first,1);assert.equal(b.second,1);assert.equal(b.longitude-a.longitude,360);
 for(let i=0;i<=100;i++){const p=i/100;assert.deepEqual(goldenEarthAt(p),goldenEarthAt(p));assert.ok(goldenEarthAt(p).light>=0&&goldenEarthAt(p).light<=1);}assert.deepEqual(goldenEarthAt(0,true),b);
});
test('actual geographic OBJ has land faces and coastline lines; final globe follows configurator and applications',()=>{
 const model=parseEarthObj(readFileSync(new URL('../public/models/golden-earth.obj',import.meta.url),'utf8'));assert.ok(model.faces.length>4000);assert.ok(model.coasts.length>100);assert.ok(model.vertices.length>10000);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const earth=html.indexOf('id="golden-earth"');assert.ok(earth>html.indexOf('data-config'));assert.ok(earth>html.indexOf('class="application-stories"'));assert.ok(earth>html.indexOf('class="footer"'));assert.ok(earth<html.indexOf('</main>'));assert.doesNotMatch(html,/class="golden-earth-kicker"|class="golden-earth-note"/);
});
