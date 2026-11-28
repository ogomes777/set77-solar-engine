#!/usr/bin/env bash
# Regera os renders próprios (hero/poster/case) a partir da cena procedural. Requer `npm run dev` ativo em :5173.
# Saída PNG em $1 (padrão ./qa/.renders); converta para WebP com o bloco Python no final.
set -euo pipefail
OUT=${1:-./qa/.renders}; mkdir -p "$OUT"
HC="40,9,95,-20,9,-10"; PC="18,15,112,-14,9,-8"
for ph in "dusk:17.6" "night:19.6" "day:12"; do n=${ph%%:*}; h=${ph##*:}
  node qa/render-shot.cjs "$OUT/hero-$n-2400.png" "hour=$h&cam=$HC" 2400 1350
  node qa/render-shot.cjs "$OUT/hero-$n-portrait.png" "hour=$h&cam=$PC" 900 1500
done
node qa/render-shot.cjs "$OUT/explorer-poster.png" "hour=16.5&view=overview" 1600 900
node qa/render-shot.cjs "$OUT/case-industrial.png" "hour=17.3&cam=-58,30,52,-6,7,-8" 1200 900
python3 - "$OUT" <<'PY'
import sys; from PIL import Image
o=sys.argv[1]; d='public/renders/'
for n in ['dusk','night','day']:
    im=Image.open(f'{o}/hero-{n}-2400.png').convert('RGB'); im.save(d+f'hero-{n}-2400.webp','WEBP',quality=78,method=6)
    im.resize((1600,900),Image.LANCZOS).save(d+f'hero-{n}-1600.webp','WEBP',quality=80,method=6)
    Image.open(f'{o}/hero-{n}-portrait.png').convert('RGB').save(d+f'hero-{n}-portrait.webp','WEBP',quality=80,method=6)
Image.open(f'{o}/explorer-poster.png').convert('RGB').save(d+'explorer-poster-1600.webp','WEBP',quality=80,method=6)
Image.open(f'{o}/case-industrial.png').convert('RGB').save(d+'case-industrial.webp','WEBP',quality=80,method=6)
PY
