"""Story panels and map for world 2, the Moon Tree."""
import sys,json;args=sys.argv[1:]
from chars2 import *
import panels as A
from panels import st,put,cam,go,place,rolly,rball,bufo,flies,garden,C1,moon
from renders import text
def mirrored(fn):
    m=M();fn(m);m.v=[v*[-1,1,1] for v in m.v];m.f=[f[::-1] for f in m.f];return m
def one(fn,at,s=1,rot=(0,0,0),**k):
    m=M();fn(m);o=put(m,'o',**{**dict(rough=.4,coat=.4),**k});o.location=at;o.scale=(s,)*3;o.rotation_euler=rot;return o
def pica(at,s=1,yaw=0,wing=.35,fold=0,lid=1.1,nod=0,sad=0,look=.35):
    R=bpy.data.objects.new('pr',None);bpy.context.scene.collection.objects.link(R);R.location=at;R.scale=(s,)*3;R.rotation_euler=(0,0,yaw)
    def P(o,l,r=(0,0,0),par=R):o.location=l;o.rotation_euler=r;o.parent=par;return o
    P(one(pica_body,(0,0,0),rough=.3),(0,0,0));H=bpy.data.objects.new('h',None);bpy.context.scene.collection.objects.link(H);P(H,(0,-.32,1.28),(nod,0,0))
    P(one(pica_head,(0,0,0),rough=.28),(0,0,0),par=H)
    for q in(-1,1):
        P(one(lambda m:pica_eye(m,look=look),(0,0,0),rough=.05,coat=1),(q*.24,-.44,.5),par=H);P(one(lambda m:toad_lid(m,r=.226,c='#39435f',c2='#1d2438'),(0,0,0)),(q*.24,-.44,.5),(-lid,q*sad,0),par=H)
        m=mirrored(pica_wing) if q<0 else M()
        if q>0:pica_wing(m)
        P(put(m,'w',rough=.35,coat=.4),(q*.72,.05,1.08),(0,-q*wing,-q*fold))
def chk(at,s=1,yaw=0,hat=1,tilt=(0,0)):
    m,e=M(),M();chick(m,e,hat)
    for o in(put(m,'c',rough=.85),put(e,'e',rough=.05,coat=1)):o.location=at;o.scale=(s,)*3;o.rotation_euler=(tilt[0],tilt[1],yaw)
def moths(P):
    for i,(x,y,z,s) in enumerate(P):
        yaw=(i*2.3)%2-1
        for f in(moth,mothwing,None):
            m=mirrored(mothwing) if f is None else M()
            if f:f(m)
            o=put(m,'m',rough=.7);w=.5+.3*math.sin(i*2);o.location=(x,y,z);o.scale=(s,)*3;o.rotation_euler=(.5,0 if f is moth else (-w if f else w),yaw)
