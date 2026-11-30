import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GALLERY, SERVICE_FRAMES, serviceGalleryAt } from '../src/experience/service-gallery.ts';
import { galleryStackAt } from '../src/experience/industrial-cinema.ts';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
test('scroll stack renders at most two bounded cards; old photographs never linger',()=>{
 for(let sample=0;sample<=2000;sample++){
  const s=serviceGalleryAt(GALLERY.start+(GALLERY.end-GALLERY.start)*sample/2000);
  const cards=SERVICE_FRAMES.map((_,i)=>galleryStackAt(s.index,s.panelPosition,i));
  assert.ok(cards.filter(c=>c.visible).length<=2);
  if(s.active){assert.ok(cards[s.index].visible);assert.ok(cards.every(c=>c.y>=-5&&c.y<=105));}
 }
});
test('incoming card rises over the parked preceding card, then parks',()=>{
 const a=galleryStackAt(2,0,2),b=galleryStackAt(2,.5,2);
 assert.equal(a.y,105);assert.equal(b.y,0);
 assert.equal(galleryStackAt(2,0,1).visible,true);
 assert.equal(galleryStackAt(2,.5,1).visible,false);
 assert.equal(galleryStackAt(2,0,0).visible,false);
 assert.equal(galleryStackAt(2,0,1,true).visible,false);
});
test('stack uses original local photos and clips within deck',()=>{
 const film=read('../src/ui/film.ts'),css=read('../src/styles/cinematic-v2.css');
 assert.match(film,/galleryStackAt\(active\?s.index:-1/);
 assert.match(css,/service-cinema-deck[^\n]*overflow:hidden/);
 assert.match(css,/service-frame[^\n]*overflow:hidden/);
 assert.ok(!film.includes('solar-services-atlas.jpg'));
});
test('full bleed 16:9 photo without contain letterbox in final CSS rules',()=>{
 const css=read('../src/styles/main.css'),last=css.lastIndexOf('/* V3.8');
 assert.ok(last>=0);
 const final=css.slice(last);
 assert.match(final,/object-fit: cover/);
 assert.match(final,/aspect-ratio: 16 \/ 9/);
 assert.ok(!/object-fit: contain/.test(final));
});
