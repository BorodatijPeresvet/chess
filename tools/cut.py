"""Вырезает шесть фигур с зелёного фона: python3 tools/cut.py w белые.jpg; python3 tools/cut.py b чёрные.jpg"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
color, src = sys.argv[1:3]
im = np.asarray(Image.open(src).convert('RGB')).astype(float)
bg = np.median(im[:40].reshape(-1, 3), axis=0)
ex = im[..., 1] - np.maximum(im[..., 0], im[..., 2])
a = np.clip((1 - ex / (bg[1] - max(bg[0], bg[2])) - .12) / .8, 0, 1)
rgb = np.clip((im - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .05), 0, 255)
rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]))  # убрать зелёную кайму
lab, n = nd.label(a > .35)
size = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
top = sorted(np.argsort(size)[-6:] + 1, key=lambda k: nd.center_of_mass(lab == k)[1])
near = np.argmin([nd.distance_transform_edt(lab != k) for k in top], axis=0)
dist = np.min([nd.distance_transform_edt(lab != k) for k in top], axis=0)
os.makedirs('pieces', exist_ok=True)
N = 320
for i, (t, h) in enumerate(zip('pnbrqk', (.82, .9, .98, .9, .95, .98))):
    m = np.where((near == i) & (dist < 12), a, 0)
    ys, xs = np.where(lab == top[i])
    y0, y1 = ys.min(), ys.max() + 1
    cx = np.where(lab[y1 - 40:y1] == top[i])[1]; cx = (cx.min() + cx.max()) / 2  # центр по подставке
    s = N * h / (y1 - y0)
    s = min(s, (N / 2 - 1) / max(cx - xs.min(), xs.max() - cx))
    half = N / 2 / s
    p = Image.fromarray(np.dstack([rgb, m * 255]).round().astype('uint8'), 'RGBA')
    bottom = y1 + N * .015 / s
    p.convert('RGBa').transform((N, N), Image.AFFINE, (1 / s, 0, cx - half, 0, 1 / s, bottom - N / s), Image.BICUBIC).convert('RGBA').save(f'pieces/{color}{t}.webp', quality=88)
    print(color + t, size[top[i] - 1], round(s, 2))
