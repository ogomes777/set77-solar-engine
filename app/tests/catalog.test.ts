import test from 'node:test'; import assert from 'node:assert/strict';
import { SERVICES, CONCEPT_CASES, servicesForCategory, caseById, catalogIntegrity } from '../src/core/catalog.ts';
import { SET77_TENANT, validateTenant } from '../src/tenant/set77.ts';

// — Portados 1:1 de prototype/tests/catalog.test.mjs —
test('catálogo autoral íntegro e segmentado', () => { assert.equal(SERVICES.length, 12); assert.equal(CONCEPT_CASES.length, 3); assert.ok(catalogIntegrity()); assert.equal(servicesForCategory('all').length, 12); assert.equal(servicesForCategory('solar').length, 4); assert.equal(servicesForCategory('future').length, 3); assert.throws(() => servicesForCategory('foobar' as never)); });
test('cases explicitamente ilustrativos com cena do motor', () => { assert.equal(caseById('industrial-roof')!.scene, 'industrial'); assert.equal(caseById('nao-existe'), null); });
test('tenant tem status conceitual e bloqueia dados ao vivo não verificados', () => { assert.equal(validateTenant(SET77_TENANT).status, 'concept'); assert.throws(() => validateTenant({ ...SET77_TENANT, featureFlags: { ...SET77_TENANT.featureFlags, liveData: true } })); });

// — Novos V0.4 —
test('todo case é ilustrativo e imagens são renders próprios', () => {
  for (const c of CONCEPT_CASES) { assert.equal(c.status, 'illustrative'); if (c.image) assert.match(c.image.licence, /próprio/i); }
});
test('CRM bloqueado em tenant conceitual; nenhuma marca de prospect como identidade', () => {
  assert.throws(() => validateTenant({ ...SET77_TENANT, featureFlags: { ...SET77_TENANT.featureFlags, crm: true } }));
  const blob = JSON.stringify({ SERVICES, CONCEPT_CASES, SET77_TENANT }).toLowerCase();
  for (const brand of ['pu-kem', 'pukem', 'proccel', 'redux', 'expand energia', 'alterna']) assert.ok(!blob.includes(brand), brand);
});
test('somente serviços com cena 3D implementada são marcados has3d', () => {
  assert.deepEqual(SERVICES.filter((s) => s.has3d).map((s) => s.id), ['commercial']);
});