def jarlight(at,s=1.1,p=70):one(jar,at,s,rough=.15,coat=.8,emit=1.5);light('POINT',(at[0],at[1]-.6,at[2]+.6*s),(0,0,0),p,'#ffc94a',.3)
def tree(seed=1,trunk=(0,4.5,2.6)):
    """bark ground, giant trunk with roots, sprays of leaves"""
    import geo;r=np.random.default_rng(seed);geo.rng=r;g=M();X,Y=np.arange(-9,9.1,.3),np.arange(-11.5,10,.3);V=[];C=[]
    for x in X:
        for y in Y:n=noise.noise(Vector((x*.5,y*.5,seed)));k=noise.noise(Vector((x*2,y*2,3)));V.append([x,y,.14*n+max(0,y-3)*.05]);C.append(mix('#4d4240','#6f9a78',np.clip(.35+n+k*.6,0,1)))
    g.add(V,grid_faces(len(X),len(Y)),np.array(C))
    if trunk:
        x0,y0,R=trunk;n,k=40,72;V=[];C=[]
        for i in range(n):
            z=-.3+i*.32;fl=1+1.25*math.exp(-z*1.1)
            for j in range(k):
                a=2*math.pi*j/k;b=math.sin(a*9+math.sin(z*.6)*1.2)*.5+.5*noise.noise(Vector((math.cos(a)*3,math.sin(a)*3,z*.5)));rt=1+(fl-1)*(.45+.75*max(0,math.sin(a*5+.8)));rr=R*rt*(1+.05*b);V.append([x0+rr*math.cos(a),y0+rr*math.sin(a),z]);C.append(mix('#4a3a3c','#a5846c',np.clip(.45+b*.7,0,1)))
        g.add(V,grid_faces(n,k,True),np.array(C))
        for i in range(9):shroom(g,(x0+r.uniform(-2.6,2.6),y0-R-1.1+r.uniform(-.3,.3),.02),r.uniform(.3,.8),r.uniform(.25,.5),['#22c3cc','#f5b52e'][i%2],spots='#e6fff8')
    for i in range(16):
        q=-1 if i%2 else 1;x=q*r.uniform(3.6,5.4);z=r.uniform(-.1,.1);[leaf(g,(x,r.uniform(.5,4),z),r.uniform(1.4,3.4),r.uniform(.35,.7),q*r.uniform(-.3,.9)+math.pi,1.1,['#2f8f8c','#3fa08a','#57b48c'][i%3],'#154a66',.6,12,8) for _ in range(2)]
    for i in range(420):
        x,y=r.uniform(-6,6),r.uniform(-4.5,5)
        if abs(x)<1.9 and y<1.5:continue
        blade(g,(x,y,0),r.uniform(.2,.6),r.uniform(.02,.045),r.uniform(0,6.28),r.uniform(.2,.8),'#1f5a5a',r.choice(['#7fd0b0','#4fb09a']))
    o=g.obj('tr');o.data.materials.append(mat('tr',.8))
def crown(seed=1,nest=(0,1.2,0),s=1.):
    """a mossy bough up in the leaves, with the nest"""
    import geo;r=np.random.default_rng(seed);geo.rng=r;g=M()
    p=smooth_path([[-8,2.4,-.9],[-3.5,1.2,-1.0],[0,.6,-1.05],[3.5,1.1,-.85],[8,2.2,-.2]],10);tube(g,p,1.12,'#a5846c',26,.1,1.0,'#4a3a3c');tube(g,p+[0,-.12,.2],1.0,'#7cc48c',22,.18,.98,'#3f7a68')
    for i in range(60):
        x=r.uniform(-6.5,6.5);y=r.uniform(2.6,5);z=r.uniform(-2.5,6)
        if abs(x)<2.6 and z>1.2 and z<5.5:continue
        a=r.uniform(0,6.28);[leaf(g,(x,y,z),r.uniform(.9,1.8),r.uniform(.25,.42),a+q*1.1,r.uniform(.2,.9),r.choice(['#2f8f8c','#3fa08a','#57b48c','#27788c']),'#154a66',.7,8,6) for q in range(5)]
    for i in range(14):
        x=r.uniform(-5,5);y=r.uniform(-1.0,-.6)
        if abs(x)>1.7:[leaf(g,(x,y,-.25),r.uniform(.4,.8),.16,r.uniform(0,6.28),.8,'#8fd8b4','#2f8078',.6,7,5) for _ in range(4)]
    if nest:
        for ring in range(6):
            for k in range(40):
                a=k/40*6.283+r.uniform(-.1,.1);rr=s*(1.25+.11*ring+r.uniform(-.07,.07));z=.02+.13*ring*s;c=np.array([nest[0]+rr*math.cos(a),nest[1]+rr*math.sin(a),nest[2]+z]);t=np.array([-math.sin(a),math.cos(a),r.uniform(-.25,.25)])*r.uniform(.3,.5)*s;tube(g,[c-t,c+[0,0,.03],c+t],r.uniform(.03,.055)*s,r.choice(['#c9a878','#a8835a','#8a6844','#e0c398']),6)
    o=g.obj('cr');o.data.materials.append(mat('cr',.8))
