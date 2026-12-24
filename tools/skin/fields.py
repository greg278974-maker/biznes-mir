"""Шесть облегчённых полей 2D (вектор): python tools/skin/fields.py public/assets/boards
Картинка 1000x1000: рамка 30, под клетками ровная плита, сукно 156..844. Клетки, подписи и герб рисует игра."""
import math, random, sys
OUT = sys.argv[1]
A, B = 156, 844          # сукно
R = [
 dict(n=1, felt=('#1c6a4b', '#124a35'), wood=('#a9743f', '#8d5c2e'), m=('#e09a6c', '#a8623e'), bed='#3b2413'),
 dict(n=2, felt=('#2c5590', '#1a3764'), wood=('#5f6063', '#434448'), m=('#c3c8c8', '#8d9290'), bed='#20242b'),
 dict(n=3, felt=('#93293a', '#681826'), wood=('#7a3420', '#592212'), m=('#d79a58', '#9c6c38'), bed='#2c120c'),
 dict(n=4, felt=('#0f6f78', '#084850'), wood=('#262c30', '#15191c'), m=('#ffffff', '#b9c0c4'), bed='#0c1518'),
 dict(n=5, felt=('#6d3a78', '#472251'), wood=('#50301c', '#352010'), m=('#efd08a', '#c09a4c'), bed='#21130f'),
 dict(n=6, felt=('#25221f', '#0d0c0b'), wood=('#1b1815', '#090807'), m=('#ffe28a', '#dba53a'), bed='#060505'),
]

def rot4(s):
    return ''.join(f'<g transform="rotate({a} 500 500)">{s}</g>' for a in (0, 90, 180, 270))

def pattern(n, c):
    s = f'fill="none" stroke="{c}"'
    if n == 2:   # тонкая полоска, как на костюме
        return 14, 14, f'<path d="M7 0V14" {s} stroke-width="1"/>', .20
    if n == 3:   # стёганый ромб
        return 44, 44, f'<path d="M0 22L22 0L44 22L22 44Z" {s} stroke-width="1.2"/><circle cx="22" cy="0" r="2.2" fill="{c}"/><circle cx="22" cy="44" r="2.2" fill="{c}"/><circle cx="0" cy="22" r="2.2" fill="{c}"/><circle cx="44" cy="22" r="2.2" fill="{c}"/>', .26
    if n == 4:   # волны: купеческий порт
        a = ''.join(f'<path d="M{x} {y}a{r} {r} 0 0 1 {2*r} 0" {s} stroke-width="1.1"/>' for x0, y in ((0, 20), (-20, 40), (20, 40)) for r in (20, 13, 6) for x in (x0 + 20 - r,))
        return 40, 40, a + ''.join(f'<path d="M{x0+20-r} 0a{r} {r} 0 0 1 {2*r} 0" {s} stroke-width="1.1"/>' for x0 in (-20, 20) for r in (20, 13, 6)), .24
    if n == 5:   # лоза: четырёхлистник
        leaf = ''.join(f'<path d="M30 30C20 22 20 10 30 4C40 10 40 22 30 30Z" transform="rotate({a} 30 30)" {s} stroke-width="1.2"/>' for a in (0, 90, 180, 270))
        return 60, 60, leaf + f'<circle cx="0" cy="0" r="5" {s}/><circle cx="60" cy="0" r="5" {s}/><circle cx="0" cy="60" r="5" {s}/><circle cx="60" cy="60" r="5" {s}/>', .26
    return None

def corner(n):
    """украшение левого верхнего угла сукна; x,y от угла (A,A)"""
    M, D = 'url(#m)', 'stroke="url(#m)" fill="none"'
    t = f'<g transform="translate({A} {A})">'
    if n == 2:
        return t + f'<path d="M14 54V14H54" {D} stroke-width="5"/></g>'
    if n == 3:
        return t + f'<path d="M14 80V44A30 30 0 0 0 44 14H80" {D} stroke-width="4"/><path d="M22 22l10 -10 10 10 -10 10z" transform="translate(-8 2)" fill="{M}"/></g>'
    if n == 4:
        fan = ''.join(f'<path d="M12 12L{12+78*math.cos(math.radians(a)):.1f} {12+78*math.sin(math.radians(a)):.1f}" {D} stroke-width="2"/>' for a in range(0, 91, 15))
        return t + fan + f'<path d="M90 12A78 78 0 0 1 12 90" {D} stroke-width="4"/><path d="M58 12A46 46 0 0 1 12 58" {D} stroke-width="2.5"/></g>'
    if n == 5:
        half = f'<path d="M14 14C60 20 66 60 44 62C28 62 30 42 44 44M40 18C70 10 92 22 112 14" {D} stroke-width="3.5" stroke-linecap="round"/><path d="M74 15c6 -9 18 -9 22 0c-6 7 -16 7 -22 0z" fill="{M}"/>'
        return t + half + f'<g transform="matrix(0 1 1 0 0 0)">{half}</g><circle cx="20" cy="20" r="7" fill="{M}"/></g>'
    if n == 6:
        rays = ''.join(f'<path d="M10 10L{10+r*math.cos(math.radians(a)):.1f} {10+r*math.sin(math.radians(a)):.1f}" {D} stroke-width="{w}"/>' for a, r, w in ((0, 150, 5), (11, 128, 2), (22, 116, 3), (33, 108, 2), (45, 118, 5), (57, 108, 2), (68, 116, 3), (79, 128, 2), (90, 150, 5)))
        arcs = ''.join(f'<path d="M{10+r} 10A{r} {r} 0 0 1 10 {10+r}" {D} stroke-width="{w}"/>' for r, w in ((34, 6), (62, 2.5), (92, 4)))
        return t + rays + arcs + f'<path d="M10 10H52A42 42 0 0 1 10 52Z" fill="{M}"/></g>'
    return ''

