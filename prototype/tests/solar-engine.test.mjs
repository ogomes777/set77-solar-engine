import test from 'node:test';import assert from 'node:assert/strict';
import {MODES,powerFromRange,rangeFromPower,estimateSolar,formatNumber} from '../src/solar-engine.mjs';
test('todos os cenários com defaults nos limites',()=>{for(const [name,m] of Object.entries(MODES)){assert.ok(m.default>=m.min&&m.default<=m.max);assert.ok(powerFromRange(name,rangeFromPower(name,m.default))>=m.min)}});
test('estimativa reproduz relação entre potência e energia',()=>{const a=estimateSolar(10);const b=estimateSolar(20);assert.equal(b.yearlyKWh,2*a.yearlyKWh);assert.equal(a.yearlyKWh,10*4.7*365*.78);assert.equal(a.panelCount,18);assert.equal(a.status,'illustrative-only')});
test('rejeita inputs inválidos',()=>{for(const bad of [0,-5,NaN,Infinity])assert.throws(()=>estimateSolar(bad));assert.throws(()=>estimateSolar(10,{performanceRatio:1.5}));assert.throws(()=>powerFromRange('inexistente',50))});
test('format pt-BR',()=>{assert.equal(formatNumber(12345),'12.345')});
