# Картинки игры в стиле Dealtown: поле, рамки аватаров, гербы, герои, дома, кубики, значки клеток.
# python3 tools/skin/assets.py <папка site/out/img/dealtown> <папка «для апскейла»> <public/assets>
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from scipy import ndimage as nd
SRC,UP,OUT=sys.argv[1:4]
def op(n):return Image.open(os.path.join(SRC,n))
def save(im,p,q=88):
    p=os.path.join(OUT,p);os.makedirs(os.path.dirname(p),exist_ok=True);im.save(p,quality=q,method=6)
board=op('board-top-v2.webp').convert('RGB')
# металл по званиям: медь, олово, бронза, серебро, латунь, золото: (свет, основной, тень)
METAL=[((226,160,118),(168,98,62),(96,50,28)),((196,200,198),(136,142,142),(76,80,80)),((214,166,104),(156,108,56),(88,56,24)),
       ((236,236,230),(178,182,182),(100,104,106)),((236,208,138),(201,164,92),(124,92,40)),((255,236,170),(228,184,84),(146,104,28))]
FELT=[(15,74,51),(96,28,40)]  # щиты гербов чередуются: зелёный, бордовый
def grad(size,c1,c2,horiz=False):
    w,h=size;a=np.linspace(0,1,w if horiz else h)[:,None];r=(np.array(c1)*(1-a)+np.array(c2)*a)
    r=np.repeat(r[None,:,:],h,0) if horiz else np.repeat(r[:,None,:],w,1)
    return Image.fromarray(r.astype('uint8'),'RGB')
def wood(n,band,dark=1.0):
    """рамка из ореха со стыками под 45 градусов: текстура взята с нового поля лендинга"""
    v=board.crop((2,120,46,1480)).resize((band,n),Image.LANCZOS);hz=board.crop((120,2,1480,46)).resize((n,band),Image.LANCZOS)
    im=Image.new('RGB',(n,n));im.paste(v,(0,0));im.paste(v.transpose(Image.FLIP_LEFT_RIGHT),(n-band,0))
    for y,t in((0,hz),(n-band,hz.transpose(Image.FLIP_TOP_BOTTOM))):
        m=Image.new('L',(n,band),0);d=ImageDraw.Draw(m)
        d.polygon([(0,0),(n,0),(n-band,band),(band,band)] if y==0 else [(band,0),(n-band,0),(n,band),(0,band)],fill=255);im.paste(t,(0,y),m)
    if dark!=1:im=im.point(lambda x:int(min(255,x*dark)))
    return im
