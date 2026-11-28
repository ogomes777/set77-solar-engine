# SET77 SOLAR ENGINE™ | INSTRUÇÕES DE REPOSITÓRIO | 28/11/2026

## Missão e prioridade
Você está continuando uma plataforma demonstrativa autoral da SET77 Labs. **Não é projeto contratado de nenhuma integradora solar**. O produto deve apresentar aplicações solares/infraestrutura com padrão editorial premium, 3D progressivo, explicação técnica verificável e conversão comercial. Primeira demo é SET77, não PU-KEM. A adaptação para prospects vem após o showpiece neutro.

## Estado real (NÃO CONFUNDIR)
- `prototype/` é a ÚNICA demo funcional inicial: HTML, CSS, JS e Canvas ilustrativo 2.5D. Reutilize a lógica e navegação, **não aceite seu visual atual como meta final**.
- `references/visual_audit/` contém um índice visual de 14 vídeos e 12 imagens do usuário. Pacote FULL tem `references/private_originals/`, LITE não. As referências são **privadas**, sem direito presumido de redistribuir ou colocar em `public/`.
- WebGL real, assets GLB de qualidade, cases comerciais reais, simulação financeira validada, telemetria, CRM e deploy **ainda não estão implementados**.
- `docs/delivery/REFERENCE_COVERAGE_V03.md` liga toda referência a backlog e evidência. `docs/delivery/ACCEPTANCE_GATES_V03.md` descreve provas esperadas.

## Comandos iniciais
1. Leia `docs/START_CLAUDE_HERE.md`, `docs/delivery/REFERENCE_COVERAGE_V03.md`, `docs/creative/EXPERIENCE_DIRECTOR_V03.md`, `docs/architecture/IMPLEMENTATION_V03.md`, `docs/delivery/EXECUTION_QUEUE_V03.md`.
2. Vá a `prototype/`; rode `node --test tests/*.test.mjs`; suba com `python -m http.server 4173` ou servidor equivalente; inspecione em Chromium desktop e mobile.
3. Preserve a versão em git ANTES de mexer. Não assuma deploy, GitHub ou acesso externo.
4. Trabalhe na fila P0; entregue mudanças executadas, testes, screenshots e limitações, não textos triunfalistas.

## Regras inegociáveis
- Reporte `feito`, `parcial`, `planejado`, `bloqueado` com evidência.
- Nunca invente cases, clientes, economias, faturamento, produtos, certificações, dimensões, homologações ou resultados energéticos. Dados exemplificativos devem estar identificados junto dos números.
- Nunca declare “100% igual” nem copie visual, logotipo, código ou mídia de terceiros. Extraia princípios UX e crie linguagem autoral.
- Antes de cada nova cena, especifique topologia, proporções, equipamentos, conexões, câmera, iluminação, hotspot, LOD e fallback. PV engineer valida representações técnicas.
- Mobile-first, teclado, preferência por redução de movimento, alternativas sem GPU, sem scrolljacking e sem CTAs ocultos.
- Não desenvolva 12 seções genéricas enquanto a jornada principal está fraca: HERO → SHOWCASE → EXPLORER → CONFIGURATOR → CONVERSÃO.
- Não envie dados pessoais sem backend, controles LGPD e autorização.
- Sem commits/deploy sem acesso e sem afirmação falsa sobre testes não rodados.
- Máximo 3 prioridades simultâneas. Atualize `logs/LOGBOOK.md` com decisões, evidências, riscos e próximo passo.

## Skills e agentes
Agentes: `.claude/agents/`. Skills: `.claude/skills/`; comandos: `.claude/commands/`. Eles são instruções, **não prova de execução e nem funcionalidades por si só**. Use por necessidade e reporte evidência.

## Critério de primeira entrega do Claude
Produza um MVP revisado com (A) shell visual impecável e responsivo, (B) um showcase espacial navegável ou fallback demonstrável com hotspots, (C) configurador com estado consistente, (D) inventário de referências atualizado. Não destrua os testes do simulador didático. Sem fingir 3D se não houver WebGL real.
