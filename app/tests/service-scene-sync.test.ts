import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GALLERY_STAGES,GALLERY_ROUTE,SERVICE_FRAMES,serviceGalleryAt,serviceGalleryClock,serviceFrameOpacity} from '../src/experience/service-gallery.ts';
import {SHOTS} from '../src/experience/shots.ts';
import {POSTO,PLANT,HOUSE,CARPORT} from '../src/experience/territory-plan.ts';
test('all eleven visuals and dioramas follow the physical camera route',()=>{
 const expected=['industria','recarga','residencia','estadio','carport','usina','bess','agro','operacao','aeroporto','porto'];
 assert.deepEqual(GALLERY_ROUTE.map(i=>SERVICE_FRAMES[i].id),expected);
 for(let rank=0;rank<GALLERY_ROUTE.length;rank++){
  const i=GALLERY_ROUTE[rank],w=GALLERY_STAGES[i],f=serviceGalleryAt((w.start+w.end)/2);
  assert.equal(f.index,i);assert.ok(serviceFrameOpacity(f,i)>.99);
  if(rank)assert.ok(GALLERY_STAGES[GALLERY_ROUTE[rank-1]].end<=w.start);
  assert.ok(Math.abs(f.progress-(rank+.5)/SERVICE_FRAMES.length)<1e-8);
 }
 assert.deepEqual(GALLERY_STAGES[1],{start:6.25375,end:6.3075});
 assert.deepEqual(GALLERY_STAGES[7],{start:6.57625,end:6.63});
 assert.deepEqual(GALLERY_STAGES[8],{start:6.765,end:6.815});
 assert.deepEqual(GALLERY_STAGES[9],{start:6.925,end:6.975});
});
test('new shots point to actual station and battery coordinates, existing residence and carport retained',()=>{
 for(const [time,id,x,z] of [[4.96,'recarga',POSTO.x,POSTO.z],[6.67,'operacao',-1110,22],[5.35,'residencia',HOUSE.x,HOUSE.z],[5.78,'carport',CARPORT.x,CARPORT.z],[6.4,'bess',PLANT.x1+16,PLANT.z1+14]] as const){
  const shot=SHOTS.find(s=>s.T===time)!;assert.ok(shot);
  assert.ok(Math.hypot(shot.target[0]-x,shot.target[2]-z)<4);
  assert.equal(SERVICE_FRAMES[serviceGalleryAt(time).index].id,id);
 }
});
test('same damped camera time drives entry, exit and reverse; global overlay is not clipped by field',()=>{
 assert.equal(serviceGalleryClock(6.8,5.35),5.35);assert.equal(serviceGalleryClock(4.8,6.4),6.4);
 assert.equal(serviceGalleryClock(4.96,5.35,true),4.96);
 const film=readFileSync(new URL('../src/ui/film.ts',import.meta.url),'utf8');
 assert.match(film,/document.body.append\(serviceCinema\)/);
 assert.match(film,/serviceGalleryClock\(f.T,f.ts,opts.reducedMotion\)/);
});

test('maintenance belongs exclusively to the roadside station between barn and airport',()=>{assert.equal(SERVICE_FRAMES[serviceGalleryAt(6.67).index].id,'operacao');assert.equal(serviceGalleryAt(5.06).active,false);assert.ok(GALLERY_STAGES[7].end<GALLERY_STAGES[6].start);assert.ok(GALLERY_STAGES[6].end<GALLERY_STAGES[8].start);assert.equal(serviceGalleryAt(6.70).active,false);});