def strip(d,box,w,m,inner=False,r=0):
    """металлическая полоска: светлый верх и лево, тёмный низ и право"""
    x0,y0,x1,y1=box;hi,mid,lo=m
    d.rounded_rectangle(box,r,outline=mid,width=w)
    a,b=(lo,hi) if inner else (hi,lo);k=max(1,w//3)
    d.line([(x0+r,y0),(x1-r,y0)],fill=a,width=k);d.line([(x0,y0+r),(x0,y1-r)],fill=a,width=k)
    d.line([(x0+r,y1),(x1-r,y1)],fill=b,width=k);d.line([(x1,y0+r),(x1,y1-r)],fill=b,width=k)
# ---------- поле: доли те же, что в src/data/boards.js (RING .049, CENTER .177)
def felt(n):
    t=board.crop((330,330,620,560));t=Image.blend(t,t.filter(ImageFilter.GaussianBlur(3)),.3)
    w,h=t.size;im=Image.new('RGB',(n,n))
    for i,x in enumerate(range(0,n,w)):
        for j,y in enumerate(range(0,n,h)):
            q=t
            if i%2:q=q.transpose(Image.FLIP_LEFT_RIGHT)
            if j%2:q=q.transpose(Image.FLIP_TOP_BOTTOM)
            im.paste(q,(x,y))
    a=np.asarray(im).astype(float);lowf=nd.gaussian_filter(a,(60,60,0),mode='reflect');a=a-lowf+np.array([18,82,57])
    yy,xx=np.mgrid[0:n,0:n]/n;rr=np.sqrt((xx-.5)**2+(yy-.42)**2);a*=np.clip(1.16-.75*rr,.55,1.2)[:,:,None]
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
F=felt(1600-2*284)
logo=op('logo-victorian.webp').convert('RGBA')
for k in range(6):
    N=1600;m=METAL[k];im=wood(N,78,[1.12,.86,1.0,.92,1.05,.95][k]);d=ImageDraw.Draw(im)
    d.rectangle((68,68,N-69,N-69),fill=(28,16,8))
    strip(d,(6,6,N-7,N-7),3,m);strip(d,(66,66,N-67,N-67),9,m,True)
    if k>=2:strip(d,(34,34,N-35,N-35),3,m)
    if k>=4:strip(d,(44,44,N-45,N-45),2,m)
    d.rectangle((78,78,N-79,N-79),fill=(43,27,14))
    d.rectangle((266,266,N-267,N-267),fill=(28,16,8));strip(d,(268,268,N-269,N-269),9,m)
    im.paste(F,(284,284))
    sh=Image.new('L',(N,N),0);ImageDraw.Draw(sh).rectangle((284,284,N-285,N-285),fill=255);inn=sh.filter(ImageFilter.GaussianBlur(16));shade=ImageChops.multiply(sh,ImageChops.invert(inn))
    im=Image.composite(Image.new('RGB',(N,N),(4,20,13)),im,shade);d=ImageDraw.Draw(im)
    strip(d,(312,312,N-313,N-313),3,m);strip(d,(322,322,N-323,N-323),1,m)
    if k>=1:  # угловые накладки: с каждым званием крупнее
        s=[0,26,34,40,46,52][k]
        for cx,cy in((0,0),(1,0),(0,1),(1,1)):
            pl=Image.new('RGBA',(s*2,s*2),(0,0,0,0));p=ImageDraw.Draw(pl);p.polygon([(0,0),(s*2-1,0),(s*2-1,int(s*.7)),(int(s*.7),s*2-1),(0,s*2-1)],fill=m[1]+(255,),outline=m[2]+(255,))
            p.line([(3,3),(s*2-4,3)],fill=m[0]+(255,),width=3);p.line([(3,3),(3,s*2-4)],fill=m[0]+(255,),width=3)
            c=int(s*.52);p.ellipse((c-7,c-7,c+7,c+7),fill=m[2]+(255,));p.ellipse((c-5,c-6,c+5,c+4),fill=m[0]+(255,))
            if cx:pl=pl.transpose(Image.FLIP_LEFT_RIGHT)
            if cy:pl=pl.transpose(Image.FLIP_TOP_BOTTOM)
            im.paste(pl,(N-s*2 if cx else 0,N-s*2 if cy else 0),pl)
    save(im,f'boards/league{k+1}.webp',84)
# карточка клетки: состаренная бумага, бесшовная за счёт зеркала

rng=np.random.default_rng(7);n=256
def noise(s):
    z=nd.gaussian_filter(rng.standard_normal((n,n)),s,mode='wrap');return z/z.std()
base=np.array([228,207,165.]);tex=base+(noise(18)*4+noise(5)*2.2+noise(1)*1.6)[:,:,None]*np.array([1,1.02,1.1])
card=Image.fromarray(np.clip(tex,0,255).astype('uint8'))
for k in range(6):save(card,f'boards/card{k+1}.webp',82)
# ---------- рамки аватаров: окно 7.6%..88%, кружок уровня 81.7%/81.8% (см. .ava, .avw, .lvl)
def disc(d,c,r,m,fill):
    d.ellipse((c-r,c-r,c+r,c+r),fill=m[2]);d.ellipse((c-r+3,c-r+2,c+r-3,c+r-4),fill=m[1]);d.arc((c-r+5,c-r+5,c+r-5,c+r-5),180,300,fill=m[0],width=8)
    q=int(r*.76);d.ellipse((c-q,c-q,c+q,c+q),fill=m[2]);q-=5;d.ellipse((c-q,c-q,c+q,c+q),fill=fill)
def maskrr(n,box,r):
    m=Image.new('L',(n,n),0);ImageDraw.Draw(m).rounded_rectangle(box,r,fill=255);return m
for k in range(6):
    S=2;N=512*S;m=METAL[k];a,b=6*S,484*S;w0,w1=40*S,449*S
    im=Image.new('RGB',(N,N));im.paste(wood(b-a,36*S,[1.5,1.15,1.35,1.2,1.4,1.25][k]),(a,a));d=ImageDraw.Draw(im)
    strip(d,(a,a,b,b),6*S,m,False,16*S);strip(d,(w0-8*S,w0-8*S,w1+8*S,w1+8*S),7*S,m,True,8*S)
    if k>=2:strip(d,(a+13*S,a+13*S,b-13*S,b-13*S),2*S,m,False,10*S)
    al=ImageChops.subtract(maskrr(N,(a,a,b,b),16*S),maskrr(N,(w0,w0,w1,w1),6*S));im=im.convert('RGBA');im.putalpha(al);d=ImageDraw.Draw(im)
    if k>=1:
        s=[0,34,40,46,52,58][k]*S
        for cx,cy in((0,0),(1,0),(0,1)):
            pl=Image.new('RGBA',(s+S*8,s+S*8),(0,0,0,0));p=ImageDraw.Draw(pl);t=int(s*.62);r=14*S
            p.rounded_rectangle((0,0,s*2,s*2),r,fill=m[1]);p.polygon([(s+S*9,t),(t,s+S*9),(s+S*9,s+S*9)],fill=(0,0,0,0));p.line([(s+S*8,t),(t,s+S*8)],fill=m[2],width=2*S)
            p.arc((2*S,2*S,2*S+r*2,2*S+r*2),180,270,fill=m[0],width=3*S);p.line([(r,3*S),(s+S*8,3*S)],fill=m[0],width=3*S);p.line([(3*S,r),(3*S,s+S*8)],fill=m[0],width=3*S)
            c=int(s*.42);q=5*S;p.ellipse((c-q,c-q,c+q,c+q),fill=m[2]);p.ellipse((c-q+S,c-q,c+q-S,c+q-2*S),fill=m[0])
            hole=maskrr(N,(w0,w0,w1,w1),6*S).crop((a,a,a+pl.width,a+pl.height));pl.putalpha(ImageChops.subtract(pl.getchannel('A'),hole))
            if cx:pl=pl.transpose(Image.FLIP_LEFT_RIGHT)
            if cy:pl=pl.transpose(Image.FLIP_TOP_BOTTOM)
            im.alpha_composite(pl,(b-pl.width+1 if cx else a,b-pl.height+1 if cy else a))
    disc(d,418*S,86*S,m,FELT[k%2]);save(im.resize((512,512),Image.LANCZOS),f'frames/f{k+1}.webp',90)
# ---------- гербы: целиком (g1..g6) и только щит для мелких мест (e1..e6)
for k in range(6):
    g=op(f'league-{k+1}.webp').convert('RGBA');q=Image.new('RGBA',(821,821),(0,0,0,0));q.alpha_composite(g,(23,0));save(q.resize((512,512),Image.LANCZOS),f'emblems/g{k+1}.webp',88)
# контур щита у всех шести гербов одинаковый (точки левой половины, ось x=387)
SH=[(387,192),(360,208),(325,223),(290,232),(250,234),(210,226),(157,291),(172,316),(184,350),(187,400),(182,440),(171,490),(170,530),(178,570),(196,606),(226,636),(270,659),(320,675),(360,692),(387,706)]
for k in range(6):
    g=op(f'league-{k+1}.webp').convert('RGBA');m=Image.new('L',(774*3,821*3),0);pts=SH+[(774-x,y) for x,y in SH[::-1]];ImageDraw.Draw(m).polygon([(x*3,y*3) for x,y in pts],fill=255)
    m=m.resize(g.size,Image.LANCZOS);g.putalpha(ImageChops.multiply(g.getchannel('A'),m));q=g.crop((387-260,449-260,387+260,449+260));save(q.resize((256,256),Image.LANCZOS),f'emblems/e{k+1}.webp',88)
# ---------- герои
def biggest(im):
    a=np.asarray(im).copy();l,c=nd.label(a[:,:,3]>40)
    if c>1:
        s=nd.sum(np.ones(l.shape),l,range(1,c+1));keep=nd.binary_dilation(l==1+int(np.argmax(s)),iterations=2);a[:,:,3]=np.where(keep,a[:,:,3],0)
    im=Image.fromarray(a);return im.crop(im.getchannel('A').point(lambda x:255 if x>20 else 0).getbbox())
def cut(path):
    im=Image.open(path).convert('RGB');a=np.asarray(im).astype(int);bg=np.median(a[:40].reshape(-1,3),0);sat=a.max(2)-a.min(2);df=np.abs(a-bg).max(2)
    yy=np.arange(a.shape[0])[:,None];like=(df<16)|((sat<16)&(a.mean(2)>(np.where(yy>820,95,125))));l,_=nd.label(like);edge=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};bgm=np.isin(l,list(edge))
    l2,c2=nd.label(df<18);s2=nd.sum(np.ones(l2.shape),l2,range(1,c2+1));bgm|=np.isin(l2,[q+1 for q in range(c2) if s2[q]>1500])  # просвет между тростью и ногой
    bgm|=(yy>838)&(sat<24)&(a.mean(2)>120)  # остаток тени под ногами
    fg=nd.binary_erosion(~bgm,iterations=1);al=nd.gaussian_filter(fg.astype(float),.8);r=np.dstack([np.asarray(im),(np.clip(al*1.25-.12,0,1)*255).astype('uint8')]);return biggest(Image.fromarray(r))
