"""Подмена предметов рендерами из Blender: python tools/skin/props.py <папка с PNG> public/assets
Имена PNG: b1.png, d3.png, league1.png, news.png, g4.png. Каждый рендер обрезается по прозрачности и вписывается
в холст прежнего файла (стоит на нижнем крае, у значков и кубиков по центру), поэтому код игры менять не нужно."""
import sys, glob, os
from PIL import Image
SRC, OUT = sys.argv[1:3]
DIRS = ('buildings', 'dice', 'icons', 'figures', 'boards')
for f in sorted(glob.glob(os.path.join(SRC, '*.png'))):
    n = os.path.splitext(os.path.basename(f))[0]
    d = next((d for d in DIRS if os.path.exists(f'{OUT}/{d}/{n}.webp')), None)
    if not d:
        print('пропущен, в игре нет такого файла:', n)
        continue
    dst = f'{OUT}/{d}/{n}.webp'
    with Image.open(dst) as old:
        W, H = old.size
    im = Image.open(f)
    if d in ('boards', 'dice'):
        if im.width != im.height:
            print('пропущен, нужен квадрат:', n, im.size)
            continue
        res = im.convert('RGB').resize((W, H), Image.LANCZOS)
    else:
        im = im.convert('RGBA')
        box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        if not box or box == (0, 0) + im.size and im.getchannel('A').getextrema()[0] == 255:
            print('пропущен, фон не прозрачный:', n)
            continue
        im = im.crop(box)
        k = min(W / im.width, H / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        res = Image.new('RGBA', (W, H))
        res.paste(im, ((W - im.width) // 2, (H - im.height) // 2 if d == 'icons' else H - im.height))
    res.save(dst, quality=90, method=6)
    print('готово:', d, n, (W, H))
