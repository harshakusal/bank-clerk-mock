#!/usr/bin/env python3
"""Make public/creator.jpg (600x600) and public/creator-sm.jpg (200x200) from a phone photo.
Usage: python3 scripts/make-creator-photo.py IN.jpg [--cx 0.5] [--top 0.05] [--size 0.8] [--blur 0]
  Black letterbox bars are auto-trimmed. --cx = horizontal centre of the crop (0-1 of width),
  --top = crop top (0-1 of trimmed height), --size = square side as a fraction of width.
  Keep the crop above the bottom-left watermark (check the preview). --blur N softens the
  background outside a central ellipse (0 = off). Face pixels are never retouched."""
import sys, argparse, os
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw, ImageOps
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--cx', type=float, default=0.5)
ap.add_argument('--top', type=float, default=0.05); ap.add_argument('--size', type=float, default=0.8); ap.add_argument('--blur', type=float, default=0)
a = ap.parse_args()
im = ImageOps.exif_transpose(Image.open(a.src)).convert('RGB')
g = np.asarray(im.convert('L')); rows = np.where(g.mean(1) > 20)[0]; cols = np.where(g.mean(0) > 20)[0]
im = im.crop((int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1))
W, H = im.size; S = int(W * a.size); x0 = max(0, min(W - S, int(W * a.cx - S / 2))); y0 = max(0, min(H - S, int(H * a.top)))
sq = im.crop((x0, y0, x0 + S, y0 + S)).resize((600, 600), Image.LANCZOS)
if a.blur > 0:
    m = Image.new('L', (600, 600), 0); ImageDraw.Draw(m).ellipse((90, 40, 510, 640), fill=255); m = m.filter(ImageFilter.GaussianBlur(40))
    sq = Image.composite(sq, sq.filter(ImageFilter.GaussianBlur(a.blur)), m)
sq = ImageEnhance.Brightness(sq).enhance(1.04); sq = ImageEnhance.Contrast(sq).enhance(1.06)
sq = sq.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=3))
out = os.path.join(os.path.dirname(__file__), '..', 'public')
for name, px, q in [('creator.jpg', 600, 85), ('creator-sm.jpg', 200, 85)]:
    p = os.path.join(out, name); img = sq if px == 600 else sq.resize((px, px), Image.LANCZOS)
    while True:
        img.save(p, quality=q, optimize=True, progressive=True)
        if os.path.getsize(p) < 120_000 or q <= 60: break
        q -= 5
    print(p, img.size, os.path.getsize(p) // 1024, 'KB')