def stars(n=40,seed=4,y=7):
    r=np.random.default_rng(seed);m=M()
    for _ in range(n):sphere(m,(r.uniform(-6,6),y,r.uniform(2.5,8)),r.uniform(.012,.035),'#ffffff',6,5)
    put(m,'st',emit=4)
def mglow(at,p=120,s=.6):light('POINT',at,(0,0,0),p,'#ffe9a8',s)
P={}
def p(n):
    def d(f):P[n]=f;return f
    return d
NIGHT=dict(sky='#1f3a78',sk=.45,key=('#8fb0ff',210))
@p('b1')
def _():st(**NIGHT);garden(11);rolly('sad',(-1.15,-.4,0),.82,.25);bufo((1.35,.5,0),1.05,-.15,lid=1.05,look=.9);jarlight((.25,-1.6,0),.9,60);moths([(-2,-1.2,3.2,1.5),(-.2,-.9,3.7,1.8),(1.5,-1.4,3.3,1.5),(2.3,-.6,4.2,1.3),(-1.1,.2,4.6,1.3),(-1.25,-1.5,2.7,1.2),(.6,.4,4.7,1.1)]);C1()
@p('b2')
def _():
    st(**NIGHT);tree(2,(.6,6.2,2.3));rolly('brave',(-1.3,-.3,0),.72,.35);one(feather,(.75,-1.3,2.2),1.5,(.9,.5,.5),rough=.6,emit=.25);mglow((.75,-2.2,2.4),18,.3)
    f=M();[feather(f)];o=put(f,'f2',rough=.6);o.location=(2.0,.6,4.3);o.scale=(.8,)*3;o.rotation_euler=(.6,-.5,-.8);jarlight((-2.4,-1.2,0),.7,45);C1()
@p('b3')
def _():
    st(**NIGHT);tree(3,(.2,5.6,2.7));rball((0,-.4,1.75),.62,(-.15,.25,.1));d=M()
    for i in range(12):a=i/12*6.283;sphere(d,(.75*math.cos(a),-.4+.45*math.sin(a),.12),.17,'#c9b89a',8,6)
    put(d,'d',rough=1);bufo((2.0,-.2,0),.72,-.5,lid=1.1,look=.8);jarlight((1.2,-1.5,0),.7,50);mglow((0,-3,3),40,.5);cam((.2,-13,1.3),(0,0,2.9),50)
@p('b4')
def _():st(**NIGHT);tree(4,(-2.6,6,2.2));bufo((.15,.3,0),1.75,0,lid=1.35,mouth='open',look=.55);jarlight((-1.6,-1.7,0),1.2,110);rolly('joy',(1.85,-1.5,0),.5,-.45);cam((.2,-13,2.6),(0,0,1.75),60)
@p('b5')
def _():
    st(sky='#2c4f96',sk=.5,key=('#a9c4ff',320));tree(5,(-2.2,5.4,2.3));bufo((.7,.2,0),1.2,.1,lid=1.4,mouth='open',look=1.2);rball((.1,-.7,4.6),.8,(-.4,.3,.35));t=M()
    for i in range(13):sphere(t,(.62-.035*i+.12*math.sin(i*2.1),-.5,1.6+.17*i),.26-.012*i,'#e8f2ff' if i%2 else '#ffd98a',10,8)
    put(t,'t',rough=1);jarlight((-1.5,-1.2,0),1,90);mglow((.1,-2.4,4.6),40,.4);C1()
