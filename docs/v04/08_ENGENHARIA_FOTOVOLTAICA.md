# 08 | CONTRATO DE ENGENHARIA E DADOS

## Distinções obrigatórias
- `kW/kWp`: potência instantânea nominal/pico; `kWh/MWh`: energia em um período. NUNCA exibir '280 kWp gerados hoje'.
- Fluxo conceitual em sistema on-grid: módulo fotovoltaico gera CC → strings e proteção CC (conforme projeto) → inversor → CA → cargas/local, medição e eventualmente rede. É uma representação educativa, NÃO unifilar executivo.
- Baterias/BESS: arquitetura distinta com BMS, PCS/inversor e proteções; não fingir que toda instalação possui armazenamento.
- Dia/noite cenográfico: à noite não há geração fotovoltaica solar; não insinuar geração direta noturna nem economia determinada só pelo sol gráfico.
- Irradiação, perdas, inclinação, orientação, clima, sombreamento, PR, equipamentos, tarifas e normas variam conforme localização. Estimativa comercial precisa de premissas e revisão profissional.
- Economia e payback exigem dados de consumo, tarifas e encargos concretos; não inventar percentuais.
- Carport, EV, agronegócio, microrede, usinas e O&M podem ser demonstrados como POSSIBILIDADES SET77; nunca atribuí-los a PU-KEM/Proccel/Redux/Expand sem confirmação.

## Checklist de apresentação
Potência e energia com unidade; tipo de projeto; geografia conhecida; hipótese/método; carimbo `demonstração ilustrativa` nos números; ao selecionar cenário, o resumo acompanha os parâmetros; exportação local sem transmissão indevida de PII.

## Bloqueios
Nada de dashboard 'ao vivo' sem fonte de dados; ART, memorial elétrico, homologação ou dimensionamento executivo sem responsável técnico. Não atribuir a empresa obras/projetos sem autorização para usar material.
