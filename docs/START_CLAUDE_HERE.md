# INÍCIO IMEDIATO | Claude Code

**PRODUTO DECIDIDO:** SET77 SOLAR ENGINE™, própria marca, todas as categorias da vitrine em modo demonstrativo, modular e reutilizável. Depois do primeiro showpiece, proposta personalizada para PU-KEM / Proccel / Redux, sem insinuar parceria antes de acordo.

## Ordem obrigatória de leitura
1. `CLAUDE.md`
2. `docs/delivery/REFERENCE_COVERAGE_V03.md`
3. `docs/creative/EXPERIENCE_DIRECTOR_V03.md`
4. `docs/architecture/IMPLEMENTATION_V03.md`
5. `docs/delivery/EXECUTION_QUEUE_V03.md`
6. `docs/engineering/SOLAR_DOMAIN_V03.md`
7. `docs/delivery/ACCEPTANCE_GATES_V03.md`

## Primeira sequência de comandos no terminal
```bash
cd prototype
node --test tests/*.test.mjs
python -m http.server 4173
# Abrir http://localhost:4173 em desktop e mobile em navegador real
```

## Decisão de arquitetura
**MANTER lógica/estrutura do protótipo como baseline, NÃO manter seu acabamento como objetivo final.** Reaproveitar motor de configurações e o modelo 2.5D como fallback. Evoluir para React + TypeScript + R3F em uma migração controlada apenas quando houver asset ou cena WebGL que justifique. Sem migrar só pelo nome da biblioteca.

## O que fazer AGORA (exatamente 3 tarefas)
P0-01: instrumentar QA, capturas, console e baseline de FPS/memória onde possível; corrigir bugs identificados.
P0-02: desenhar e implementar hero técnico e um cenário 3D *real* com plano de fallback, não mero protótipo de órbita.
P0-03: conectar showcase de cases demonstrativos, menu de serviços e configurador sem dados ou marcas de empresas reais.

## Entregável por sessão
- Mudanças no código e arquivos.
- Comandos realmente executados e testes obtidos.
- Print/preview verificável com caminho.
- Referências V01...V14/I01...I12 atendidas/parciais/pendentes.
- 1 próximo passo e bloqueios concretos.
