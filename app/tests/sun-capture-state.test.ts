import test from 'node:test';
import assert from 'node:assert/strict';
import {sunCaptureStrength,proximityStrength} from '../src/experience/sun-capture-state.ts';

test('sem sol os fótons desaparecem mesmo com câmera próxima',()=>{
  for (const y of [-1,-.3,0,.025])assert.equal(sunCaptureStrength(y,1,4),0);
  assert.equal(sunCaptureStrength(.9,.0,4),0);
  assert.equal(sunCaptureStrength(.9,1,0),0);
});
test('quanto mais perpendicular a luz na célula, maior efeito (não medida de geração)',()=>{
  assert.ok(sunCaptureStrength(.7,.9,3)>sunCaptureStrength(.7,.2,3));
  assert.ok(sunCaptureStrength(.7,.9,3)>0);
});
test('distância da câmera não introduz flash na fronteira de ativação',()=>{
  assert.equal(proximityStrength(120),0);
  assert.equal(proximityStrength(5),1);
  assert.ok(proximityStrength(30)>proximityStrength(70));
  assert.ok(Math.abs(proximityStrength(105.001)-proximityStrength(104.999))<.001);
});
