# SET77 SOLAR — CINEMATIC NETWORK V0.7

## Evidência de origem
Fontes privadas analisadas em 28/11/2026:
- 18.17.18.mp4 (15,36s): cena residencial → revelação aérea da cidade, iluminação em rede e avanço pela malha; a luz domina o enquadramento progressivamente.
- 18.17.42.mp4 (11,63s): travessia da galeria circular, dois fios de luz, partículas suspensas e tipografia fixa sobre a perspectiva. A câmera segue o eixo central.
- 18.18.26.mp4 (25,13s): progressão do foco de luz pela cidade, mapa pulsante, aproximações e movimento reagente ao cursor.

As gravações são capturas de tela e não autorizam extração de código/assets Giallo. A implementação foi escrita do zero sobre o motor SET77 V0.6.

## Intervenção executada
- src/experience/network-effects.ts: envelopes puros, reversíveis pelo scroll, micro-inércia contida.
- src/scene/cinematic-network.ts: estrutura original de anéis discretos, filamentos e partículas durante a viagem na rede; malha de ruas que acende por bairro; três ondas mais uma onda final; halo responsivo em coordenadas 3D.
- stage.ts: integra vida e ponteiro ao runtime Three.js sem segunda renderização/canvas.
- ui/film.ts: controla tudo com T do FilmDirector e aplica micro-inércia na tomada de estrada.
- tests/network-effects.test.ts: verificações do tempo, progressão e reversibilidade.

## Direção de arte
Evitar amarelo fluorescente integral. Manter o verde-celadon do Solar e materiais arquitetônicos. O efeito é uma camada de narrativa energética, não uma afirmação física de transmissão/compensação. Sem novos botões, sem seções adicionais nem cópia de textos Giallo.

## Limites desta iteração
Esta V0.7 inclui uma primeira passagem 3D original e um clímax urbano com input. **Não** é reconstrução integral do túnel Giallo nem reprodução exata dos seus movimentos. O estado da aplicação depende do QA de build, testes e deploy. Necessário testar em GPU real e ajustar a densidade de partículas para celulares físicos.
