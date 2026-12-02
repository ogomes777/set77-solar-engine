import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ACTS } from '../src/experience/shots.ts';
import { SERVICE_FRAMES, galleryBackgroundTime, serviceGalleryAt } from '../src/experience/service-gallery.ts';
import { MINIATURE_KINDS, createMiniatureModel } from '../src/scene/service-miniatures.ts';
import * as THREE from 'three';
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const css=read('../src/styles/main.css'),film=read('../src/ui/film.ts'),html=read('../index.html'),source=read('../src/scene/service-miniatures.ts');

test('eleven independent service visuals, not cropped regions of one mosaic',()=>{
  assert.equal(SERVICE_FRAMES.length,11);
  for(const f of SERVICE_FRAMES){
    const file=new URL('../public/media/services/'+f.id+(f.id==='estadio'?'.svg':'.jpg'),import.meta.url);
    assert.ok(existsSync(file),'missing image '+f.id);
    if(f.id==='estadio'){assert.match(readFileSync(file,'utf8'),/<svg[^>]*width="1600"[^>]*height="900"/);assert.match(film,/estadio\.svg/);}else assert.ok(statSync(file).size>150000,'image should be individual high detail: '+f.id);
    assert.ok(film.includes('`/media/services/${frame.id}.jpg`'));
  }
  for(const name of ['industria','carport','agro'])assert.ok(html.includes('/media/services/'+name+'.jpg'));
});
test('11 true transparent 3D illustration models include individual 3D geometry',()=>{
 assert.deepEqual([...MINIATURE_KINDS],SERVICE_FRAMES.map(f=>f.id));
 for(const kind of MINIATURE_KINDS){
   const model=createMiniatureModel(kind);
   assert.ok(model.root instanceof THREE.Group);
   assert.ok(model.parts.length>=3,'assemble components '+kind);
   assert.equal(model.energy.length,4);
   assert.ok(model.path.getLength()>2);
   let count=0;
   model.root.traverse(o=>{if(o instanceof THREE.Mesh)count++;});
   assert.ok(count>=25,'not a flat card or screenshot: '+kind+' '+count);
 }
 assert.match(source,/alpha:true/);
 assert.match(source,/renderer\.setClearColor\(0x000000,0\)/);
});
test('shared 3D canvas shows assembly, energy circulation and reacts to touch',()=>{
 assert.match(source,/className='service-mini-canvas'/);
 assert.match(source,/requestAnimationFrame\(step\)/);
 assert.match(source,/progressPart=/);
 assert.match(source,/getPoint\(\(\(t\*\.18\+i\*\.25\)/);
 assert.match(source,/setPointerCapture\(e\.pointerId\)/);
 assert.match(source,/host\.addEventListener\('pointermove'/);
 assert.match(source,/host\.addEventListener\('keydown'/);
 assert.match(film,/import\('\.\.\/scene\/service-miniatures\.ts'\)/);
 assert.match(film,/miniatureHost\.className='service-mini-host'/);
 assert.match(film,/serviceCards\[s\.index\]\.querySelector\('\.service-mini-slot'\)!\.append\(miniatureHost\)/);
 assert.match(film,/miniature\.setVisible\(!document\.hidden\)/);
 assert.match(css,/\.service-mini-host \{/);
 assert.match(css,/touch-action: none/);
 assert.match(css,/\.service-mini-canvas \{/);
});
test('floating gallery swaps sides and heights, without creating a dark chapter',()=>{
 assert.equal(ACTS.length,8);
 assert.equal((html.match(/data-act="/g)||[]).length,8);
 assert.match(css,/\.service-cinema-shade,[\s\S]*?display: none !important/);
 assert.match(css,/\.service-frame:nth-child\(2n\)/);
 assert.match(css,/\.service-frame:nth-child\(4n \+ 4\)/);
 assert.match(css,/\.service-frame-photo \{/);
 assert.match(css,/object-fit: cover/);
 assert.equal(galleryBackgroundTime(6.60),6.60);
 assert.ok(serviceGalleryAt(6.60).active);
 assert.match(film,/rig\.sample\(sceneT, stage\.aspect, pose\)/);
 assert.ok(!film.includes('solar-services-atlas.jpg'));
 assert.ok(!film.includes('media.style.backgroundImage'));
 assert.ok(film.includes('media.append(photo)'));
 assert.match(css,/\.service-frame-copy > span, \.service-frame-copy > p \{ display: none; \}/);
});