def frame(n):
    """украшение рамки: одна сторона (верх) и угол, поворачивается четыре раза"""
    M = 'url(#m)'
    if n == 2:
        return f'<rect x="2" y="2" width="44" height="25" fill="{M}"/><rect x="2" y="2" width="25" height="44" fill="{M}"/><circle cx="15" cy="15" r="4" fill="#3a3d40"/>'
    if n == 3:
        return ''.join(f'<circle cx="{x}" cy="15" r="4.6" fill="{M}"/>' for x in range(50, 960, 50)) + f'<path d="M2 2H40L2 40Z" fill="{M}"/>'
    if n == 4:
        return f'<path d="M40 15H960" stroke="{M}" stroke-width="3"/><path d="M2 2H50A24 24 0 0 1 27 27A24 24 0 0 1 2 50Z" fill="{M}"/>'
    if n == 5:
        d = ''.join(f'<path d="M{x} 15q12 -14 24 0t24 0" fill="none" stroke="{M}" stroke-width="2.6"/><circle cx="{x+12}" cy="17" r="2.8" fill="{M}"/><circle cx="{x+36}" cy="13" r="2.8" fill="{M}"/>' for x in range(68, 910, 48))
        return d + f'<path d="M2 2H58C52 22 40 27 27 27C27 40 22 52 2 58Z" fill="{M}"/><circle cx="16" cy="16" r="6" fill="#472251"/>'
    if n == 6:
        d = ''.join(f'<path d="M{x} 26L{x+21.5} 6L{x+43} 26Z" fill="none" stroke="{M}" stroke-width="2.6"/><path d="M{x+13} 26L{x+21.5} 17L{x+30} 26Z" fill="{M}"/>' for x in range(70, 918, 43))
        return d + f'<path d="M0 0H66V12H50V27H27V50H12V66H0Z" fill="{M}"/><path d="M14 4L24 14L14 24L4 14Z" fill="#0d0c0b"/>'
    return ''

for r in R:
    n = r['n']; random.seed(n); w1, w2 = r['wood']; f1, f2 = r['felt']; m1, m2 = r['m']
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs>',
         f'<radialGradient id="f" cx=".5" cy=".42" r=".72"><stop offset="0" stop-color="{f1}"/><stop offset="1" stop-color="{f2}"/></radialGradient>',
         f'<linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="{w1}"/><stop offset="1" stop-color="{w2}"/></linearGradient>',
         f'<linearGradient id="m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="60" spreadMethod="reflect"><stop offset="0" stop-color="{m1}"/><stop offset="1" stop-color="{m2}"/></linearGradient>']
    p = pattern(n, m1)
    if p: o.append(f'<pattern id="p" width="{p[0]}" height="{p[1]}" patternUnits="userSpaceOnUse" x="500" y="500">{p[2]}</pattern>')
    o.append('</defs>')
    grain = ''.join(f'<path d="M0 {y:.1f}Q250 {y+random.uniform(-3,3):.1f} 500 {y:.1f}T1000 {y:.1f}" fill="none" stroke="#000" stroke-opacity="{random.uniform(.06,.2):.2f}" stroke-width="{random.uniform(.6,1.6):.1f}"/>' for y in (random.uniform(2, 28) for _ in range(9)))
    o.append(rot4(f'<path d="M0 0H1000L970 30H30Z" fill="url(#w)"/>' + grain))
    o.append(rot4(frame(n)))
    o.append(f'<rect x="29" y="29" width="942" height="942" fill="{r["bed"]}" stroke="url(#m)" stroke-width="{[2,3,3,4,4,5][n-1]}"/>')
    o.append(f'<rect x="1.5" y="1.5" width="997" height="997" fill="none" stroke="url(#m)" stroke-width="{[2,3,3,3,4,5][n-1]}"/>')
    o.append(f'<rect x="{A}" y="{A}" width="{B-A}" height="{B-A}" fill="url(#f)"/>')
    if p: o.append(f'<rect x="{A}" y="{A}" width="{B-A}" height="{B-A}" fill="url(#p)" opacity="{p[3]}"/>')
    if n == 6:   # лучи из центра
        o.append(f'<clipPath id="c"><rect x="{A}" y="{A}" width="{B-A}" height="{B-A}"/></clipPath><g clip-path="url(#c)" opacity=".17">' + ''.join(f'<path d="M500 470L{500+700*math.cos(math.radians(a-2.2)):.0f} {470+700*math.sin(math.radians(a-2.2)):.0f}L{500+700*math.cos(math.radians(a+2.2)):.0f} {470+700*math.sin(math.radians(a+2.2)):.0f}Z" fill="{m2}"/>' for a in range(0, 360, 12)) + '</g>')
    o.append(f'<rect x="{A+1}" y="{A+1}" width="{B-A-2}" height="{B-A-2}" fill="none" stroke="url(#m)" stroke-width="{[3,4,4,5,5,7][n-1]}"/>')
    if n in (1, 5, 6): o.append(f'<rect x="{A+14}" y="{A+14}" width="{B-A-28}" height="{B-A-28}" fill="none" stroke="url(#m)" stroke-width="{1.2 if n==1 else 2}"/>') if n != 1 else None
    o.append(rot4(corner(n)))
    o.append('</svg>')
    s = ''.join(o)
    open(f'{OUT}/lite{n}.svg', 'w').write(s)
    print(n, len(s))
