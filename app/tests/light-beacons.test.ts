import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGHT_BEACONS, discoveredThrough, layoutBeacons, beaconOpacity, beaconRange } from '../src/scene/light-beacons.ts';
import { HOTSPOTS } from '../src/scene/hotspots.ts';
import { ZONES } from '../src/experience/territory-plan.ts';

test('cada região interativa tem farol próprio ligado a um hotspot 3D verdadeiro', () => {
  const expected = Object.keys(ZONES).sort();
  const actual = [...new Set(LIGHT_BEACONS.map((b) => b.zone))].sort();
  assert.deepEqual(actual, expected, 'nenhuma das sete zonas fica sem farol');
  assert.equal(new Set(LIGHT_BEACONS.map((b) => b.id)).size, LIGHT_BEACONS.length, 'IDs únicos');
  for (const b of LIGHT_BEACONS) {
    assert.ok(HOTSPOTS.some((hs) => hs.id === b.anchor && hs.zone === b.zone), `âncora de inspeção existente: ${b.id}`);
    assert.ok(b.from >= 0 && b.to <= 8 && b.from < b.to, `janela de filme válida: ${b.id}`);
    assert.ok(b.lift > 0 && b.label.trim(), `lâmpada acima da geometria, com nome acessível: ${b.id}`);
    if (b.focus) assert.ok(HOTSPOTS.some((hs) => hs.id === b.focus && hs.zone === b.zone), `foco verdadeiro: ${b.id}`);
  }
});
test('lâmpadas também cobrem recarga elétrica, BESS e mansão', () => {
  for (const id of ['mansao', 'empresa', 'futebol', 'estacionamento', 'posto', 'recarga', 'recarga_posto', 'usina', 'baterias', 'curral']) {
    assert.ok(LIGHT_BEACONS.some((b) => b.id === id), id);
  }
  assert.equal(ZONES.casa.label, 'Mansão solar');
  assert.equal(LIGHT_BEACONS.find((b) => b.id === 'baterias')?.zone, 'usina', 'bateria é representada onde de fato está modelada');
});

test('revelação permanente e todos os marcadores têm espaço até o fim do filme',()=>{
  let max=0;
  for(const t of [0,1,5,6.5,4.1,2,7.9]) max=discoveredThrough(max,t);
  assert.equal(max,7.9); assert.equal(discoveredThrough(max,0),max);
  assert.ok(LIGHT_BEACONS.every(b=>b.to===8 && b.from<=max));
  assert.equal(LIGHT_BEACONS.find(b=>b.id==='futebol')?.projectAnchor,'estadio_campo');
});
test('distância e enquadramento ocultam apenas a apresentação, nunca a descoberta',()=>{
  for(const [w,h] of [[1440,900],[390,844],[320,568]]){
    const point={id:'mansao',x:w/2,y:h/2,visible:true,distance:100};
    assert.equal(layoutBeacons([point],w,h).length,1);
    assert.equal(layoutBeacons([{...point,distance:450}],w,h).length,0);
    assert.equal(layoutBeacons([{...point,visible:false}],w,h).length,0);
    assert.equal(layoutBeacons([{...point,x:-100}],w,h).length,0);
    assert.equal(layoutBeacons([point],w,h)[0].opacity,1,'retorno reexibe o mesmo marcador');
  }
  for(const b of LIGHT_BEACONS){
    const [near,far]=beaconRange(b.id);
    assert.equal(beaconOpacity(b.id,near),1);
    assert.ok(Math.abs(beaconOpacity(b.id,(near+far)/2)-.5)<1e-6);
    assert.equal(beaconOpacity(b.id,far),0);
  }
});
test('dois equipamentos próximos mantêm alvos distintos sem marcadores na borda',()=>{
  const points=[{id:'posto',x:180,y:300,visible:true,distance:80},{id:'recarga_posto',x:182,y:301,visible:true,distance:85}];
  const p=layoutBeacons(points,390,844);
  assert.equal(p.length,2);
  assert.ok(Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)>=42);
  assert.ok(Math.hypot(p[1].x-182,p[1].y-301)<65);
});

test('all existing location markers use short named captions, including the stadium',()=>{assert.equal(LIGHT_BEACONS.find(b=>b.id==='futebol')?.label,'Estádio Solar');assert.ok(LIGHT_BEACONS.every(b=>b.label.length<=22));for(const id of ['curral','aeroporto','porto'])assert.ok(LIGHT_BEACONS.find(b=>b.id===id)?.label.endsWith(' Solar'));});
