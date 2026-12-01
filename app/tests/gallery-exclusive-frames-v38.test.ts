import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GALLERY, GALLERY_STAGES, SERVICE_FRAMES, serviceGalleryAt, serviceFrameOpacity } from '../src/experience/service-gallery.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const film=read('../src/ui/film.ts');
const css=read('../src/styles/main.css');
const count=SERVICE_FRAMES.length;

test('exclusive card visibility: two photographs never share a scroll frame',()=>{
 for(let sample=0;sample<=2000;sample++){
   const t=GALLERY.start+(GALLERY.end-GALLERY.start)*sample/2000;
   const state=serviceGalleryAt(t);
   const visible=SERVICE_FRAMES.map((_,i)=>serviceFrameOpacity(state,i)).filter(v=>v>0.0001);
   assert.ok(visible.length<=1,'more than one image at scroll '+t+': '+visible);
   assert.ok(visible.every(v=>v>=0&&v<=1&&Number.isFinite(v)));
 }
 const outside=serviceGalleryAt(GALLERY.start-.2);
 assert.ok(SERVICE_FRAMES.every((_,i)=>serviceFrameOpacity(outside,i)===0));
});
test('each photo fades in, stays, and fades entirely out before the next appears',()=>{
 for(let i=0;i<count;i++){
   const {start,end:finish}=GALLERY_STAGES[i];const unit=finish-start;
   const begin=serviceGalleryAt(start+.001*unit),middle=serviceGalleryAt(start+.50*unit),end=serviceGalleryAt(start+.999*unit);
   assert.ok(serviceFrameOpacity(begin,i)<0.01,'should be hidden entering stage '+i);
   assert.ok(serviceFrameOpacity(middle,i)>.99,'should be fully visible midstage '+i);
   assert.ok(serviceFrameOpacity(end,i)<0.01,'should be hidden leaving stage '+i);
   for(let j=0;j<count;j++)if(j!==i)assert.equal(serviceFrameOpacity(middle,j),0);
 }
});
test('render loop uses exclusive opacity and hides inactive cards to prevent lateral ghosts',()=>{
 assert.match(film,/serviceFrameOpacity\(s,i\)/);
 assert.match(film,/card\.style\.visibility=current\?'visible':'hidden'/);
 assert.ok(!film.includes('const delta=index-i'));
 assert.ok(!film.includes('media.style.backgroundImage'));
 assert.ok(!film.includes('solar-services-atlas.jpg'));
});
test('full bleed 16:9 photo without contain letterbox in final CSS rules',()=>{
 const last=css.lastIndexOf('/* V3.8');
 assert.ok(last>=0,'latest gallery fix must exist');
 const final=css.slice(last);
 assert.match(final,/\.service-frame-photo \{/);
 assert.match(final,/object-fit: cover/);
 assert.match(final,/background: transparent/);
 assert.match(final,/aspect-ratio: 16 \/ 9/);
 assert.ok(!/object-fit: contain/.test(final));
});
