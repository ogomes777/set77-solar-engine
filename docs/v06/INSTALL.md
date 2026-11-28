# INSTALAÇÃO NO CLAUDE CODE
O ZIP é um **pacote de continuidade** para acompanhar o repositório já aberto e não deve substituir o app. Recomenda-se upload do ZIP diretamente ao Claude Code; peça para extrair em diretório temporário e copiar os **novos** arquivos `.claude/agents/solar-v06-*`, `.claude/skills/solar-v06-*`, `.claude/commands/solar-v06-*`, `.claude/rules/solar-v06-*` e `docs/v06/*` em merge consciente.

Não sobrescrever `CLAUDE.md`/`app/`. Este pacote contém `CLAUDE_V06_ADDENDUM.md`, e o Claude deverá integrar sua diretriz ao contrato atual após conferir conflitos. Armazenar originais em pasta ignorada pelo Git.

`python scripts/merge_to_repo.py /CAMINHO/SET77_REPO` funciona por padrão em `--dry-run` e copia somente arquivos novos com `--apply`, sem sobrescrever; conflitantes serão sinalizados. Esse script não altera o código da aplicação e não mexe nas versões de libs.
