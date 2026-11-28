---
name: qa_release_gate
description: Quality gate — procedimento repetível para o projeto SET77 SOLAR.
---
# Quality gate
## Quando usar
Quando a tarefa envolver quality gate.

## Procedimento
1. Leia `../../AGENTS.md` e o escopo aplicável.
2. Confirme arquivos, dados e estado real; nunca suponha que a tarefa anterior foi implementada.
3. Rode testes unitários, smoke de interações, keyboard nav, links, responsiveness, console, captura desktop/mobile e revisão de claims.
4. Registre teste/evidência, limites, responsável por revisão e estado real.

## Entregável
Checklist aprovação e rollback, status com evidência.

## Aceite
Proibido deploy se falhar funcionalidade principal/segurança.
