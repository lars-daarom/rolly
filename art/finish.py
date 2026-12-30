from PIL import Image,ImageEnhance
def g(p,s=1.16):
    i=Image.open(p).convert('RGBA');a=i.getchannel('A');c=ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(s)).enhance(1.04);c.putalpha(a);return c
for n,o,h in(('hero_joy','joy',820),('hero_sad','sad',560),('logo','logo',None)):
    i=g(f'/tmp/{n}.png');i=i.crop(i.getbbox())
    if h:i=i.resize((i.width*h//i.height,h),Image.LANCZOS)
    i.save(f'public/art/{o}.webp',quality=90)
i=g('/tmp/icon.png').convert('RGB')
for f,s in(('apple-touch-icon',180),('icon-192',192),('icon-512',512)):i.resize((s,s),Image.LANCZOS).save(f'public/icons/{f}.png',optimize=True)
b=g('/tmp/ball.png');b.crop(b.getbbox()).resize((96,96),Image.LANCZOS).save('public/icons/ball.png',optimize=True)

from PIL import ImageFilter,ImageChops
import os
def comic(i,gain=1.12):
    i=ImageEnhance.Color(ImageEnhance.Brightness(i.convert('RGB')).enhance(gain)).enhance(1.12)
    hi=i.point(lambda v:max(0,v-205)*4);b=ImageChops.add(hi.filter(ImageFilter.GaussianBlur(26)),hi.filter(ImageFilter.GaussianBlur(9)),1.7);return ImageChops.screen(i,b)
for k in('i1','i2','i3','i4','c2','c3','e1','e2','e3','e4'):comic(Image.open(f'/tmp/p_{k}.png').crop((0,0,864,1056))).save(f'public/art/s_{k}.webp',quality=86)
ImageEnhance.Color(Image.open('/tmp/p_map.png').convert('RGB')).enhance(1.12).save('public/art/map.webp',quality=86)

for k in('b1','b2','b3','b4','b5','d1','d2','f1','f2','f3','f4','f5','f6'):comic(Image.open(f'/tmp/p_{k}.png').crop((0,0,864,1056)),1.2).save(f'public/art/s_{k}.webp',quality=86)
ImageEnhance.Color(Image.open('/tmp/p_map2.png').convert('RGB')).enhance(1.12).save('public/art/map2.webp',quality=86)
