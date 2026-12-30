"""World 2: the Moon Tree table. Night bake = roots lit by glowing fungi, day bake = crown in moonlight."""
import sys;sys.path.insert(0,'.')
from geo import *;from layout2 import L,arc,CX
import time,sys as _s
from PIL import Image,ImageDraw,ImageFilter
Q=float(_s.argv[1]) if len(_s.argv)>1 else 1
s=reset(int(72*Q))
# ---------- playfield painting ----------
X0,X1,Y0,Y1=-5.2,5.2,-9.8,9.2;PW=1152;PH=int(PW*(Y1-Y0)/(X1-X0));S=PW/(X1-X0)
px=lambda x,y:((x-X0)*S,(Y1-y)*S)
def fbm(w,h,seed,f0=4,o=6):
    r=np.random.default_rng(seed);out=np.zeros((h,w))
    for i in range(o):
        n=f0*2**i;im=Image.fromarray((r.random((max(2,int(n*h/w)),n))*255).astype('uint8')).resize((w,h),Image.BICUBIC);out+=np.asarray(im)/255*.5**i
    return (out-out.min())/(out.max()-out.min())
def mask(fn,blur):
    im=Image.new('L',(PW,PH),0);fn(ImageDraw.Draw(im));return np.asarray(im.filter(ImageFilter.GaussianBlur(blur*S)))/255
n1=fbm(PW,PH,1,4);n2=fbm(PW,PH,2,24,5);n3=fbm(PW,PH,3,90,3)
yy,xx=np.mgrid[0:PH,0:PW];wx=xx/S+X0;wy=Y1-yy/S
grain=np.sin((wx+.55*np.sin(wy*.42)+(n1-.5)*2.6)*9+(n2-.5)*2.6)
for kx,ky in((-3.2,-.6),(2.9,4.6),(1.7,-4.4),(-2.6,5.6),(1.2,.9)):
    dk=np.hypot(wx-kx,(wy-ky)*.62);grain=np.where(dk<.75,np.sin(dk*21+(n2-.5)*2),grain)
col=mix('#3a3038','#7a5f50',n1*1.5-.25);col=col*(1-.62*np.clip(grain-.2,0,1)[...,None])+mix('#6b5648','#a08068',n2)*(np.clip(-grain-.72,0,1)*1.3)[...,None]*.5
lich=np.clip((n2+n1*.5-.93)*5,0,1)[...,None]*.55;col=col*(1-lich)+mix('#3f8f7a','#8fd0a4',n3)*lich
def stroke(pts,w,blur,seed):
    P=smooth_path([[*p,0] for p in pts],14)
    m=mask(lambda d:[d.ellipse([px(x-w,y+w),px(x+w,y-w)],fill=255) for x,y,_ in P],blur)
    return np.clip((m+(n2-.5)*.5-.3)*3,0,1)
def lay(m,a,b,st=1):
    global col;m=(m*st)[...,None];col=col*(1-m)+mix(a,b,n2)*m
mr=lambda P:[[2*CX-x,y] for x,y in P]
for pts,w in [([[CX,-9.6],[CX,-6],[-.5,-3],[-.6,1],[-.45,4.4]],.6),(mr([[-.375,-5.4],[-2.2,-3.2],[-4.0,-1.2],[-4.55,1.5],[-4.3,5]]),.4),(mr([[-.375,-5.4],[1,-2.4],[2.35,.4],[2.4,2.6]]),.4),([[4.62,-9.7],[4.62,4.5]],.5)]:
    lay(stroke(pts,w,.1,0),'#2f7f68','#7cc48c',.72)
