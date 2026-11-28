# Modelo de dados alvo (proposta)

```ts
type Evidence = { sourceUrl: string; checkedAt: string; license?: string; verifiedBy?: string };
type Project = {
 id: string; ownerCompanyId?: string;
 scope: 'demo'|'lead'|'engineering-review'|'approved';
 location?: { city:string; state:string; lat?:number; lon?:number; evidence?:Evidence };
 siteType: 'roof'|'industrial'|'ground'|'carport';
 components: Equipment[];
 electrical?: { dcKWp:number; acKW?:number; distributionUtility?:string; engineerApprovalId?:string };
 estimation?: { method:string; softwareVersion:string; dataset:string; checkedAt:string; source:Evidence; yearlyKWh:number; monthlyKWh:number[]; uncertainty?:string };
 consent?: { version:string; timestamp:string; purpose:string };
};
type Equipment = {id:string;kind:'pvModule'|'inverter'|'mount'|'battery'|'charger'|'transformer';manufacturer?:string;model?:string;datasheet?:Evidence;geometryUrl?:string};
```

**Não implementado.** Criar schema de validação com Zod e migrations no futuro. Não inferir dados ausentes, não usar números fictícios como fatos de clientes. Todo atributo `engineering-review/approved` exige evidência profissional.