@p('d1')
def _():st(sky='#24508a',sk=.5,key=('#a9c4ff',300));tree(6,(1.5,6,2.4));rolly('joy',(-1.0,.1,0),.95,.4);one(egg,(1.15,-.9,.92),3.1,(.12,.25,.3),rough=.35);flies([(.1,-1.2,2.9,1.1)],14);moths([(2.0,.2,3.2,1.3)]);C1()
@p('d2')
def _():st(sky='#24508a',sk=.55,key=('#b9d0ff',300));stars();crown(2,(.35,1.5,-.05));mglow((.35,.2,.7),190);mglow((.35,1.4,.6),160);pica((.35,1.5,.55),1.18,0,wing=.75,lid=.72,sad=-.4);rolly('brave',(-1.85,-.7,.05),.5,.5);one(egg,(-2.65,-.9,.36),1.15,(.1,.2,.1),rough=.35);C1()
@p('f1')
def _():
    st(sky='#24508a',sk=.55,key=('#b9d0ff',300));stars();crown(3,(.6,1.7,-.05));one(moonball,(.6,1.5,.85),1.05,rough=1,emit=1.1);mglow((.6,-.3,1.0),170);pica((.6,2.0,1.35),1.1,0,wing=-.35,fold=.35,lid=.3,nod=.22);rolly('sad',(-1.75,-.6,.05),.62,.5);one(egg,(-2.5,-1.3,.3),1.1,(.1,.2,.1),rough=.35);C1()
@p('f2')
def _():
    st(sky='#24508a',sk=.55,key=('#ffe2b0',420));crown(4,None);rolly('joy',(-1.5,.2,.1),.82,.5);one(egg,(.95,-.6,1.4),4.4,(.05,.12,.1),rough=.35);c=M();r=np.random.default_rng(2);pts=[]
    for i in range(26):
        a=-math.pi+i/25*math.pi;e=.42+(.16 if i%2 else -.14)+r.uniform(-.04,.04);d=np.array([math.cos(a)*math.cos(e)*.95,math.sin(a)*math.cos(e)*.95,math.sin(e)*1.08]);pts.append(d*1.29)
    tube(c,pts,.045,'#2a3440',6);o=put(c,'ck',rough=.8);o.location=(.95,-.6,1.4);o.rotation_euler=(.05,.12,.1);s=M()
    for i in range(12):a=i/12*6.283;tube(s,[[1.0+1.75*math.cos(a),0,1.5+1.85*math.sin(a)],[1.0+2.1*math.cos(a),0,1.5+2.2*math.sin(a)]],.05,'#ffe28a',6)
    put(s,'s',emit=2.5);C1()
@p('f3')
def _():
    st(sky='#24508a',sk=.55,key=('#ffe2b0',420));crown(5,None);rball((-1.35,.0,1.05),.95,(.25,.25,.1));chk((1.15,-.5,.42),1.45,-.2,1,(-.7,.5));h=M()
    for i,(x,z,sz) in enumerate(((.1,3.1,.22),(.55,3.6,.3),(-.2,4.1,.38))):
        for q in(-1,1):sphere(h,(x+q*sz*.42,-.6,z),sz*.55,'#ff6a5e',14,10,(1,.5,1))
        lathe(h,[(.002,-sz*1.15),(sz*.5,-sz*.55),(sz*.9,-.02)],'#ff6a5e',16,(x,-.6,z))
    put(h,'h',rough=.3,coat=.6);flies([(2.3,.2,3.4,1)],14);C1()
@p('f4')
def _():st(sky='#1a3468',sk=.4,key=('#8fb0ff',150));crown(6,None);chk((-1.25,-.5,.15),1.25,.3);bufo((1.25,.5,.1),1.2,-.22,lid=.95,look=.15);jarlight((-.05,-1.5,.1),1.25,130);C1()
@p('f5')
def _():
    st(sky='#2f5fae',sk=.7,key=('#d6e6ff',420));stars(60);crown(7,None);moon((.2,5.5,5.7),1.05,2.4);mglow((.2,2,5.4),320,1)
    pica((1.0,.6,.0),.82,-.1,wing=.05,fold=-.2,lid=1.35,nod=-.3,look=.9);chk((-.05,-.35,.1),.68,0,1,(-.25,0));rolly('joy',(-1.05,-.2,.05),.52,.1);bufo((-2.35,.5,.0),.72,.2,lid=1.35,look=1.25);cam((.2,-13,2.3),(0,0,3.0),52)