tx,ty=L['toad'];dn=np.hypot(wx-tx,wy-ty);lay(np.clip((2.0+(n1-.5)*.8-dn)*4,0,1),'#7a5a38','#b98f5c',.75)
# emblem: a crescent moon in pebbles
ex,ey,ER=CX,-2.55,1.62
d=np.hypot(wx-ex,wy-ey)
lay(np.clip((ER+.2-d)*14,0,1),'#0f2a3c','#143a4c',1)
cells=rng.uniform(-1,1,(620,2))*ER
from scipy.spatial import cKDTree
dd,ii=cKDTree(cells).query(np.stack([wx-ex,wy-ey],-1).reshape(-1,2),k=2);edge=(dd[:,1]-dd[:,0]).reshape(PH,PW);ii=ii[:,0].reshape(PH,PW)
ca=cells[ii];cd=np.hypot(ca[...,0],ca[...,1]);cang=np.arctan2(ca[...,1],ca[...,0])
cres=(cd<ER*.86)&(np.hypot(ca[...,0]-.62,ca[...,1]-.28)>ER*.66);star=np.min([np.hypot(ca[...,0]-a,ca[...,1]-b) for a,b in((.55,.35),(.95,-.25),(.25,-.3))],0)<.17
pal=np.where((cres|star)[...,None],lin('#ffeeb0'),np.where((cd>ER*.86)[...,None],lin('#e39a3a'),lin('#1f5f7c')))
pal=pal*(.88+.24*rng.random(len(cells))[ii])[...,None]
mm=(np.clip((edge-.012)*55,0,1)*np.clip((ER-d)*30,0,1))[...,None]*.92;col=col*(1-mm)+pal*mm
# pebbles scattered in the paint
im=bpy.data.images.new('floor_base',PW,PH,float_buffer=True);im.colorspace_settings.name='Linear Rec.709' if 'Linear Rec.709' in [i.identifier for i in im.colorspace_settings.bl_rna.properties['name'].enum_items] else im.colorspace_settings.name
im.pixels.foreach_set(np.dstack([col,np.ones((PH,PW))])[::-1].astype('f4').ravel())
me=bpy.data.meshes.new('floor');me.from_pydata([(X0,Y0,0),(X1,Y0,0),(X1,Y1,0),(X0,Y1,0)],[],[[0,1,2,3]]);uv=me.uv_layers.new(name='uv');uv.data.foreach_set('uv',[0,0,1,0,1,1,0,1])
floor=bpy.data.objects.new('floor',me);s.collection.objects.link(floor)
fm=mat('floor',.8,color='#808080');nt=fm.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);floor.data.materials.append(fm)
# ---------- static scenery ----------
g=M()
def dens(p,st=.16):
    p=np.asarray(p,float);o=[p[0]]
    for a,b in zip(p[:-1],p[1:]):
        k=max(1,int(np.linalg.norm(b-a)/st))
        for i in range(1,k+1):o.append(a+(b-a)*i/k)
    return np.array(o)
WOOD='#efe3cb';WD='#7d6a5a'
for w in L['walls']:
    P=np.array([[*p,.0] for p in w['p']])
    if w['k']=='outer':
        # split-log fence around the table
        O=dens(P,.42);C=np.array([0,4])
        for i,p in enumerate(O):
            out=np.array([np.sign(p[0]),0]) if p[1]<=4 else (p[:2]-C)/np.linalg.norm(p[:2]-C)
            q=p[:2]+out*.24;h=.72+.16*rng.random();r=.215
            lathe(g,[(r,-.1),(r,h*.5),(r*.98,h-.05),(r*.86,h),(r*.5,h+.015),(.002,h+.02)],[WD,'#5d5048','#786658','#e8cfa4','#f3dfb8','#c9a878'],10,(q[0],q[1],0),.08)
        rail=O.copy();rail[:,2]=.42;tube(g,rail[::1],.09,'#d9cdb8',7,.1,1,'#6c5a4c')
    else:
        r=.1;h=.34
        D=dens(P);D[:,2]=.2;tube(g,D,.125,WOOD,9,.12,1.75,WD)
        for e in (P[0],P[-1]):sphere(g,(e[0],e[1],.24),.17,'#f7ecd6',12,8,(1,1,1.1))
        for i in range(3,len(D)-2,7):
            sd=rng.choice([-1,1]);leaf(g,D[i]+[0,0,.18],.3,.09,rng.uniform(0,6.28),.5,'#7fd0b0','#2f8078',.7,5,4)
