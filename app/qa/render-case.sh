#!/usr/bin/env bash
# Render próprio do case industrial (portfólio). Requer `npm run dev` em :5173.
set -euo pipefail
mkdir -p qa/.renders
node qa/render-shot.cjs qa/.renders/case-industrial.png "hour=17.2&cam=-58,24,48,-4,6,-8&fov=30" 1200 900
python3 -c "from PIL import Image; Image.open('qa/.renders/case-industrial.png').convert('RGB').save('public/renders/case-industrial.webp','WEBP',quality=80,method=6)"