@p('f6')
def _():
    st(sky='#1a2f66',sk=.55,key=('#8fa8f0',170));stars(50);g=M();n,k=26,60;V=[];C=[]
    for i in range(n):
        for j in range(k):
            r_=i/(n-1);a=2*math.pi*j/k;z=2.75*math.sqrt(max(0,1-r_**2))+.12*noise.noise(Vector((r_*4*math.cos(a),r_*4*math.sin(a),2)));V.append([.5+3.7*r_*math.cos(a),5+2.6*r_*math.sin(a),z-.1]);C.append(mix('#2a6a58','#4a9a62',.5+noise.noise(Vector((V[-1][0]*1.5,V[-1][1]*1.5,1)))))
    g.add(np.array(V),grid_faces(n,k,True),np.array(C));r=np.random.default_rng(1)
    for _ in range(260):
        q=int(r.integers(k,len(V)));blade(g,V[q],r.uniform(.12,.34),.03,r.uniform(0,6.28),r.uniform(.2,.8),'#256b48','#7fc46a')
    X,Y=np.arange(-9,9.1,.5),np.arange(-6,14,.5);g.add([[x,y,.12*noise.noise(Vector((x*.4,y*.4,0)))] for x in X for y in Y],grid_faces(len(X),len(Y)),lin('#235a4c'));o=g.obj('hl');o.data.materials.append(mat('hl',.8))
    e=M()
    for q in(-1,1):tube(e,[[.5+q*1.05+.5*math.cos(a),2.62-.0*a,1.35-.26*math.sin(a)] for a in np.linspace(0,math.pi,14)],.055,'#0f2a2c',8)
    smile(e,(.5,2.4,.8),.32,.2,c='#0f2a2c',r=.045);put(e,'ey',rough=.6)
    for i,(x,z,s_) in enumerate(((2.3,3.3,.7),(2.9,4.2,1.0),(2.3,5.3,1.4))):text('Z',(x-.4,2.2,z),s_,.05,.0,'#dfeaff',.15*(-1)**i,.02)
    light('AREA',(.5,13,1.5),(.5,5,1),500,'#ff9a4a',6);rolly('sad',(-1.6,-1.0,0),.5,-.3);bufo((-2.6,-.4,0),.62,-.35,lid=1.1);chk((-.75,-1.3,0),.5,-.3);C1()
