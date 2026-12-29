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