H=['rollo','fox','beaver','raven','lamb','hamster'];hero={}
for i,h in enumerate(H):hero[i+1]=biggest(op(h+'.webp').convert('RGBA'))
for i,h in enumerate(['owl','rat','crocodile']):hero[i+7]=cut(os.path.join(UP,f'hero-{h}-original.jpeg'))
# кадр портрета: центр по ширине, верх и сторона в долях высоты фигуры
CROP={1:(.52,-.03,.50),2:(.45,-.03,.46),3:(.49,-.05,.55),4:(.42,-.03,.50),5:(.5,-.03,.50),6:(.55,-.03,.52),7:(.52,-.03,.48),8:(.44,-.03,.44),9:(.5,-.03,.46)}
if os.environ.get('CROP'):CROP.update(eval(os.environ['CROP']))
for i,im in hero.items():
    cx,t,s=CROP[i];w,h=im.size;s=int(h*s);x=int(cx*w-s/2);y=int(t*h);A=512
    c=FELT[(i-1)%2];bg=np.zeros((A,A,3));yy,xx=np.mgrid[0:A,0:A]/A;rr=np.clip(1.55-1.35*np.sqrt((xx-.5)**2+(yy-.35)**2),.45,1.6);bg=np.clip(np.array(c)*rr[:,:,None]*1.15,0,255)
    pic=Image.fromarray(bg.astype('uint8')).convert('RGBA');f=Image.new('RGBA',(s,s),(0,0,0,0));f.paste(im,(-x,-y));f=f.resize((A,A),Image.LANCZOS)
    sh=Image.new('RGBA',(A,A),(0,0,0,0));sh.putalpha(f.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*.5)));pic.alpha_composite(sh,(0,8) );pic.alpha_composite(f);save(pic.convert('RGB'),f'avatars/a{i}.webp',86)
