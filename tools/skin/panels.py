"""Детали богатых панелей главного экрана: python tools/skin/panels.py <btn-turn.webp с лендинга> public/assets/ui
walnut.webp - бесшовная фактура ореха, btn-gold.webp - латунная кнопка без надписи (края 115 px для border-image)."""
import sys
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1:3]
rng = np.random.default_rng(7)
# орех: шум, вытянутый вдоль волокон, по краям сходится сам с собой (считаем через спектр)
def noise(h, w, sy, sx):
    f = np.fft.rfft2(rng.standard_normal((h, w)))
    ky, kx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    n = np.fft.irfft2(f * np.exp(-2 * np.pi ** 2 * ((ky * sy) ** 2 + (kx * sx) ** 2)), (h, w)); return n / n.std()
S = 512
warp = noise(S, S, 60, 40) * 9
base = noise(S, S, 90, 14); y, x = np.mgrid[0:S, 0:S]
fine = noise(S, S, 40, 1.1); pores = noise(S, S, 9, .7)
xi = np.rint(x + warp).astype(int) % S
g = .55 * base[y, xi] + .3 * fine[y, xi] - .35 * np.clip(pores[y, xi] - 1.5, 0, 2)
g = np.clip(g, -2.2, 2.2) / 2.2
c = np.array([68, 42, 24.]) + g[..., None] * np.array([17, 12, 8.])
Image.fromarray(np.clip(c, 0, 255).astype('uint8')).save(OUT + '/walnut.webp', quality=72, method=6)
# кнопка: края с камнями с лендинга, середина - чистый столбец
im = Image.open(SRC).convert('RGBA'); a = np.asarray(im).astype('float32'); H, W = a.shape[:2]
cap = 268
col = a[:, cap - 14:cap - 2].mean(1)
def clean(side):
    b = a[:, :cap].copy() if side < 0 else a[:, W - cap:].copy()
    return b
mid = np.repeat(col[:, None], 24, 1)
L, R = clean(-1), clean(1)
k = np.clip((np.arange(cap) - (cap - 40)) / 40, 0, 1)[None, :, None]  # мягкий переход к середине
L = L * (1 - k) + col[:, None] * k; R = R * (1 - k[:, ::-1]) + col[:, None] * k[:, ::-1]
r = Image.fromarray(np.clip(np.concatenate([L, mid, R], 1), 0, 255).astype('uint8'), 'RGBA')
r = r.resize((round(r.width * 240 / H), 240), Image.LANCZOS); print('btn', r.size, 'cap', cap * 240 / H)
r.save(OUT + '/btn-gold.webp', quality=88, method=6)
