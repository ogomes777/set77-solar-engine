# Arquitetura técnica / V0.1 e target

## Implementado
`prototype/index.html` → `src/styles.css` → `src/app.mjs` → `src/solar-engine.mjs`.

- `app.mjs` contém UI/estado, renderização Canvas 2D isométrica e handlers DOM.
- `solar-engine.mjs` é módulo puro de cálculo simples para testes unitários.
- A única saída de dados pessoais é download local JSON; nenhum servidor ou storage.
- Sem integrações e sem autenticação.

## Arquitetura alvo (planejada, não executada)
```
Next.js + TypeScript
├── App Router / SSR (editorial, SEO, acessibilidade)
├── Content schema (cliente, licenças, obras, metadados)
├── Configurator UI (escolha tipo, tamanho, área, restrições)
├── R3F/Three.js (3D opcional com lazy-load)
│   ├── Building / roof / ground assets GLB com LOD
│   ├── PV modules, inverter, transformer, EV chargers
│   └── Pickers, hotspots, section planes e X-ray didático
├── Solar Estimation service (PVGIS/INPE validado)
├── Proposal/CRM adapter (auth, consent, audit logs)
└── Monitoring adapter (somente cliente aprovado, read-only)
```

## Sequência por risco
1. Criar Design System e modelo de dados imutável com schema.
2. Gerar 1 instalação fictícia coerente 3D em GLB, com unidade/escala consistente.
3. Instrumentar render: LOD, lazy load, screenshot fallback e política de reduced motion.
4. Dados solares reais via backend e API licenciada, com cache e logs de fonte/data.
5. Financeiro somente após tarifas/regras validadas com engenheiro e contador/comercial.
6. CRM com consentimento, segurança e observabilidade; QA antes de produção.

## Segregação de responsabilidades
Conteúdo editorial e UX não podem sobrescrever dados de engenharia. Simulador recebe dados assinados/versionados por serviço de estimativa. Identidades reais e cases requerem asset permit + consentimento.
