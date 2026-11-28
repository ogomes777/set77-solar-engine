/**
 * Identidade do tenant SET77 (white-label). Outras marcas entram como novos arquivos em src/tenant/
 * SOMENTE após contrato/autorização — nunca PU-KEM/Proccel/Redux como identidade pública sem acordo.
 * PORTADO e expandido de prototype/src/tenant-config.mjs.
 */
export interface Tenant {
  id: string; brand: string; owner: string; status: 'concept' | 'verified';
  headline: string; note: string;
  contact: { label: string };
  featureFlags: { cases: boolean; catalog: boolean; solar3d: boolean; crm: boolean; liveData: boolean };
}
export const SET77_TENANT: Tenant = Object.freeze({
  id: 'set77', brand: 'SET77 SOLAR ENGINE', owner: 'SET77 Labs', status: 'concept',
  headline: 'Energia que você pode explorar.',
  note: 'Conceito autoral SET77 Labs. Cases e serviços apresentados como possibilidades demonstrativas.',
  contact: { label: 'SET77 Labs' },
  featureFlags: Object.freeze({ cases: true, catalog: true, solar3d: true, crm: false, liveData: false }),
}) as Tenant;

export function validateTenant(t: Tenant): Tenant {
  if (!t || typeof t.id !== 'string' || !/^[a-z][a-z0-9-]{1,31}$/.test(t.id)) throw Error('Tenant id inválido');
  for (const k of ['brand', 'owner', 'status'] as const) if (typeof t[k] !== 'string' || !t[k].trim()) throw Error(`Tenant sem ${k}`);
  if (t.featureFlags?.liveData && t.status !== 'verified') throw Error('Não habilitar dados ao vivo sem tenant verificado');
  if (t.featureFlags?.crm && t.status !== 'verified') throw Error('Não habilitar CRM sem tenant verificado e base legal LGPD');
  return t;
}
