# 01 | ANÁLISE DOS PRINTS DO SOLAR V0.4

**Evidência:** `PRIVATE_REFERENCES/current_solar_screenshots/image(3).png`, `image(4).png`, `image(5).png`. As três imagens são capturas da interface do Claude contendo screenshots da aplicação, não a aplicação executável; leve isso em conta para precisão.

## Avanços que NÃO devemos perder
- Abertura com ambiente ao pôr do sol, tipografia legível e instalação fotovoltaica como objeto central.
- Modelo industrial com módulos, estruturas, área externa e hotspot.
- Vista noturna e componentes elétricos com ligação didática.
- Projeto já tem controle de horário, cenas e geração de briefing ilustrativo.
- Existem evidências preliminares de desktop e mobile.

## Defeitos do acabamento atual a atacar
1. **Maquete/game-like**: árvores esféricas, geometria dura, asfalto, módulos e luz sem microtextura. Intenção arquitetônica ainda mais próxima de simulação didática que da fotografia de cinema.
2. **Cena enjaulada em painel**: grande canvas dentro de molduras com header e rodapé internos. O mundo 3D deve ocupar a tela quando for protagonista, não parecer um widget.
3. **UI demais para a situação**: filtros inferiores, barras de fase, horários, categorias e controles disputam atenção com a instalação. Deixar no máximo uma ação primária por viewport e camadas técnicas apenas na interação.
4. **Rupturas entre estados**: imagens de hero/exploração/noite/cutaway/configuração aparecem como blocos separados nas capturas. Exigir prova de passagem por movimento de câmera, continuidade de luz e mesmo objeto.
5. **Copy ornamental**: pequenos rótulos, números e chips podem virar poluição visual. Cada texto deve responder a uma pergunta real; manter hero com H1 forte e uma frase útil curta.
6. **Layout responsivo**: mobile conserva a maquete, mas a interface ocupa área perceptível; priorizar corte cinematográfico adaptado, segurança tipográfica e controle compacto sob demanda.
7. **Contraste de materiais**: verde escuro + lima funciona como assinatura inicial, porém excesso de caixas do mesmo verde torna a interface pesada. Use espaço negativo e cinematografia em vez de bordas.

## Falsos reparos (PROIBIDOS)
- Trocar maquete por vídeo de stock genérico sem direito de uso e considerar resolvido.
- Colocar blur/bloom/glow para mascarar modelagem fraca.
- Aumentar número de animações ou instalar três bibliotecas concorrentes.
- Remover acessibilidade ou legenda técnica para parecer minimalista.
- Trocar TODO o aplicativo por template visual, perder configurador/testes.

## Saída exigida do Claude
Tabela screenshot anterior → componente e CSS → decisão de troca → novo screenshot → teste → estado; anexar visual evidence nomeada e manter link reproduzível para branch.