# фигурки на латунной подставке
ped=op('p_fox.webp').convert('RGBA');pw,phh=ped.size
P={}
for i,h in enumerate(H):P[i+1]=biggest(op('p_'+h+'.webp').convert('RGBA'))
py=int(P[2].height*.835);pd=P[2].crop((0,py,P[2].width,P[2].height));a=np.asarray(pd).copy()
base_=biggest(Image.fromarray(a))
for i in(5,6,7,8,9):
    im=hero[i];h={5:262,6:250}.get(i,272);w=im.width*h//im.height;im=im.resize((w,h),Image.LANCZOS);b=base_.resize((150,int(base_.height*150/base_.width)),Image.LANCZOS)
    W=max(w,150)+4;hh=h+b.height-30;c=Image.new('RGBA',(W,hh),(0,0,0,0));c.alpha_composite(b,((W-150)//2,hh-b.height));c.alpha_composite(im,((W-w)//2,0));P[i]=biggest(c)
W=[]
for i,im in sorted(P.items()):
    w=round(im.width*512/im.height);W.append(w);save(im.resize((round(w*.75),384),Image.LANCZOS),f'figures/g{i}.webp',86)
print('FIG_W',W)
# ---------- дома: 1..4 дома в ряд, отель; b0 лавка (компания без домов)
ho=op('house2.webp').convert('RGBA');ht=op('hotel2.webp').convert('RGBA');sz={}
def put(im,n):
    im=im.crop(im.getbbox());im.thumbnail((300,300),Image.LANCZOS);sz[n]=im.size;save(im,f'buildings/{n}.webp',88)
def row(n):
    s=ho.resize((ho.width//2,ho.height//2),Image.LANCZOS);pos={1:[(0,0)],2:[(0,0),(200,46)],3:[(110,0),(0,92),(225,100)],4:[(110,0),(320,46),(0,92),(215,140)]}[n]
    c=Image.new('RGBA',(900,700),(0,0,0,0))
    for p in pos:c.alpha_composite(s,p)
    return c
for n in range(1,5):put(row(n),f'b{n}')
put(ht,'b5');put(op('company-shop.webp').convert('RGBA'),'b0')
# ---------- значки клеток с листа 3x3
im=Image.open(os.path.join(UP,'cell-icons-sheet.jpeg')).convert('RGB');a=np.asarray(im).astype(int);bg=np.median(a[:20].reshape(-1,3),0);df=np.abs(a-bg).max(2)
l,_=nd.label(df<14);edge=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};fg=~np.isin(l,list(edge));al=np.clip(nd.gaussian_filter(nd.binary_opening(fg).astype(float),.8)*1.2-.1,0,1)
sheet=Image.fromarray(np.dstack([a.astype('uint8'),(al*255).astype('uint8')]));w,h=sheet.size
for k,n in enumerate(['news','case','tax','tr','ut','park','jail','gojail','go']):
    x,y=k%3,k//3;c=biggest(sheet.crop((x*w//3,y*h//3,(x+1)*w//3,(y+1)*h//3)));
    if n in('tr','ut'):put(c,{'tr':'f1','ut':'f4'}[n])
    q=max(c.size);z=Image.new('RGBA',(q,q),(0,0,0,0));z.alpha_composite(c,((q-c.width)//2,(q-c.height)//2));z.thumbnail((160,160),Image.LANCZOS);save(z,f'icons/{n}.webp',88)
print('B_SIZE',sz)
# ---------- кубики: слоновая кость, чёрные точки, красной единицы нет
for v in range(1,7):
    N=512;yy,xx=np.mgrid[0:N,0:N]/N;e=np.clip(np.minimum(np.minimum(xx,1-xx),np.minimum(yy,1-yy))/.16,0,1);e=e*e*(3-2*e)
    f=np.array([196,176,136.])*(1-e[:,:,None])+np.array([241,230,205.])*e[:,:,None];f+=nd.gaussian_filter(rng.standard_normal((N,N)),6)[:,:,None]*14
    im=Image.fromarray(np.clip(f,0,255).astype('uint8'));d=ImageDraw.Draw(im);r=52
    for j in {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[v]:
        x,y=N*(.24+.26*(j%3)),N*(.24+.26*(j//3));d.ellipse((x-r-3,y-r-1,x+r+3,y+r+5),fill=(255,250,235));d.ellipse((x-r,y-r,x+r,y+r),fill=(20,16,13));d.ellipse((x-r*.72,y-r*.5,x+r*.72,y+r*.88),fill=(40,33,28));d.ellipse((x-r*.3,y+r*.4,x+r*.3,y+r*.62),fill=(92,80,68))
    save(im.resize((256,256),Image.LANCZOS),f'dice/d{v}.webp',90)
# ---------- логотип, комната, сукно, орех
lg=logo.crop(logo.getbbox());lg.thumbnail((760,400),Image.LANCZOS);save(lg,'cover/logo.webp',90)
save(op('hero-room.webp').convert('RGB'),'cover/home.webp',80)
c=op('coins.webp').convert('RGBA');save(c,'icons/coins.webp')