# slings: mossy cushions
for i,t3 in enumerate(L['slings']):
    P=np.array(t3);c=P.mean(0);V=[];C=[]
    ring=np.array(dens(np.vstack([np.c_[P,[0,0,0]],[*P[0],0]]),.12))[:-1,:2]
    ring=ring if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ring,np.roll(ring,-1,0)))>0 else ring[::-1]
    for k,(sc,z,cl) in enumerate([(1,0,'#1d5a5c'),(1,.26,'#2b7c74'),(.9,.4,'#4bab90'),(.6,.5,'#74cfa6'),(.25,.54,'#98e2b6'),(.01,.55,'#98e2b6')]):
        for q in ring:V.append([*(c+(q-c)*sc),z+(.03*noise.noise(Vector((*q*4,k)))) ]);C.append(lin(cl))
    g.add(V,grid_faces(6,len(ring),True),np.array(C))
    flower(g,(*c,.45),.28,.24,'#d8ecff','#ffd96a',9,i*2.,.4)
for i,p in enumerate(L['bumps']):
    P=np.array(p);c=P.mean(0);sgn=1 if i==0 else -1
    ring=dens(np.vstack([np.c_[P,[0]*len(P)],[*P[0],0]]),.12)[:-1,:2];V=[];C=[]
    ring=ring if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ring,np.roll(ring,-1,0)))>0 else ring[::-1]
    for k,(sc,z,cl) in enumerate([(1.06,0,'#5d5048'),(1.06,.3,'#786658'),(.88,.46,'#a89078'),(.45,.55,'#c9b090'),(.01,.56,'#c9b090')]):
        for q in ring:V.append([*(c+(q-c)*sc),z]);C.append(lin(cl))
    g.add(V,grid_faces(5,len(ring),True),np.array(C))
    shroom(g,(c[0]-sgn*.12,c[1],.5),.22,.2,'#f5b52e' if i==0 else '#4ab0c9')
# bottom apron planting (ball never gets here)
def patch(x0,x1,y0,y1,n):
    for _ in range(n):
        x,y=rng.uniform(x0,x1),rng.uniform(y0,y1)
        leaf(g,(x,y,.05),rng.uniform(.6,1.1),rng.uniform(.16,.3),rng.uniform(-1.4,1.4)+math.pi*(rng.random()<.25),rng.uniform(.5,.9),rng.choice(['#3fa08a','#6cc4a0','#2a7f86']),rng.choice(['#1c5f66','#17506a']),.6)
for x0,x1 in((-3.95,-2.0),(1.25,3.2)):
    patch(x0,x1,-9.7,-8.1,16)
    for k in range(4):stone(g,(rng.uniform(x0,x1),rng.uniform(-9.4,-7.7),.12),rng.uniform(.25,.42),rng.choice(['#a9b3a6','#8d9a98','#c2b99e']),seed=k+int(x0*3))
shroom(g,(-3.35,-7.75,0),.42,.4,'#3fd0d8');shroom(g,(-2.75,-8.2,0),.28,.28,'#f5b52e',tilt=-.2)
shroom(g,(2.55,-7.75,0),.42,.4,'#4ab0c9');shroom(g,(1.95,-8.2,0),.28,.28,'#4ab0c9',tilt=-.2)
# lane separators at sepL bottom drop
for x in(-4.15,3.4):
    D=dens([[x,-5.7,.2],[x,-9.6,.2]]);tube(g,D,.125,WOOD,9,.12,1.75,WD)
# rain pipe mouth on the ramp entrance: copper elbow
P=smooth_path([[2.36,1.15,.32],[2.4,1.9,.55],[2.44,2.8,1.05]],8);tube(g,P+[0,0,-.02],.02,'#a08a72',6)
def gutter(path,R,a0,a1,c1,c2,seg=12):
    p=np.asarray(path,float);T=np.gradient(p,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];V=[];C=[]
    for i in range(len(p)):
        sd=np.cross(T[i],[0,0,1]);sd/=np.linalg.norm(sd);u=np.cross(sd,T[i])
        for rr in(R,R+.05):
            for j in range(seg):
                a=a0+(a1-a0)*j/(seg-1);a=a if rr==R else a0+a1-a;V.append(p[i]+rr*(sd*math.cos(a)+u*math.sin(a)));C.append(lin(c1 if rr==R else c2))
    g.add(V,grid_faces(len(p),seg*2,True),np.array(C))
