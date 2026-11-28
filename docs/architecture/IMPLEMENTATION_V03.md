# ARQUITETURA EXECUTÁVEL | Atual e alvo

## Estado atual e preservação
`prototype/`: app standalone ESM sem bundler, com CSS e Canvas 2.5D; motor puro em `src/solar-engine.mjs`. Novo catálogo em `src/catalog.mjs`; identidade em `src/tenant-config.mjs`. **Testes devem passar antes e depois de cada mudança**. Baseline de fallback deve permanecer acessível como feature flag.

## Evolução (não quebra tudo)
- **Fase A:** consolidar tokens, dados, estado, testabilidade e conteúdos do standalone. Capturar screenshot desktop (1440×900) e mobile (390×844), bugs, navegação e console.
- **Fase B:** migrar interface por fatias para Vite + React + TypeScript, se houver tempo e instalação possível. Preservar ESM de matemática como lógica pura testada. Configuração por `tenant.ts`, design tokens, catálogo JSON e schemas de validação.
- **Fase C:** importar R3F/Three.js **somente na experiência** por lazy import + Suspense (ou equivalente), com `Canvas` montado sob ação voluntária/viewport e fallback Canvas 2.5D/poster. Nunca obrigar GPU durante LCP.
- **Fase D:** ingestão de assets GLB licenciados; glTF otimizado e LOD; hotspots 3D que projetam controles HTML acessíveis; câmera por preset; métricas visuais.
- **Fase E:** dados técnicos reais (fonte, data, local, metodologia, responsável) e integração comercial com autenticação e LGPD, após autorização.

## Modelo de produto white-label
`core` mantém lógica e interação; `tenants/set77` contém paleta, logos autorais, copy, cards, serviços e cases; `tenants/{cliente}` somente após contrato/autorização. Modelo de entidades: `BrandConfig`, `Service`, `CaseStudy`, `SceneAsset`, `Hotspot`, `AssumptionSet`, `Estimate`, `LeadDraft`, `Evidence`, `PublishGate`.

### Exemplo
```ts
type EvidenceStatus = 'illustrative'|'client-provided'|'verified';
interface CaseStudy {
  id: string;
  brandId: string;
  title: string;
  status: EvidenceStatus;
  location?: string;
  technology: string[];
  media: {src:string; licence:string; consentRef?:string}[];
  technical?: {capacityKWp?:number; moduleCount?:number; source?:string; verifiedAt?:string};
  sceneId?: string;
}
interface Hotspot {
  id: string;
  nodeId: string;
  name: string;
  body: string;
  accessibilityLabel: string;
  safetyNote?: string;
}
```
Não mostrar campo técnico se `status` for illustrativo e a copy fingir obra real. Modelos devem validar schema, origem e licença.

## Cena 3D padrão
- glTF/GLB, escala em metros; eixo Y para cima, câmera consistente, unidades específicas, geometria nomeada.
- `roof`, `array_01`, `module`, `mounting`, `inverter`, `electrical_cabinet`, `transformer` opcional, `ev_charger` opcional; nunca renderizar cabo CC como se entrasse direto na rede elétrica.
- Estados UI: `idle`, `loading`, `ready`, `fallback`, `error`. Inspecionar peça não altera resultados energéticos sem input apropriado.
- `SunController` representa somente luz visual; estimativa PV separada, sem confundir iluminação artística com série de irradiância.
- Assets: fonte/legal, licença, versão, tamanho, LOD, bounding box, thumbnails, lazy-load, orçamento em bytes.

## Desempenho / inclusão
- LCP <=2,5s, CLS <=0,1, INP <=200ms são **metas a aferir por percentis em dados reais**, nunca resultados declarados antes da medição.
- Budget inicial: JS de rota crítica <= 180 KiB gzip como alvo, imagem hero otimizada <= 350 KiB onde possível, uma cena GLB por demanda, malhas e draw calls medidos, textura 1–2k conforme análise. Esses números são budgets de projeto, não evidência de produção.
- Sem GPU: poster editorial e tabelas/descrições; sem JS: SEO de conteúdo + CTA. Respeitar `prefers-reduced-motion`; tabulação, Escape para modais, aria-live para mudança de número, alvos >=44px.
- Telemetria só com consentimento quando aplicável; sem captura silenciosa de leads.

## Dependências e fontes verificáveis em 28/11/2026
- Vite: https://vite.dev/guide/
- R3F: https://r3f.docs.pmnd.rs/
- Three.js: https://threejs.org/docs/
- PVGIS JRC API 5.3: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en
- ANEEL GD: https://www.gov.br/aneel/pt-br/assuntos/geracao-distribuida
- Lei 14.300/2022: https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14300.htm
- LGPD Lei 13.709/2018: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

Não pin versões de npm sem instalar/testar. Não publicar APIs sensíveis no frontend. PVGIS fornece dados para países aplicáveis (ver cobertura/dataset); o endpoint precisa de cache, política de uso e geocoordenadas autorizadas se forem pessoais.
