# SET77 SOLAR ENGINE™ | CONTINUIDADE V0.4 — DIREÇÃO CINEMATOGRÁFICA

**Pacote de direção, execução e habilidades para o repositório JÁ EXISTENTE. Não é uma nova aplicação.**
Data da curadoria: 28/11/2026. Objetivo: transição do protótipo funcional V0.4 para experiência editorial cinematográfica de alto padrão, sem perder os recursos implementados.

## O que contém
- Prompt mestre pronto para a sessão atual do Claude Code;
- 19 documentos de direção, arquitetura, fonte, storyboard, copy, engenharia, QA, comercial e execução;
- 16 agentes especializados e 18 skills de Claude Code, com instruções de handoff e entregáveis;
- 6 comandos operacionais;
- inventário das 14 referências de vídeo e 12 imagens + três screenshots atuais de Claude;
- versão FULL inclui mídias originais em PRIVATE_REFERENCES; versão LITE inclui os três screenshots atuais e os índices das referências anteriores.

## COMO USAR NO REPOSITÓRIO `ogomes777/set77-solar-engine`
1. Extraia o ZIP e adicione **o conteúdo desta pasta** à raiz do repositório atual (não apague nada existente).
2. Não substitua `app/`, `prototype/`, `CLAUDE.md`, `.gitignore`, `package.json` ou `docs/` existente: este pacote só adiciona arquivos novos.
3. O conteúdo `.claude/agents/`, `.claude/skills/`, `.claude/commands/` usa nomes novos `set77-*` para evitar colisões. Os `.md` não tornam um agente automaticamente executado; orquestre explicitamente quando for útil.
4. Leia `docs/v04/00_ESTADO_E_ORDEM.md` e cole `PROMPT_MESTRE_PARA_CLAUDE.txt` na conversa atual do Claude.
5. O Claude deve executar o projeto existente em `app/`, validar os 19 testes alegados no README e o resultado visual, identificar a branch/HEAD de fato antes de editar. Não assumir que o número de testes não mudou.
6. Se houver conflito de arquivos, **não sobrescreva**; faça diff e integração consciente.

### Privacidade e direitos
As referências privadas são somente para análise; os vídeos/prints/fotos de terceiros nunca devem ser publicados, usados em produção, copiados no visual ou comitados. Os três screenshots de QA do usuário também ficam fora de commit. A pasta `PRIVATE_REFERENCES` possui `.gitignore` local e deve permanecer ignorada pelo repositório. Não adicionar segredo ou token ao ZIP.

### Escopo honesto
Não incluímos código de outras empresas nem alegamos que o site de produção foi auditado quadro a quadro. Verificamos README e arquivos de GitHub dos projetos de referência; as URLs web públicas citadas não foram renderizadas nesta sessão. Os registros da memória histórica estão marcados como tal. Este pacote é instrução executável, não resultado visual entregue.
