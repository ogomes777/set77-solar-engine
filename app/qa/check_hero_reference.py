#!/usr/bin/env python3
"""Compare an ACTUAL WebGL screenshot against SET77's approved visual color targets.

Capture a full-browser-viewport screenshot at the approved act-0 frame,
without browser chrome, after fonts load. This script never renders an image
on the website and does not touch the production build.
Requires: pip install pillow
Usage: python qa/check_hero_reference.py ./hero-capture.png
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageStat

spec = json.loads(Path(__file__).with_name('hero-reference-standard.json').read_text(encoding='utf-8'))
if len(sys.argv) != 2:
    raise SystemExit('Use: python qa/check_hero_reference.py hero-capture.png')

im = Image.open(sys.argv[1]).convert('RGB')
w, h = spec['referenceViewport']
# Compare identical full-page viewport coordinates. No hidden crop or alignment.
aspect_error = abs(im.width / im.height - w / h)
if aspect_error > .015:
    raise SystemExit(
      f'Screenshot aspect {im.width}:{im.height} differs from reference {w}:{h}. '
      'Capture the WebGL viewport at 1672×941 (no browser toolbar).')
im = im.resize((w, h), Image.Resampling.LANCZOS)
print('SET77 | Hero color measurement (median RGB, reference -> WebGL)')
avg_error = 0
for key, patch in spec['samplePatches'].items():
    observed = [int(v) for v in ImageStat.Stat(im.crop(tuple(patch['box']))).median]
    reference = patch['rgb']
    err = sum(abs(a-b) for a,b in zip(reference,observed))/3
    avg_error += err
    print(f'{key:24s}: {reference} -> {observed} | MAE {err:5.1f}/255')
print(f'Average color patch error: {avg_error / len(spec["samplePatches"]):.1f}/255')
print('This checks color ONLY; it does not certify matching fonts, geometry, camera, materials or lighting.')
