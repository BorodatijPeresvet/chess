# Иконки приложения из фигур: python3 tools/icons.py
from PIL import Image,ImageDraw
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');N=1024
def art(k):
    im=Image.new('RGB',(N,N),'#ab2a18');d=ImageDraw.Draw(im);r=int(N*.4*k);c=N//2
    d.ellipse((c-r,c-r,c+r,c+r),fill='#ffc933',outline='#24131c',width=int(26*k))
    for f,x,s in(('bk',.61,.60),('wn',.40,.66)):
        p=Image.open(f'{R}/pieces/{f}.webp').convert('RGBA');p=p.crop(p.getbbox());h=int(N*s*k);p=p.resize((int(p.width*h/p.height),h),Image.LANCZOS)
        im.paste(p,(int(c+(x-.5)*N*k-p.width/2),int(c+N*.36*k-h)),p)
    return im
a,m=art(1.12),art(.92)
for im,n,z in((a,'icon-192',192),(a,'icon-512',512),(m,'mask-512',512),(m,'apple-180',180)):im.resize((z,z),Image.LANCZOS).save(f'{R}/icons/{n}.png',optimize=True)
