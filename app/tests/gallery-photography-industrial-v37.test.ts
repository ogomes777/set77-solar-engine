import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createMiniatureModel } from '../src/scene/service-miniatures.ts';
import { SERVICE_FRAMES } from '../src/experience/service-gallery.ts';

const read=(p:string)=>readFileSync(new URL(p,import.meta.url),'utf8');
const film=read('../src/ui/film.ts'),css=read('../src/styles/main.css');
const modelSource=read('../src/scene/service-miniatures.ts');
const framesSource=read('../src/experience/service-gallery.ts');

test('gallery has isolated original images without any cropped mosaic or layered fallback',()=>{
  assert.equal(SERVICE_FRAMES.length,11);
  assert.match(film,/\x60\/media\/services\/\$\{frame\.id\}\.jpg\x60/);
  assert.ok(SERVICE_FRAMES.some(f=>f.id==='estadio'));
  assert.match(film,/media\.append\(photo\)/);
  assert.match(film,/photo\.loading=/);
  assert.match(css,/\.service-frame-photo \{/);
  assert.match(css,/object-fit: cover/);
  assert.match(css,/background: none !important/);
  assert.match(css,/\.service-frame-art[\s\S]*?overflow: hidden/);
  assert.ok(!film.includes('solar-services-atlas.jpg'),'must not paint old atlas behind photos');
  assert.ok(!film.includes('media.style.backgroundImage'));
  assert.ok(!framesSource.includes('atlasColumn')&&!framesSource.includes('atlasRow'));
});
test('industrial diorama reads as real logistics architecture, not a box',()=>{
  assert.match(modelSource,/function semiTruck\(/);
  assert.match(modelSource,/function warehouse\(/);
  assert.match(modelSource,/for\(const x of \[-2\.4,-\.65,1\.10\]\)/);
  assert.match(modelSource,/semiTruck\(logistics,-2\.55,2\.08/);
  assert.match(modelSource,/semiTruck\(logistics,\.95,2\.08/);
  assert.match(modelSource,/const office=group\(p,w\/2/);
  assert.match(modelSource,/putPanels\(roof,6,3/);
  const model=createMiniatureModel('industria');
  let meshes=0,colors=new Set<string>(),rollers=0;
  model.root.traverse(obj=>{
    if(obj instanceof THREE.Mesh){
      meshes++;
      if(!Array.isArray(obj.material)&&obj.material instanceof THREE.MeshStandardMaterial)
        colors.add(obj.material.color.getHexString());
      if(obj.geometry instanceof THREE.CylinderGeometry) rollers++;
    }
  });
  assert.ok(meshes>200,'industrial geometry should contain distinct detailed components');
  assert.ok(rollers>=12,'two trucks with multi-axle tires and hubs');
  assert.ok(colors.size>=8,'distinct facade, roofing, chassis, trailer, glass, asphalt');
  assert.ok(model.parts.length>=4,'building + roof + trucks should assemble separately');
});
test('photo and 3D miniature float together on the original scroll film',()=>{
  assert.match(film,/serviceCards\[s\.index\]\.querySelector\('\.service-mini-slot'\)!\.append\(miniatureHost\)/);
  assert.match(film,/card\.style\.transform=/);
  assert.match(css,/\.service-frame:nth-child\(2n\)/);
  assert.match(css,/\.service-frame:nth-child\(4n \+ 4\)/);
  assert.match(css,/\.service-frame:first-child \.service-mini-host/);
  assert.match(css,/@media\(max-width:620px\)/);
});
