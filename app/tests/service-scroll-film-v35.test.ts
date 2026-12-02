import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ACTS } from '../src/experience/shots.ts';
import { GALLERY, GALLERY_STAGES, SERVICE_FRAMES, galleryBackgroundTime, serviceGalleryAt } from '../src/experience/service-gallery.ts';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../index.html');
const film=read('../src/ui/film.ts');
const css=read('../src/styles/main.css');

test('11 assets visuais gerados e armazenados localmente; nenhum case inventado',()=>{
 for(const f of SERVICE_FRAMES){
   const asset=new URL('../public/media/services/'+f.id+(f.id==='estadio'?'.svg':'.jpg'),import.meta.url);
   assert.ok(existsSync(asset),'missing independent service image: '+f.id);
   if(f.id==='estadio')assert.match(readFileSync(asset,'utf8'),/<svg[^>]*viewBox="0 0 1600 900"/);else assert.ok(statSync(asset).size>150000, 'full-frame service image: '+f.id);
 }
 assert.equal(SERVICE_FRAMES.length,11);
 assert.equal(ACTS.length,8,'must not introduce a ninth site section');
 assert.equal((html.match(/data-act="/g)||[]).length,8);
 assert.match(html,/VISUAIS CONCEITUAIS/);
 assert.match(html,/Projetos reais serão publicados mediante autorização/);
 assert.ok(!html.includes('2,3 MWp gerenciados'));
 assert.ok(!html.includes('Universidade de Murcia'));
});
test('gallery lives inside O CAMPO, not as an independent page or section',()=>{
 const from=html.indexOf('id="campo"'),to=html.indexOf('id="decidir"');
 assert.ok(from>=0&&to>from);
 const part=html.slice(from,to);
 assert.match(part,/data-service-cinema/);
 assert.match(part,/data-service-deck/);
 assert.ok(!part.includes('<section class="service-'));
 const caseStart=html.indexOf('class="application-stories"');
 assert.ok(caseStart>to);
 assert.match(html,/Saiba mais/);
});
test('one-by-one vertical reveal scrubs reversibly and remains independent of timer',()=>{
 assert.ok(!serviceGalleryAt(GALLERY.start-.01).active);
 assert.ok(serviceGalleryAt(GALLERY.start+.01).active);
 assert.ok(!serviceGalleryAt(GALLERY.end+.01).active);
 for(let i=0;i<SERVICE_FRAMES.length;i++){
   const T=(GALLERY_STAGES[i].start+GALLERY_STAGES[i].end)/2;
   const f=serviceGalleryAt(T);assert.equal(f.index,i);
   assert.ok(f.sceneDim>.6);
   assert.deepEqual(serviceGalleryAt(T),serviceGalleryAt(T));
 }
 const frame=serviceGalleryAt(6.60);
 assert.ok(frame.index>=0);
 assert.ok(frame.progress>0&&frame.progress<1);
 assert.equal(galleryBackgroundTime(6.6),6.6); // cenário 3D nunca congela
 assert.equal(galleryBackgroundTime(6.15),6.15);
 assert.equal(galleryBackgroundTime(7.02),7.02);
});
test('stage links scroll and backgrounds, while preserving native touch and FPS',()=>{
 assert.match(film,/serviceGalleryAt\(serviceGalleryClock\(f.T,f.ts,opts.reducedMotion\),opts.reducedMotion\)/);
 assert.match(film,/paintServices\(f\);/);
 assert.match(film,/const sceneT=galleryBackgroundTime\(f.ts\)/);
 assert.match(film,/rig\.sample\(sceneT, stage\.aspect, pose\)/);
 assert.match(film,/stage\.setCinematicProgress\(sceneT\)/);
 assert.match(film,/translate3d\(\$\{drift\.toFixed\(2\)\}vw,/);
 assert.match(css,/\.service-cinema \{/);
 assert.match(css,/\.service-frame-art \{/);
 assert.match(css,/\.service-frame-photo \{/);
 assert.match(css,/\.act-6 \{ height: 1480svh; \}/);
 assert.match(css,/\.act-6 \{ height: 1620svh; \}/);
 assert.match(css,/pointer-events: none/);
});
