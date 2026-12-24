"""Бумага и гравировка для клеток поля: python tools/skin/cells.py (из корня игры)."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'public/assets/ui/'
N = 256


def wrap_blur(a, r):
    """Размытие без шва: лист повторяется встык."""
    im = Image.fromarray(np.tile(a, (3, 3)).astype('uint8')).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, float)[N:2 * N, N:2 * N]


def paper():
    rng = np.random.default_rng(7)
    noise = rng.integers(0, 256, (N, N))
    grain = (wrap_blur(noise, .7) - 127) * .10
    spots = wrap_blur(noise, 14)
    spots = (spots - spots.mean()) / spots.std() * 3.2
    lines = Image.new('L', (N * 3, N * 3), 0)
    d = ImageDraw.Draw(lines)
    for _ in range(150):
        x, y, a = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, math.pi)
        s = rng.uniform(5, 15)
        for ox in range(3):
            for oy in range(3):
                px, py = x + ox * N, y + oy * N
                d.line([px, py, px + s * math.cos(a), py + s * math.sin(a)], fill=90)
    fibre = np.asarray(lines.filter(ImageFilter.GaussianBlur(.6)), float)[N:2 * N, N:2 * N] * .16
    v = (grain + spots - fibre)[..., None]
    rgb = np.array([229, 208, 163]) + v * np.array([1, 1.05, 1.25])
    Image.fromarray(rgb.clip(0, 255).astype('uint8')).save(OUT + 'paper.webp', quality=82, method=6)


def rosette():
    """Гильош, как на ценных бумагах: лепестки по кругу тонкой линией."""
    p = ''.join(f'<ellipse cx="100" cy="100" rx="96" ry="34" transform="rotate({k * 7.5:g} 100 100)"/>' for k in range(24))
    open(OUT + 'rosette.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#5a3a14" stroke-width=".8">' + p + '</g></svg>\n')


def corner():
    """Рамка угловых клеток: двойная линия с завитком в каждом углу."""
    c = ('<g id="c"><path d="M3 26V10a7 7 0 0 1 7-7h16"/><path d="M8 30V14a6 6 0 0 1 6-6h16"/>'
         '<path d="M13 13c6-4 13-3 14 1s-4 5-5 2M13 13c-4 6-3 13 1 14s5-4 2-5"/><circle cx="12" cy="12" r="1.600" fill="#7a5520"/></g>')
    turn = ''.join(f'<use href="#c" transform="rotate({a} 50 50)"/>' for a in (90, 180, 270))
    side = ''.join(f'<path d="M26 3H74M30 8H70" transform="rotate({a} 50 50)"/>' for a in (0, 90, 180, 270))
    open(OUT + 'cell-corner.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><g fill="none" stroke="#7a5520" stroke-width="1.300" stroke-linecap="round">' + c + turn + side + '</g></svg>\n')


paper(); rosette(); corner()
