"""Тихие вензеля для фона главного экрана: python tools/skin/vignettes.py public/assets/cover
Побег с завитками (ринсо) тон в тон с орехом. Два рисунка: верхний угол (vig-t*) и низкая полоса внизу (vig-b*), левые и правые."""
import math, sys
OUT = sys.argv[1]
INK = '#c9a45c'

def ribbon(pts, w0, w1):
    """лента переменной толщины по точкам"""
    n = len(pts); L = []; R = []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        L.append((x - dy / d * w, y + dx / d * w)); R.append((x + dy / d * w, y - dx / d * w))
    p = L + R[::-1]
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) + 'Z'

def leaf(x, y, ang, l, w):
    c, s = math.cos(ang), math.sin(ang)
    def t(u, v): return f'{x + u * c - v * s:.1f} {y + u * s + v * c:.1f}'
    return f'M{t(0, 0)}C{t(l * .25, -w)} {t(l * .7, -w)} {t(l, w * .25)}C{t(l * .65, w * .35)} {t(l * .3, w * .5)} {t(0, 0)}Z'

def scroll(cx, cy, r, a0, sgn, turns=1.35):
    """завиток к центру, заканчивается бусиной"""
    N = 46; pts = []
    for i in range(N + 1):
        t = i / N; a = a0 + sgn * t * turns * 2 * math.pi; q = r * (1 - t) ** .85 * .9 + r * .1
        pts.append((cx + q * math.cos(a), cy + q * math.sin(a)))
    x, y = pts[-1]; b = r * .13
    out = ribbon(pts, r * .15, r * .05) + f'M{x - b:.1f} {y:.1f}a{b:.1f} {b:.1f} 0 1 0 {2 * b:.1f} 0a{b:.1f} {b:.1f} 0 1 0 {-2 * b:.1f} 0Z'
    for f, l in ((.12, .62), (.27, .5), (.42, .4)):   # листья снаружи завитка
        i = int(f * N); px, py = pts[i]; a = a0 + sgn * f * turns * 2 * math.pi
        out += leaf(px, py, a + sgn * .75, r * l, sgn * r * .17)
    return out

def arm(x, y, r, k, n, up=1):
    """цепочка завитков вправо, каждый следующий меньше"""
    d = ''
    for i in range(n):
        s = up * (1 if i % 2 == 0 else -1)
        d += scroll(x + r, y, r, math.pi, s)
        r2 = r * k; a = [(x + r + r * math.cos(t), y + s * -1 * r * math.sin(t)) for t in [math.pi * (1 - j / 20) for j in range(0, 21)]]
        d += ribbon(a, r * .13, r2 * .13)
        x += 2 * r; r = r2
    d += leaf(x, y, -.25 * up, r * 2.2, r * .5) + leaf(x, y, .25 * up, r * 1.7, -r * .5)
    return d

def svg(name, w, h, d, op, flip):
    g = f'transform="translate({w} 0) scale(-1 1)"' if flip else ''
    open(f'{OUT}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><g {g} fill="{INK}" opacity="{op}">{d}</g></svg>')

top = f'<path d="{arm(62, 58, 44, .8, 5)}"/><path transform="matrix(0 1 1 0 0 0)" d="{arm(62, 58, 34, .74, 2)}"/><path d="{leaf(66, 62, -2.36, 58, 13)}{leaf(66, 62, -2.36, 58, -13)}{leaf(64, 60, -2.95, 44, 9)}{leaf(64, 60, -1.77, 44, -9)}"/>'
bot = f'<path d="{arm(16, 42, 32, .84, 6, -1)}"/>'
for n, f in (('l', 0), ('r', 1)):
    svg('vig-t' + n, 460, 230, top, .2, f)
    svg('vig-b' + n, 400, 84, bot, .17, f)
