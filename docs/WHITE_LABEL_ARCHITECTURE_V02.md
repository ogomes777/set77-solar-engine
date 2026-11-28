> **HISTÓRICO V0.2 — ATENÇÃO: plano de abordagem PU-KEM primeiro foi SUPERADO pela decisão V0.3 de construir a experiência SET77 completa primeiro. Leia `CLAUDE.md` e `docs/START_CLAUDE_HERE.md`.**

# ARQUITETURA PARA DEMO MULTIMARCA — V0.2

**Princípio:** Uma base tecnológica; N instâncias com conteúdo autêntico; zero alegação enganosa. Não equivale a alterar apenas a logo.

```text
SET77 SOLAR ENGINE (reutilizável)
├── Design System: motion, layouts, tipografia e estados
├── Narrative Engine: hero, scroll, capítulos, transições
├── Spatial Engine: R3F / WebGL + GLB, LOD, fallback 2D
├── Product Explorer: subsistemas e pontos clicáveis
├── Portfolio Engine: casos tipados, mídia, escala, créditos
├── Estimation Engine: modelo didático vs. validado isolados
├── Conversion Engine: briefing, CTA, consentimento, CRM adapter
└── Quality: mobile, acessibilidade, testes, segurança, observabilidade
         |
         +--> /demo/set77-energy-lab (marca própria / catálogo amplo)
         +--> /pitch/pu-kem (conceito independente, conteúdo comprovado)
         +--> /pitch/proccel (outra composição e serviços reais)
         +--> /pitch/redux (outra composição)
```

## Contratos de configuração, não implementação concluída

```ts
// Modelo-alvo esquemático. Não representa código já implementado.
type DemoConfig = {
  id: string;
  mode: 'independent-lab' | 'unofficial-pitch' | 'contracted-client';
  brand: { name: string; palette: string[]; type: string[]; logoLicense?: string };
  hero: { mediaAssetId: string; headline: string; description: string };
  services: Array<{ id: string; title: string; evidenceUrl?: string; confirmed: boolean }>;
  cases: Array<{
    id: string; title: string; location?: string; capacityKwp?: number;
    sourceUrl: string; lastVerified: string; mediaLicense?: string;
    engineeringClaimsVerified: boolean;
  }>;
  techModules: Array<{ id: string; mode: 'service' | 'capability-preview' }>;
  contact: { ctaLabel: string; target: string; consentRequired: boolean };
  disclosure: { message: string; visible: boolean };
};
```

## Reutilização sem mentira comercial
- **Conteúdo variável:** marca, logo autorizado, fontes, paleta, textos, imagens, mapa, setores, cases, métricas, CTA, contatos, parâmetros e prestação de serviços.
- **Motor compartilhado:** efeitos, 3D, configurador, estrutura de portfólio, formulários, animação e testes.
- **Ajustes inevitáveis por cliente:** narrativa, provas, hierarquia de serviços, caso herói, performance dos assets, validação regulatória, direitos e integrações.
- A ideia de 80% motor compartilhado / 20% adaptação é **meta de arquitetura**, não métrica comprovada.

## Separação editorial obrigatória
Se cliente não oferece carregadores elétricos, esse módulo só pode aparecer em `SET77 Energy Lab`, não em sua lista de serviços. Se a instalação é representativa, rotular como `visualização conceitual`; se baseada em obra real, crédito e uso autorizado. Não usar dados de retorno econômico como se fossem orçamento vinculante.

## Gates de qualidade almejados
- LCP alvo <= 2,5 s, INP <= 200 ms, CLS <= 0,1 em avaliações reais, não alegar atingidos sem medir.
- 3D opcional e lazy; fallback de imagem estática ou 2D funcional.
- Sem auto-play sonoro, controles de movimento reduzido, teclado, contraste e labels acessíveis.
- Nenhum copy de case ou claim numérico sem fonte datada.
- Toda versão cliente mantém `contracts/`, `sources/`, `licenses/` e `qa/` por prospect.
