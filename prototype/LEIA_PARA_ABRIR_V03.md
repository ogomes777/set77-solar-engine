# Abrir a V0.3 (não confundir com HTML standalone legado)
O arquivo `DEMO_ABRIR_NO_NAVEGADOR.html` é uma captura single-file da V0.1, preservada como referência de regressão. Para visualizar as novas seções da V0.3, iniciar um servidor estático na pasta `prototype/`:
```sh
python -m http.server 4173
```
Acessar http://localhost:4173 e executar `node --test tests/*.test.mjs`. `index.html` carrega os scripts ESM `src/app.mjs`, `catalog.mjs` etc.
