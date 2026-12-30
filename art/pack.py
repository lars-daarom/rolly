import numpy as np,json,gzip,sys;sys.path.insert(0,'art')
from geo import tone;from PIL import Image,ImageEnhance
def world(x,DF,DE,NF,NE):
    z=np.load(f'art/table{x}.npz');head=[];blob=[];off=0
    def push(name,**arr):
        nonlocal off;e={'n':name}
        for k,a in arr.items():
            b=a.tobytes();b+=b'\0'*(-len(b)%4);e[k]=[off,a.size,str(a.dtype)];blob.append(b);off+=len(b)
        head.append(e)
    V=z['v'];S=900
    B=np.load(f'art/base{x}.npy');assert len(B)==len(V)
    D,N=tone(np.maximum(z['day'],B*DF),DE),tone(np.maximum(z['night'],B*NF),NE)
    u=lambda c:np.c_[(np.clip(c,0,1)*255).round(),np.full(len(c),255)].astype('u1').ravel()
    # vertex cache friendly enough as authored; drop triangles facing down/away from the player
    f=z['f'];P=V[f];n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    c=P.mean(1);big=(abs(c[:,0])<13)&(c[:,1]<30);f=f[big]
    us=np.unique(f);re=np.full(len(V),-1);re[us]=np.arange(len(us));f=re[f];V,D,N=V[us],D[us],N[us]
    push('table',p=np.round(V[:,[0,2,1]]*S).astype('i2').ravel(),d=u(D),e=u(N),i=f.astype('u4').ravel())
    C=np.load(f'art/chars{x}.npz')
    for k in sorted({x.split('__')[0] for x in C.files}):
        v,i,c,n=[C[f'{k}__{q}'] for q in range(4)]
        push(k,f=v[:,[0,2,1]].astype('f4').ravel(),c=u(np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)),q=n[:,[0,2,1]].astype('f4').ravel(),i=i.astype('u4').ravel())
    h=json.dumps(head).encode();h+=b' '*(-(len(h)+4)%4);raw=len(h).to_bytes(4,'little')+h+b''.join(blob)
    open(f'public/art/world{x}.bin','wb').write(gzip.compress(raw,9));print('verts',len(V),'tris',len(f),'raw',len(raw)//1024,'KB')
    for k,e in(('day',DE),('night',NE)):Image.fromarray((tone(np.load(f'art/floor{x}_{k}.npy'),e)*255).astype('uint8')).save(f'public/art/floor{x}_{k}.webp',quality=86)
world('',.3,.82,[.04,.06,.09],1.55)
import os
if os.path.exists('art/table2.npz'):world('2',[.1,.13,.18],1.0,[.05,.08,.11],1.75)
