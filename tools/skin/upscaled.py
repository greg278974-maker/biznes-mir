"""Чёткие картинки лендинга из увеличенных исходников.

python tools/skin/upscaled.py ПАПКА, где лежат hero.png (2880x1620) и beaver|fox|raven|rollo.png (высота 960).
hero-room-xl: сцена для экранов шире 1344 точек; hero-table-m2: она же для телефонов с плотностью 3;
*-2x: герои для экранов двойной плотности. Прежние файлы остаются и отдаются остальным экранам.
"""
import os
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '../../public/dealtown/img/dealtown/')
LZ = Image.LANCZOS


def save(im, name, q_avif, q_webp):
    im.save(OUT + name + '.avif', quality=q_avif, speed=4)
    im.save(OUT + name + '.webp', quality=q_webp, method=6)
    print(name, im.size, *(os.path.getsize(OUT + name + e) // 1024 for e in ('.avif', '.webp')))


def find_crop(scene, phone):
    """Где на сцене лежит телефонный кадр: масштаб и сдвиг по середине кадра (края у него затемнены)."""
    a = np.asarray(phone.convert('L')).astype(float)
    y0, y1, x0, x1 = 120, 420, 150, 520
    best = (1e9,)

    def scan(scales, xs, ys, step):
        nonlocal best
        for k in scales:
            q = np.asarray(scene.convert('L').resize((round(1344 * k), round(756 * k)), LZ)).astype(float)
            for y in ys:
                for x in xs:
                    if y < -y0 or x < 0:
                        continue
                    p = q[y + y0:y + y1:step, x + x0:x + x1:step]
                    t = a[y0:y1:step, x0:x1:step]
                    if p.shape == t.shape:
                        e = abs(p - t).mean()
                        if e < best[0]:
                            best = (e, k, x, y)
    scan(np.arange(.70, .90, .01), range(0, 160, 4), range(-40, 140, 4), 5)
    _, k, x, y = best
    scan(np.arange(k - .012, k + .012, .001), range(x - 6, x + 7), range(y - 6, y + 7), 3)
    return best


hero = Image.open(SRC + '/hero.png').convert('RGB')
save(hero.resize((2560, 1440), LZ), 'hero-room-xl', 55, 80)

# телефон: берём нынешний кадр с его затемнением и добавляем к нему мелкие детали из увеличенной сцены
phone = Image.open(OUT + 'hero-table-m.webp').convert('RGB')
err, k, x, y = find_crop(Image.open(OUT + 'hero-room.webp'), phone)
print('кадр телефона: ошибка %.2f, масштаб %.3f, сдвиг %d %d' % (err, k, x, y))
assert err < 5, 'кадр не найден'
W, H = 1080, 845
s = 2880 / 1344 / k
sharp = hero.transform((W, H), Image.AFFINE, (s * 690 / W, 0, x * s, 0, s * 540 / H, y * s), Image.BICUBIC)
soft = sharp.resize((690, 540), LZ).resize((W, H), Image.BICUBIC)
base = np.asarray(phone.resize((W, H), Image.BICUBIC)).astype(float)
lum = lambda im: np.asarray(im.convert('L').resize((69, 54), Image.BOX).resize((W, H), Image.BICUBIC)).astype(float)
fade = np.clip((lum(phone) + 2) / (lum(soft) + 2), 0, 1)[..., None]
out = base + (np.asarray(sharp).astype(float) - np.asarray(soft)) * fade
save(Image.fromarray(np.clip(out, 0, 255).astype('uint8')), 'hero-table-m2', 55, 78)

for n in ('beaver', 'fox', 'raven', 'rollo'):
    i = Image.open(SRC + f'/{n}.png').convert('RGBA')
    save(i.resize((round(i.width * 656 / i.height), 656), LZ), n + '-2x', 60, 82)
