"""Иконки из картинок фигур: белый конь против чёрного короля. python3 tools/icon.py"""
from PIL import Image, ImageDraw
Z = 4 * 512
def art(k, bg=None, rounded=False):  # k: диаметр круга в долях картинки
    o = Image.new('RGBA', (Z, Z), bg or (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    if rounded: d.rounded_rectangle((0, 0, Z - 1, Z - 1), Z * .2, fill='#ab2a18')
    r, c, w = Z * k / 2, Z / 2, Z * k * .035
    d.ellipse((c - r, c - r, c + r, c + r), fill='#24131c'); d.ellipse((c - r + w, c - r + w, c + r - w, c + r - w), fill='#ffc933')
    for f, x, s in (('bk', .69, .70), ('wn', .35, .80)):
        n = round(Z * k * s); p = Image.open(f'pieces/{f}.webp').convert('RGBA').resize((n, n), Image.LANCZOS)
        o.alpha_composite(p, (round(c - r + 2 * r * x - n / 2), round(c + r * .80 - n)))
    return o
def save(im, n, path): im.resize((n, n), Image.LANCZOS).save(path, optimize=True)
full = art(.90, rounded=True); mask = art(.72, '#ab2a18')
save(full, 512, 'icons/icon-512.png'); save(full, 192, 'icons/icon-192.png'); save(mask, 512, 'icons/mask-512.png'); save(art(.86, '#ab2a18'), 180, 'icons/apple-180.png')
A = 'android/app/src/main/res/'
save(art(.60), 432, A + 'drawable-nodpi/icon_front.png'); save(full, 192, A + 'mipmap-xxxhdpi/ic_launcher.png'); save(full, 512, A + 'drawable-nodpi/splash.png')
