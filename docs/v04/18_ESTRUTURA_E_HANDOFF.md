# 18 | GUIA DE INTEGRAÇÃO EM CLAUDE CODE

## Em sessão atual
- Upload de `SET77_SOLAR_V04_FULL_REFERENCIAS.zip` permite comparar também todos os MP4 e imagens (pasta privada). Se a sessão antiga já possui as referências, o LITE é suficiente.
- Extraia para uma pasta temporária, **compare** e só depois copie o CONTEÚDO da pasta `SET77_SOLAR_V04_CONTINUITY/` para a raiz do repo. Evite criar `SET77_SOLAR_V04_CONTINUITY/` dentro de `app/`.
- `.claude/agents/set77-*` e `.claude/skills/set77-*` são novos, não conflitam com existentes.
- `CLAUDE_V04_ADDENDUM.md` é contrato de adendo, sem sobrescrever `CLAUDE.md` do repo.
- `PRIVATE_REFERENCES` sempre local e ignorado; este pacote contém `.gitignore` próprio para prevenir commit acidental.

## Check de integridade e arquivos
```bash
find docs/v04 -maxdepth 1 -name '*.md' | sort
git status -sb
cd app && npm test && npm run build
```
Se o ZIP antigo V0.3 foi incluído no repo, não eliminar: manter como baseline. Se a branch atual mudou, manter a branch atual e reconciliar com commits recentes, em vez de checkout destrutivo.

## Sequência
1. Colar prompt mestre.
2. Solicitar screenshots comparativos.
3. Aprovar visualização da primeira cena antes de ampliar.
4. Depois exigir três ações técnicas P0.
