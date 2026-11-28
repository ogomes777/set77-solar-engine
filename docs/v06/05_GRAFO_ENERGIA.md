# GRAFO TÉCNICO DE ENERGIA | CC / CA / REDE

## Correção técnica obrigatória
Falar em ‘energia passando por fio’ é uma licença visual. Fisicamente a energia elétrica não é uma bolinha luminosa saindo de um galpão e alimentando uma cidade específica. Esta é uma visualização pedagógica de geração e contribuição à rede. Rotular discretamente quando necessário.

Cadeia conceitual:
**Irradiação -> célula FV -> CC strings -> proteções/seccionamento CC -> inversor -> CA -> quadro geral/proteções -> medição/ponto de conexão -> rede distribuidora AC -> alimentadores/transformadores -> cargas locais.**
Nem toda instalação usa string box isolada nem mesmo topologia; adaptar a equipamento real conforme projeto. Se geração for superior ao consumo instantâneo, pode haver exportação de excedente sob condições regulatórias. A rede é bidirecional e mistura múltiplas fontes.

## Modelo grafo
Tipos: node `pv_array|dc_combiner|dc_disconnect|inverter|ac_panel|meter|transformer|feeder|branch|load|storage|ev`; edge `dc|ac_lv|ac_mv|conceptual`. Cada edge possui curva geométrica, comprimento, sentidos permitidos, id do trecho, nós terminal de origem/destino e visibilidade por beat. Indicar armazenamento somente quando presente ou como modalidade ilustrativa.

Regras:
1. Curvas adjacentes compartilham o MESMO ponto terminal (`start`/`end`), não valores duplicados aproximados.
2. O deslocamento do pulso usa distância normalizada ou arc length, sem salto de `0.99 → 0.0` aparente na junção.
3. O pulso não atravessa cabo/parede fisicamente inexistente. Se rotas ocultas, mostrar corte/raio-X apenas com intenção explícita.
4. Mudança de CC para CA acontece no inversor, com cor/lógica coerentes; a rede depois do transformador sempre representada como CA.
5. A partir de dois postes à frente, a rota deve continuar por múltiplas zonas, representada por spline de trânsito e nós/repeaters locais.
6. Em cidade, bairro pode acender por animação conceitual local de carga/estado, sem afirmar causalidade elétrica exclusiva.
7. Com dia/noite, geração FV à noite tende a nula; iluminação urbana noturna pode ser alimentada pela rede ou por armazenamento previamente carregado.

## Ligação visual entre zonas
industrial: módulo -> string -> conversor -> AC metering. corridor: feeder -> poste A -> B -> C -> ... -> edge city-input. city: substation/feeder -> 12 a 40 blocos visuais -> subnós house/stadium. corridor2: rede rural -> agro ingress. Não interligar DC da usina ao poste urbano.

## QA
- grafo conectado dentro de cada narrativa, sem endpoints órfãos (exceto cargas/terminais);
- verificar continuidade por distâncias <= epsilon entre tangentes de curvas, sem teleporte visual;
- percurso forward/reverse determinístico e reprodutível;
- sem vazamento de partículas fora do tubo durante curvas;
- todos os postes pertinentes percorridos até a cidade;
- `flowOn` manual nunca único caminho de ativação;
- legendas curtas CC/CA tecnicamente corretas, nada de promessa de geração noturna.
