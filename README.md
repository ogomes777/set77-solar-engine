# SET77 SOLAR ENGINE™ / Energy Experience | V0.3 Claude Handoff

**Decisão comercial consolidada em 28/11/2026:** construir experiência própria SET77 com todas as categorias representativas de energia/infraestrutura de forma demonstrativa, modular e original, antes de adaptar para prospects de Araxá. Inicialmente não é projeto de PU-KEM, Proccel, Redux ou Expand.

## Comece em 60 segundos
1. Leia `PROMPT_PARA_COLAR_NO_CLAUDE.txt` e `CLAUDE.md`.
2. Abra `prototype/DEMO_ABRIR_NO_NAVEGADOR.html` para visualizar fallback standalone *da versão anterior* ou abra `prototype/V03_ABRIR_DIRETO.html` para a **V0.3 embutida e funcional offline**; também pode servir `prototype/` com `python -m http.server 4173` para o código modular.
3. Dentro de `prototype/`: `node --test tests/*.test.mjs`.
4. Leia `docs/delivery/REFERENCE_COVERAGE_V03.md` e `docs/delivery/EXECUTION_QUEUE_V03.md`.
5. Envie toda a pasta V0.3 ao Claude Code; para upload rápido utilize LITE, para inspecionar vídeos MP4 originais utilize FULL.

## Conteúdo
- `prototype/`: demo local ESM e CSS com Canvas 2.5D, navegação por instalações, luz, slider de capacidade, energia por dentro, serviço/case cards interativos e briefing exportado localmente. Há também `V03_ABRIR_DIRETO.html` embutido para abrir sem servidor.
- `.claude/agents/`, `.claude/skills/`, `.claude/commands/`: agentes, skills e prompts no formato autodetectável do Claude Code.
- `docs/`: 6 grandes áreas de decisão (visão, engenharia, arquitetura, QA, backlog, comercial, direção de arte).
- `references/visual_audit/`: seis frames por vídeo, contato geral e `manifest.json` com referências. Mídias originais entregues no ZIP separado `SET77_SOLAR_REFERENCIAS_ORIGINAIS.zip` (não publicar).
- `PROMPT_PARA_COLAR_NO_CLAUDE.txt`: texto pronto para iniciar trabalho.
- `assets/3d/`: quatro GLBs procedurais e originais (industrial, residencial, usina e carport) para prototipar; não renderizados no frontend ainda, nem fotorrealistas.

## Versão real
A V0.3 é **handoff premium e protótipo evoluído**, **não** landing 3D final. A base de engenharia numérica é didática, não estimativa local, economia em reais, projeto de engenharia, ART ou oferta de concessionária. Full coverage da referência é requisito de roadmap, não claim de implementação.

## Licenças e privacidade
Vídeos e imagens recebidos servem APENAS para interpretação privada; nunca mover para `prototype/public` nem para produção. Conteúdo técnico necessita fonte e validação profissional. Sem registro/transmissão de dados de visitantes; formulário exporta JSON localmente.
