# Smoke UI com Chromium | V0.3 | 28/11/2026

Script Playwright carregou **HTML standalone embutido via `page.set_content`** para contornar bloqueio administrativo de loopback HTTP no navegador. Isso valida interações de JS/CSS efetivamente executadas em Chromium, mas NÃO substitui teste de network/ESM de produção.

- Desktop 1440×900: 12 serviços; filtrar `future` retorna 3; modal `<dialog>` abre; botão de explorar seleciona modo industrial; alterar luz para 18:00 e potência muda estado e métrica. Erros JS: zero. Sem overflow horizontal.
- Mobile 390×844: mesma sequência; menu mostra `aria-expanded=true`; erros JS: zero. Sem overflow horizontal.
- Evidências: `qa_evidence/browser_smoke.json`, prints `desktop_true_hero.png`, `mobile_true_hero.png`, `desktop_atlas.png`, `mobile_atlas.png`, `desktop_cases.png`, `mobile_cases.png`.
- Testes ESM puros: 7/7 aprovados (`logs/V03_UNIT_TEST_RESULTS.txt`).
- Ainda não testado: Lighthouse com rede real, hardware GPU, reader de tela, dados de campo, Safari/iOS, Edge/Firefox, geração dinâmica GLB.

Conclusão: *handoff testado parcialmente*, NÃO produção validada.
