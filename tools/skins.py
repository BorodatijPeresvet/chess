"""Облики белых фигур: перекрашивает pieces/w*.webp в золото (g), лёд (i) и нефрит (j)"""
import numpy as np
from PIL import Image
for t in 'pnbrqk':
    im = np.asarray(Image.open(f'pieces/w{t}.webp').convert('RGBA')).astype(float)
    c, a = im[..., :3], im[..., 3:]
    hi, lo = c.max(-1, keepdims=True), c.min(-1, keepdims=True)
    stone = np.clip((.36 - (hi - lo) / np.maximum(hi, 1)) / .14, 0, 1)  # слоновая кость, без лиц и ткани
    lum = c @ np.array([.3, .59, .11])[:, None]
    for k, tint, rest in (('g', (1.12, .86, .36), c), ('i', (.66, .9, 1.12), c[..., ::-1]), ('j', (.42, .95, .68), c)):
        o = np.clip(rest * (1 - stone) + lum * np.array(tint) * stone, 0, 255)
        Image.fromarray(np.concatenate([o, a], -1).round().astype('uint8'), 'RGBA').save(f'pieces/{k}{t}.webp', quality=86)
