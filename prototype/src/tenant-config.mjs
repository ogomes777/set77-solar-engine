/** Config de produto sem vínculos externos. Sem coleta de dados. */
export const DEFAULT_TENANT=Object.freeze({
 id:'set77', brand:'SET77 SOLAR ENGINE',owner:'SET77 Labs',status:'concept',
 headline:'Energia que você pode explorar.',
 note:'Conceito autoral SET77 Labs. Cases e serviços apresentados como possibilidades demonstrativas.',
 featureFlags:Object.freeze({cases:true,catalog:true,solar3d:false,crm:false,liveData:false})
});
export function validateTenant(t){
 if(!t || typeof t.id!=='string'||!/^[a-z][a-z0-9-]{1,31}$/.test(t.id))throw Error('Tenant id inválido');
 for(const k of ['brand','owner','status'])if(typeof t[k]!=='string'||!t[k].trim())throw Error(`Tenant sem ${k}`);
 if(t.featureFlags?.liveData && t.status!=='verified')throw Error('Não habilitar dados ao vivo sem tenant verificado');
 return t;
}
