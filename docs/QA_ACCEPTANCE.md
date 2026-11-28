# Critérios de aceite / não confundir testes locais com produção

## Funcional V0.1
- [x] Quatro modos e default próprio; cada botão atualiza estado e números.
- [x] Slider de potência altera kWp, módulos e kWh/ano.
- [x] Slider de horário altera visualmente iluminação sem adulterar produção anual.
- [x] Fluxo solar com quatro etapas e rótulos.
- [x] Formulário gera JSON local e não envia para servidor.
- [x] `node --test` validou 4 testes do motor em 28/11/2026.
- [ ] Capturas de QA de Chromium mobile/desktop, verificação de browser console e performance em dispositivos reais.

## Performance alvo para produção
- LCP p75 <= 2,5s, CLS <= 0,1 e INP <= 200ms em dados reais de campo.
- Main thread sem loops 3D quando fora de viewport; em dispositivos modestos, usar render responsivo e fallback.
- Medir FPS e memória em aparelhos reais. Não afirmar '60-120FPS' sem telemetria.
- Assets com orçamento de bytes, compressão, CDN, formatos adequados, cache e opção desligar imersão.

## Qualidade 3D futura
- Geometria coerente com dados/plantas e specs aprovadas.
- GLB acessível com fallback para dispositivos incompatíveis.
- Hotspots com foco por teclado, legendas e contraste; drag não é único controle.
- Simulações visuais não mudam estado energético sem evento real/identificado.

## Comercial e segurança
- Identidade da empresa contratante só após acordo.
- Dados de cases e claims com evidência; nenhuma logo falsa.
- Integração de lead com endpoint autenticado/protegido, consentimento e testes.
- Monitoração nunca usar dados de usina sem autorização escrita.