RP=smooth_path(L['ramp'],9);RPc=RP+[0,0,.3]
gutter(RPc[2:26],.46,math.pi*.98,math.pi*2.02,'#c9a57a','#6b5443')
for i in(2,14,25):gutter(RPc[i:i+2]+(RPc[i+1]-RPc[i])*[[-.3],[.6]],.5,math.pi*.95,math.pi*2.05,'#efe3cb','#a08a72')
# two vines carry the ball round the rest
for sd,ph in((-1,0),(1,2)):
    T=np.gradient(RP,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=np.c_[T[:,1],-T[:,0],0*T[:,0]]
    V=RP+N*sd*.33+[0,0,.06];V=V[24:]
    V[:,2]+=.02*np.sin(np.arange(len(V))*.8+ph);tube(g,V,.062,'#a4e0c0',7,.2,1,'#2f8078')
    for i in range(4,len(V)-3,6):leaf(g,V[i],.36,.12,math.atan2(-N[i+0 if i<len(N) else -1][0]*sd,N[i][1]*sd)+rng.uniform(-.7,.7),.35,'#8fd8b4','#2f8078',.7,6,4)
for i in range(28,len(RP)-3,9):
    a=RP[i]+[0,0,-.02];t=RP[i+1]-RP[i];n=np.array([t[1],-t[0],0]);n/=np.linalg.norm(n)
    tube(g,smooth_path([a-n*.33+[0,0,.06],a+[0,0,-.12],a+n*.33+[0,0,.06]],4),.035,'#4a9a86',6)
for i in(38,56,74,95):
    a=RP[i];tube(g,smooth_path([[a[0],a[1],0],[a[0]+.06,a[1],a[2]*.5],[a[0],a[1],a[2]-.12]],4),.06,'#8a7868',7,.2)
tx,ty=L['toad']
for r_,z_,n_ in((1.38,.12,34),(1.5,.28,34),(1.42,.42,30)):
    for k in range(n_):
        a=k/n_*6.283+rng.uniform(-.1,.1);l=rng.uniform(.5,.95);rr=r_+rng.uniform(-.12,.1);c=np.array([tx+rr*math.cos(a),ty+rr*math.sin(a),z_+rng.uniform(-.06,.08)])
        if a%6.283>4.05 and a%6.283<5.4 and z_>.2:continue
        t_=np.array([-math.sin(a),math.cos(a),rng.uniform(-.25,.25)]);tube(g,[c-t_*l/2,c+[.02,.02,.03],c+t_*l/2],rng.uniform(.03,.055),rng.choice(['#c9a878','#a8835a','#8a6844','#e0c398']),6)
for k in range(9):leaf(g,(tx+1.5*math.cos(k*.7),ty+1.5*math.sin(k*.7),.35),.5,.15,k*.7-1.57,.4,'#8fd8b4','#2f8078',.6,6,4)
# ---------- surrounding garden ----------
def outside(x,y,mg=.55):
    if y<-10.1:return True
    if y<=4:return abs(x)>5+mg
    return math.hypot(x,y-4)>5+mg
gx,gy=np.arange(-15,15.01,.34),np.arange(-15,34,.34);V=[];C=[]
for x in gx:
    for y in gy:
        n=noise.noise(Vector((x*.35,y*.35,0)));k=noise.noise(Vector((x*1.7,y*1.7,4)))
        V.append([x,y,-.12+(.25*n+.1 if outside(x,y,1.) else -.12)]);C.append(mix('#123a48','#256a68',.5+n*.8+k*.3))
g.add(V,grid_faces(len(gx),len(gy)),np.array(C))
def spots(n,x0,x1,y0,y1,mg):
    k=0
    while k<n:
        x,y=rng.uniform(x0,x1),rng.uniform(y0,y1)
        if outside(x,y,mg):k+=1;yield x,y
for x,y in spots(int(2100),-11,11,-12.5,14,.3):
    c=rng.choice(['#7fd0b0','#4fb09a','#b6e6c8','#3a8f90']);blade(g,(x,y,-.05),rng.uniform(.35,1.0),rng.uniform(.03,.055),rng.uniform(0,6.28),rng.uniform(.2,.8),'#175060',c)
for x,y in spots(120,-11,11,-12.5,14.5,.7):
    for q in range(rng.integers(3,6)):leaf(g,(x,y,0),rng.uniform(.7,1.5),rng.uniform(.16,.34),rng.uniform(0,6.28),rng.uniform(.6,1.1),rng.choice(['#3f9f8c','#74c9a4','#2c7f8c']),rng.choice(['#1a5a68','#154a66']),.8)
for i,(x,y) in enumerate(spots(46,-10,10,-12,13.5,.75)):
    c=[('#fff4e2','#ffbf2b'),('#9fd8ff','#ffe08a'),('#ffe28a','#d9831f'),('#c4e8ff','#fff0b0')][i%4];flower(g,(x,y,0),rng.uniform(.6,1.25),rng.uniform(.28,.46),*c,int(rng.integers(6,11)),rng.uniform(-.8,.8),rng.uniform(.2,.9))
for i,(x,y) in enumerate(spots(40,-10,10,-12,13.5,.5)):stone(g,(x,y,.05),rng.uniform(.18,.55),rng.choice(['#a9b3a6','#8d9a98','#c2b99e']),seed=i)
for i,(x,y) in enumerate(spots(20,-9,9,-11.5,12.5,.9)):shroom(g,(x,y,0),rng.uniform(.35,.8),rng.uniform(.25,.5),['#3fd0d8','#f5b52e','#6fe0c0'][i%3],tilt=rng.uniform(-.25,.25),yaw=rng.uniform(0,6))
for i in range(26):
    x=-7+i*.56;leaf(g,(x,-10.75,-.1),rng.uniform(1.0,1.5),rng.uniform(.3,.42),rng.uniform(-.5,.5),rng.uniform(.7,1.),rng.choice(['#3fa08a','#6cc4a0','#2a7f86']),rng.choice(['#1c5f66','#17506a']),.5)
# back scene: terracotta pots, big leaves, lanterns
def pot(x,y,k):
    lathe(g,[(.62*k,0),(.82*k,1.1*k),(.95*k,1.12*k),(1.0*k,1.4*k),(.86*k,1.42*k),(.8*k,1.2*k),(.01,1.18*k)],['#4d423c','#6b5a4e','#786658','#8a7868','#6b5a4e','#2f4a48','#2f4a48'],24,(x,y,0))
    for q in range(13):leaf(g,(x,y,1.2*k),rng.uniform(1.2,2.2)*k,.36*k,q*.49+rng.uniform(-.2,.2),rng.uniform(.6,1.2),'#4aa894','#1a5a68',.8)
pot(-4.9,10.2,1.);pot(5.3,9.6,.85);pot(8.2,1.5,.9);pot(-8.3,-3.2,.95)
for x,y,a in[(-1.8,10.6,.5),(1.4,10.9,-.4),(3.4,10.8,-.8),(-3.4,11.,.9),(0,11.8,0)]:
    for q in(-.5,0,.5):leaf(g,(x,y,0),3.2,.8,a+q+math.pi*0,1.,'#2f8f8c','#124a62',.5,14,9)
for r,(yy_,h) in enumerate([(14.2,3.6),(17.5,4.6),(21.5,5.8)]):
    for k in range(13):
        x=-9.6+k*1.6+(r%2)*.8;leaf(g,(x+rng.uniform(-.3,.3),yy_,-.1),h,h*.26,math.pi+rng.uniform(-.5,.5),1.05,['#2f8f8c','#27788c','#4aa894'][k%3],'#124a62',.4,12,8)
LAN=[(-5.9,3.6),(5.95,1.2),(-5.95,-6.2),(5.95,-6.4)]
for x,y in LAN:
    tube(g,dens([[x,y,0],[x,y,1.5]],.3),.09,'#cfe6d8',7,.2)
    pass
tris=sum(len(f)-2 for f in g.f);print('verts',g.n,'tris',tris)
np.save('base2.npy',np.vstack(g.c).astype('f4'))
import os
if os.environ.get('BASE_ONLY'):sys.exit()
sc=g.obj('scenery');sc.data.materials.append(mat('st',.85))
gl=M()
for x,y in LAN:lathe(gl,[(.1,1.45),(.5,1.42),(.56,1.52),(.46,1.8),(.25,1.98),(.002,2.03)],'#7ff0e4',12,(x,y,0))
glo=gl.obj('lamps');lm=mat('lamp',.5);glo.data.materials.append(lm)
# hidden stand-ins for moving things so they ground themselves in the bake
def bake(tag):
    t0=time.time();bpy.ops.object.select_all(action='DESELECT')
    b=s.render.bake;b.use_pass_direct=b.use_pass_indirect=b.use_pass_color=True
    a=sc.data.color_attributes.new(tag,'FLOAT_COLOR','POINT');sc.data.color_attributes.active_color=a;sc.select_set(True);bpy.context.view_layer.objects.active=sc
    s.cycles.samples=int(150*Q);bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS')
    d=np.empty(len(sc.data.vertices)*4,'f4');sc.data.color_attributes[tag].data.foreach_get('color',d)
    bi=bpy.data.images.new('fb'+tag,PW,PH,float_buffer=True);n=nt.nodes.new('ShaderNodeTexImage');n.image=bi;nt.nodes.active=n
    sc.select_set(False);floor.select_set(True);bpy.context.view_layer.objects.active=floor;s.cycles.samples=int(72*Q)
    bpy.ops.object.bake(type='DIFFUSE',target='IMAGE_TEXTURES',margin=0);p=np.empty(PW*PH*4,'f4');bi.pixels.foreach_get(p)
    print(tag,round(time.time()-t0));return d.reshape(-1,4)[:,:3],p.reshape(PH,PW,4)[::-1,:,:3]
out={}
world('#7fa6e8',.62);sun=light('SUN',(5,4,10),(0,0,0),3.6,'#d6e6ff',.1);f=light('POINT',(L['toad'][0],L['toad'][1]+.2,1.5),(0,0,0),160,'#ffe9a8',.8);f2=light('AREA',(CX,-6,7),(CX,-5,0),160,'#ffc88a',4)
out['day']=bake('day')
for o in(sun,f,f2):bpy.data.objects.remove(o)
world('#27407c',.42);light('SUN',(5,5,10),(0,0,0),.75,'#8fb4ff',.3)
for x,y in LAN:light('POINT',(x*.97,y,1.3),(0,0,0),150,'#4ff0e0',.3)
light('POINT',(L['toad'][0],L['toad'][1]+.2,1.4),(0,0,0),50,'#ffe9a8',.7)
light('AREA',(CX,-6,7),(CX,-5,0),170,'#ffb878',4);light('POINT',(-3.4,-.4,1.6),(0,0,0),40,'#5fe8d8',.5);light('POINT',(1.9,3.2,1.8),(0,0,0),45,'#5fe8d8',.5)
out['night']=bake('night')
np.savez('table2.npz',v=np.array([v.co for v in sc.data.vertices],'f4'),f=np.array([[t.vertices[0],t.vertices[1],t.vertices[2]] for t in (sc.data.calc_loop_triangles() or sc.data.loop_triangles)],'i4'),day=out['day'][0],night=out['night'][0])
for k in out:np.save('floor2_%s.npy'%k,out[k][1])
# preview render
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);co.location=(CX,-24,27);co.rotation_euler=(Vector((0,-.6,0))-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=62;s.camera=co
s.render.resolution_x,s.render.resolution_y=590,1000;s.cycles.samples=24;s.render.filepath='/tmp/prev2.png';bpy.ops.render.render(write_still=True)
