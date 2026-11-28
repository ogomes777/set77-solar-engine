# Engenharia solar / glossário e travas
**Este documento orienta interfaces, não habilita execução elétrica ou assinatura técnica.**

- **Irradiância (W/m²)** é potência solar instantânea por área; **irradiação (kWh/m²)** é energia incidente acumulada por área e período.
- **kWp** é potência de pico DC nominal do arranjo em condições padronizadas; **kW** é potência, **kWh** é energia.
- **HSP** traduz irradiação diária em horas equivalentes sob irradiância de referência. Varia por coordenada, orientação, inclinação, sombra e mês.
- **PR (performance ratio)** resume perdas globais em aproximações. Em projeto real tratar perdas separadas (temperatura, sujeira, cabos, mismatch, inversor, disponibilidade, clipping, degradação).
- **DC vs AC**: dimensionamento real depende do inversor, strings, tensão/corrente em extremos térmicos, proteções, aterramento e requisitos da concessionária.
- **Autoconsumo** não implica conta zerada; faturamento e crédito dependem da modalidade regulatória, componentes tarifários, demanda, regime de conexão e datas.
- **Carport**: demanda verificar estrutura, vento, circulação, drenagem, altura livre, segurança, fundações e recarga EV separadamente.
- **BESS**: armazenagem com potência (kW), energia (kWh), SOC, degradação, segurança contra incêndio, redundâncias e controles; não fingir autonomia.
- **Usina**: distinguir geração distribuída de geração centralizada/utility scale, outorgas e estudos de conexão. Modelo de linhas, subestação e transformador precisa ser coerente.
- **HSP + PR atual do protótipo**: 4,7 h/dia e 78% são valores arbitrários de demonstração. `E_ano = potência_kWp * HSP * 365 * PR` é aproximação didática; não substitui simulação horária/mensal baseada em clima.

## Gates para dados reais
Solicitar: cidade/coordenadas, histórico de 12 contas e tarifas, perfil de carga, matrícula/condições de instalação, fotos/planta, orientação/azimute, inclinação, sombras, equipamentos propostos, distribuidora/modalidade, custos e regime fiscal. Gerar cenário P10/P50/P90 ou faixa com metodologia documentada, quando justificado.

## Fontes científicas e ferramentas
- INPE/LABREN, Atlas Brasileiro de Energia Solar (2017): https://labren.ccst.inpe.br/atlas_2017.html — ver termos de uso para comercialização de dataset.
- CRESESB SunData: https://www.cresesb.cepel.br/ — apoio a avaliação de potencial solar.
- JRC/PVGIS: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis_en — documentação/API e condições.
- NLR PVWatts: https://developer.nlr.gov/docs/solar/pvwatts/v8/ — estimativa com entradas e limitações.
