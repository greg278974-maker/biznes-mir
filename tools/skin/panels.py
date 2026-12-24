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
# кнопка: края с камнями и завитками с лендинга; лицо между ними собрано заново без надписи и без швов
im = Image.open(SRC).convert('RGBA'); a = np.asarray(im).astype('float32'); H, W = a.shape[:2]
CAP = 330; T0, T1 = 92, 592  # строки, где на исходной кнопке стоит надпись
y = np.arange(H)
col = a[:, 306:336].mean(1)                          # рама и гравировка сверху и снизу
face = a[:, 232:262].mean(1); ok = ((y > 135) & (y < 425)) | ((y > 548) & (y < 556))
fit = np.stack([np.polyval(np.polyfit(y[ok] / H, face[ok, c], 3), y / H) for c in range(4)], 1)
fit = fit * .6 + fit[T0:T1].mean(0) * .4  # спокойнее перепад сверху вниз, ближе к тону краёв
w = np.clip(np.minimum((y - T0) / 14, (T1 - y) / 14), 0, 1)[:, None]
col = col * (1 - w) + fit * w; col[:, 3] = 255
from PIL import ImageFilter
def low(x, r):
    return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype('uint8'), 'RGB').filter(ImageFilter.GaussianBlur(r))).astype('float32')
def cap(c):
    """c: край слева, W до CAP. Ровняем тон лица к общему столбцу, гравировку оставляем, буквы убираем."""
    c = c.copy(); x = np.arange(CAP)[None, :, None].astype('float32')
    rows = np.clip(np.minimum((y - 80) / 16, (606 - y) / 16), 0, 1)[:, None, None]
    detail = c[..., :3] - low(c[..., :3], 16)
    corner = np.clip(np.maximum((122 - y) / 10, (y - 562) / 10), 0, 1)[:, None, None]
    keep = np.maximum(corner, np.clip((236 - x) / 14, 0, 1))
    new = col[:, None, :3] + detail * keep
    k = np.clip((x - 150) / 70, 0, 1) ; k = k * k * (3 - 2 * k)
    c[..., :3] = c[..., :3] * (1 - k * rows) + new * k * rows
    e = np.clip((x - 300) / 28, 0, 1); return c * (1 - e) + col[:, None] * e
L = cap(a[:, :CAP]); R = L[:, ::-1]  # правый край на исходнике темнее, поэтому он зеркало левого
mid = np.repeat(col[:, None], 24, 1)
r = Image.fromarray(np.clip(np.concatenate([L, mid, R], 1), 0, 255).astype('uint8'), 'RGBA')
r = r.resize((round(r.width * 240 / H), 240), Image.LANCZOS); print('btn', r.size, 'cap', CAP * 240 / H)
r.save(OUT + '/btn-gold.webp', quality=92, method=6)
