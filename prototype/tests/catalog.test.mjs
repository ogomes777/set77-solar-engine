import test from 'node:test';import assert from 'node:assert/strict';
import {SERVICES,CONCEPT_CASES,servicesForCategory,caseById,catalogIntegrity} from '../src/catalog.mjs';
import {DEFAULT_TENANT,validateTenant} from '../src/tenant-config.mjs';
test('catálogo autoral íntegro e segmentado',()=>{assert.equal(SERVICES.length,12);assert.equal(CONCEPT_CASES.length,3);assert.ok(catalogIntegrity());assert.equal(servicesForCategory('all').length,12);assert.equal(servicesForCategory('solar').length,4);assert.equal(servicesForCategory('future').length,3);assert.throws(()=>servicesForCategory('foobar'));});
test('cases explicitamente ilustrativos com cena do motor',()=>{assert.equal(caseById('industrial-roof').scene,'industrial');assert.equal(caseById('nao-existe'),null);});
test('tenant tem status conceitual e bloqueia dados ao vivo não verificados',()=>{assert.equal(validateTenant(DEFAULT_TENANT).status,'concept');assert.throws(()=>validateTenant({...DEFAULT_TENANT,featureFlags:{liveData:true}}));});