def wmap():
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from scipy.spatial import cKDTree
    S=st((1080,1800),34,'#6f94d0',.55,('#ffc27d',10));light('SUN',(5,-1,8),(0,0,0),2.6,'#cfe0ff',.1)
    N=[(1.4,-8.7),(-.7,-7.7),(-1.7,-6.0),(.0,-4.9),(1.7,-3.7),(.9,-2.0),(-1.0,-1.3),(-1.8,.4),(-.1,1.5),(1.7,2.5),(.9,4.2),(-.9,5.4)]
    path=smooth_path([[1.9,-10.8,0]]+[[*n,0] for n in N]+[[-.6,8,0]],16);r=np.random.default_rng(8);import geo;geo.rng=r;pc=np.array([-.5,7.6])
    g=M();X,Y=np.arange(-7,7.01,.085),np.arange(-12.5,15,.085);q=np.array([[x,y] for x in X for y in Y]);d=cKDTree(path[:,:2]).query(q)[0]
    n=np.array([noise.noise(Vector((x*.6,y*.35,1))) for x,y in q]);n2=np.array([noise.noise(Vector((x*3,y*1.6,5))) for x,y in q]);gr=np.sin((q[:,0]+.5*np.sin(q[:,1]*.5)+n*1.4)*8+n2*2)
    c=mix('#4a3a40','#8a6c5c',.5+n*.9+n2*.3)*(1-.5*np.clip(gr-.2,0,1)[:,None]);ms=np.clip((n2+n-.32)*4,0,1)[:,None]*.8;c=c*(1-ms)+mix('#2f7f70','#7cc48c',.5+n2)*ms
    k=np.clip((.5+n2*.12-d)*9,0,1)[:,None];c=c*(1-k)+mix('#d9c7a4','#f6ead0',.5+n2)*k
    # climb from dark roots to a moonlit crown
    up=np.clip((q[:,1]+11)/21,0,1)[:,None];c=c*(.62+.6*up);z=.14*n+.07*gr-np.clip(.5-d,0,1)*.12;g.add(np.c_[q,z],grid_faces(len(X),len(Y)),c)
    ok=lambda x,y,m:np.hypot(*(path[:,:2]-[x,y]).T).min()>m and math.hypot(x-pc[0],y-pc[1])>2.0
    def sc(n,m,f):
        i=0
        while i<n:
            a,b=r.uniform(-5.4,5.4),r.uniform(-11.5,13.5)
            if ok(a,b,m):f(a,b,i);i+=1
    sc(110,.95,lambda x,y,i:[leaf(g,(x,y,0),r.uniform(.5,1.1),r.uniform(.15,.28),r.uniform(0,6.28),r.uniform(.5,1.1),r.choice(['#3fa08a','#6cc4a0','#2f8f8c','#a4e0c0' if y>2 else '#2a7f86']),'#17506a',.8) for _ in range(5)])
    sc(30,.85,lambda x,y,i:shroom(g,(x,y,0),r.uniform(.25,.6),r.uniform(.2,.45),['#22c3cc','#f5b52e','#6fe0c0'][i%3],spots='#e6fff8',yaw=r.uniform(0,6),tilt=r.uniform(-.2,.2)))
    sc(16,.8,lambda x,y,i:flower(g,(x,y,0),r.uniform(.3,.5),r.uniform(.17,.26),'#d8ecff','#ffd96a',8,0,.6))
    for x,y in N:lathe(g,[(.62,-.1),(.6,.1),(.52,.14),(.002,.15)],['#5d4840','#a5846c','#f0dcb4','#f6e8c8'],30,(x,y,0),.05)
    for ring in range(6):
        for k in range(44):a=k/44*6.283+r.uniform(-.1,.1);rr=1.3+.08*ring+r.uniform(-.07,.07);cc=np.array([pc[0]+rr*math.cos(a),pc[1]+rr*math.sin(a),.05+.1*ring]);t=np.array([-math.sin(a),math.cos(a),r.uniform(-.2,.2)])*r.uniform(.3,.45);tube(g,[cc-t,cc+[0,0,.03],cc+t],r.uniform(.03,.05),r.choice(['#c9a878','#a8835a','#e0c398']),6)
    for i in range(24):leaf(g,(-6+i*.52,10.6+(i%2)*.7,-.1),r.uniform(2.6,3.8),.75,math.pi+r.uniform(-.6,.6),1.0,r.choice(['#2f8f8c','#3fa08a','#57b48c']),'#154a66',.4,12,8)
    o=g.obj('map');o.data.materials.append(mat('mp',.8));one(moonball,(pc[0],pc[1],.45),.95,rough=1,emit=1.2);light('POINT',(pc[0],pc[1]-1.6,1.4),(0,0,0),120,'#ffe9a8',.5);pica((pc[0],pc[1]+.35,.95),.8,0,wing=.2,lid=.6,look=.8);bufo((2.55,-9.6,0),.45,-.3,lid=1.2,look=.8)
    cam((0,-19,24),(0,-1.1,0),60,17.6);S=bpy.context.scene;bpy.context.view_layer.update()
    json.dump([[round(w2c(S,S.camera,Vector((x,y,.14))).x,4),round(1-w2c(S,S.camera,Vector((x,y,.14))).y,4)] for x,y in N],open('../src/map2.json','w'));go('map2')
if __name__=='__main__':
    for n in(args or [*P,'map']):
        if n=='map':wmap()
        else:P[n]();go(n)
