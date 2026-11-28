# DOMÍNIO ENERGÉTICO | DESEMPENHO + HONESTIDADE TÉCNICA

## Separações obrigatórias
- kWp DC de módulos ≠ kW AC nominal do inversor ≠ kWh produzidos ≠ kWh autoconsumidos ≠ economia na fatura.
- Potência instalada, orientações, perdas, clima, shading, taxa de degradação e perfis de consumo são variáveis diferentes.
- `geração ilustrativa = kWp × HSP × 365 × PR` na V0.1 é **regra didática arbitrária**. Não usar para orçamento ou previsão de Araxá.
- “Produção ao vivo” exige integração real de telemetria com consentimento e identificador de fonte.
- Regulação de GD e SCEE depende de classe/modalidade/tempo/situação; revisão ANEEL por profissional habilitado antes de qualquer promessa financeira. Lei 14.300 e normas complementares estão sujeitas a atualização.

## Especificação de cenas por categoria
1. **Telhado residencial:** telhado coerente com declive, orientação, módulos planos, fixações em cobertura, inversor, quadro e medição representados como diagrama, não desenho de instalação executiva.
2. **Cobertura comercial/industrial:** panos de módulos em telhado amplo, acessos de manutenção e corredores sem afirmar largura normativa universal, pontos de proteção e inversores conforme escopo.
3. **Usina em solo:** fileiras, espaçamento, inclinação/tracker opcional, subestação conceitual, perímetro, vias internas; sem dimensão real se não houver planta.
4. **Carport:** estrutura, módulo em cobertura, veículos em escala, ponto EV opcional; nunca inferir número de vagas ou potência de carregamento.
5. **BESS:** gabinete/container, eletrônica de potência, EMS, BMS e proteções em diagrama educativo; NÃO mostrar projeto de segurança contra incêndio nem comando real.
6. **EV charging:** carro, conector ilustrativo, potência e compatibilidade como dados de catálogo validáveis, não uma instalação técnica garantida.
7. **Agro/irrigação:** instalação rural / bomba / consumo produtivo. Evitar promessa universal de irrigação movida apenas por sol.
8. **Operação/manutenção:** inspeção, lavagem, monitoramento, manutenção preventiva: serviços demonstrativos, não assumidos para prospect.
9. **Híbridos/microgrids:** fontes, baterias, cargas e rede com lógica simplificada e sinalização didática.
10. **Eólica:** referência visual de renováveis, **categoria não central**, não afirmar que a SET77 executa obra de geração eólica.

## Quando existir um cliente de engenharia
Checklist para ativar estimativas reais: coordenadas e consentimento, consumo histórico, tarifa por modalidade, demanda contratada quando aplicável, tipo de conexão, sombras, perdas de projeto, base climática/intervalo, equipamentos, memorial, validação de responsável técnico e declaração de incerteza. CRM só após finalidade, base legal, política e acesso especificados.

## Fontes públicas de partida (verificar atualidade)
ANEEL GD: https://www.gov.br/aneel/pt-br/assuntos/geracao-distribuida
Marco legal: https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14300.htm
PVGIS API: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en
Dados solar INPE: https://labren.ccst.inpe.br/
