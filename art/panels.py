"""Story panels and the world map, rendered in Cycles."""
import sys,json;args=sys.argv[1:]
from chars import *
import chars
import renders as RR
def st(res=(864,1080),samples=48,sky='#27406e',sk=.5,key=('#ffb06a',300),film=False):
    S=reset(samples);chars.S=S;S.render.resolution_x,S.render.resolution_y=res;S.render.film_transparent=False;world(sky,sk*1.7)
    light('AREA',(2,-10,5),(0,0,1.6),key[1]*.75,'#ffe0bd',5)
    light('AREA',(-5,-5,8),(0,0,1),key[1]*1.6,key[0],3);light('AREA',(4,6,6),(0,0,1.5),220,'#6fb0ff',4);return S
put,cam=RR.put,RR.cam
def go(n):bpy.context.scene.render.filepath=f'/tmp/p_{n}.png';bpy.ops.render.render(write_still=True);print('done',n,flush=True)
def place(objs,at,s=1,yaw=0,tilt=0):
    for o in objs:o.location=at;o.scale=(s,s,s);o.rotation_euler=(tilt,0,yaw)
def rolly(pose,at,s=1,yaw=0):
    m,g,e=M(),M(),M();hero(m,g,e,pose);place([put(m,'soft',rough=.55,sss=.12),put(g,'gloss',rough=.32,coat=.5),put(e,'eye',rough=.05,coat=1)],at,s,yaw)
def rball(at,s,rot):
    m,e,t=M(),M(),M();ball(m,1);eyes(e,1,sx=.32,y=-.83,z=.36,s=.31);smile(t,(0,-1.02,-.02),.26,.24,r=.045)
    for o in(put(m,'b',rough=.3,coat=.6),put(e,'e',rough=.05,coat=1),put(t,'s',rough=.5)):o.location=at;o.scale=(s,s,s);o.rotation_euler=rot
def bufo(at,s=1,yaw=0,lid=.9,mouth='lip',glow=0,sad=0,look=.35):
    b=toad_body();O=[put(b,'td',rough=.38,coat=.45)]
    for q in(-1,1):
        m=M();toad_eye(m,look=look);l=M();toad_lid(l)
        for mm,isl in((m,0),(l,1)):
            R=Rx(-lid if isl else 0);R=(Ry(q*sad)@R) if isl else R
            k=M();k.merge(mm,lambda v,R=R:v@R.T+np.array([q*.5,-.56,1.44]));O.append(put(k,'e' if not isl else 'l',rough=.06 if not isl else .4,coat=1 if not isl else .4))
    k=M()
    if mouth=='lip':smile(k,(0,-1.0,.86),.66,.34,c='#33501f',r=.04)
    elif mouth=='sad':smile(k,(0,-1.02,.62),.42,-.3,c='#33501f',r=.04)
    else:
        sphere(k,(0,-.98,.6),.62,'#8a1830',34,20,(1.05,.42,.72),fn=lambda U:np.array([mix('#6b1026','#ff8c92',np.clip((-.1-u[2]-.5*u[0]**2)*5,0,1)) for u in U]))
    O.append(put(k,'k',rough=.4,coat=.3))
    if glow:
        g=M();sphere(g,(0,-.62,.42),.62,'#ffa21f',30,18,(1.12,.7,.66));O.append(put(g,'gl',rough=.5,emit=glow*.42))
        v=Rz(yaw)@np.array([0,-1.6,.6])*s+np.array(at);light('POINT',v,(0,0,0),46*glow*s*s,'#ffc04a',.4)
    place(O,at,s,yaw)
def flies(L_,power=7):
    m,g=M(),M()
    for i,(x,y,z,s) in enumerate(L_):
        firefly(m,g,(x,y,z),s,yaw=(i*1.7)%1.6-.8)
        if i%2==0:light('POINT',(x,y-.1,z),(0,0,0),power*s*3,'#ffd66a',.12)
    put(m,'ff',rough=.4);put(g,'fg',rough=.5,emit=6)
def garden(seed=1,back=1,grass=700,pond=None):
    chars.rng=rng=np.random.default_rng(seed);import geo;geo.rng=rng
    g=M();X,Y=np.arange(-9,9.1,.4),np.arange(-6,12,.4)
    V=[];C=[]
    for x in X:
        for y in Y:
            V.append([x,y,-.05+.1*noise.noise(Vector((x*.5,y*.5,seed)))+max(0,y-3)*.08]);C.append(mix('#2a6a38','#4f9a40',.5+noise.noise(Vector((x*.8,y*.8,2)))))
    g.add(V,grid_faces(len(X),len(Y)),np.array(C))
    for _ in range(grass):
        x,y=rng.uniform(-6,6),rng.uniform(-4.5,8)
        if abs(x)<1.7 and -4.5<y<1.2:continue
        if pond and math.hypot(x-pond[0],(y-pond[1]))<pond[2]+.3:continue
        blade(g,(x,y,-.03),rng.uniform(.3,.9),rng.uniform(.03,.05),rng.uniform(0,6.28),rng.uniform(.2,.8),'#256b38',rng.choice(['#8fd24e','#6cbf47','#4aa64a']))
    for k in range(16):
        x=-6.5+k*.87;leaf(g,(x,rng.uniform(3.4,5),-.1),rng.uniform(3.2,5.2),rng.uniform(.6,.95),math.pi+rng.uniform(-.7,.7),1.15,rng.choice(['#3fa35a','#2f8f58','#57b45a']),'#176a4c',.35,12,8)
    for x,y,h,r,c in((-2.9,1.7,1.3,.85,'#ea3f3a'),(-3.7,.4,.7,.5,'#f5b52e'),(3.2,2.0,1.6,.95,'#ea3f3a'),(3.6,.2,.6,.45,'#4ab0c9')):shroom(g,(x,y,0),h,r,c,tilt=rng.uniform(-.1,.1),seg=30)
    for x,y in((-2.4,-1.6),(2.7,-1.9),(-3.2,-2.6),(2.2,1.6)):flower(g,(x,y,0),rng.uniform(.6,.9),.36,'#fff4e2','#ffbf2b',9,0,.9)
    for i in range(6):stone(g,(rng.uniform(-4,4),rng.uniform(-3.4,-2.2),.05),rng.uniform(.15,.32),'#9aa8a0',seed=i)
    if pond:
        w=M();lathe(w,[(.002,.03),(pond[2]*.5,.03),(pond[2],.03)],'#1b7f94',48,(pond[0],pond[1],0));put(w,'w',rough=.08,coat=1)
        for i in range(26):a=i/26*6.283;stone(g,(pond[0]+pond[2]*1.04*math.cos(a),pond[1]+pond[2]*1.0*math.sin(a),.05),rng.uniform(.17,.3),rng.choice(['#a9b3a6','#c2b99e']),seed=i)
        l=M();lathe(l,[(.002,.09),(.9,.1),(1.55,.16)],['#8fd052','#6fbf4c','#3f9a4c'],40,(pond[0],pond[1],0));put(l,'lp',rough=.5)
    o=g.obj('gd');o.data.materials.append(mat('gd',.75))
FL=[(-1.9,-.6,2.6,1.1),(-1.1,.6,3.6,.9),(1.7,-.4,3.2,1.2),(.5,1,4.2,.8),(2.4,.8,2.3,.9),(-2.6,.8,1.9,.8),(1.3,-1.2,1.2,.9),(-1.5,-1.4,1.0,1.0),(2.5,1.4,4.1,.7),(-2.5,1.5,4.3,.8)]
C1=lambda:cam((.4,-13,3.0),(0,0,1.9),58)
def moon(at,r,e=2.2):
    m=M();sphere(m,at,r,'#fff3c4',30,20,fn=lambda U:np.array([mix('#fff6d2','#e8d28e',np.clip(noise.noise(Vector((u*2.2).tolist()))*2,0,1)) for u in U]));put(m,'mn',emit=e)
P={}
def p(n):
    def d(f):P[n]=f;return f
    return d
@p('i1')
def _():st(sky='#3a4f86',sk=.7,key=('#ffbe7a',520));garden(1);rolly('joy',(0,0,0),1.0);flies(FL,9);C1()
@p('i2')
def _():st(sky='#2c4276',sk=.5,key=('#9fb8ff',260));garden(2);bufo((0,.6,0),2.05,0,lid=1.15,mouth='open',look=.1);flies([(-1.0,-2.0,1.6,.9),(.1,-2.3,1.1,1.0),(1.1,-2.1,1.9,.8),(-.4,-2.4,2.3,.7),(1.9,-1.8,2.9,.8),(-1.9,-1.6,2.9,.9)],9);cam((.3,-13,2.6),(0,0,1.8),58)
@p('i3')
def _():st(sky='#141f40',sk=.4,key=('#6f8fe0',90));garden(3);bufo((1.35,1.5,.0),1.15,.2,lid=.75,glow=2.4);rolly('sad',(-1.35,-1.6,0),.8,.35);C1()
@p('i4')
def _():
    st(sky='#2a3c74',sk=.55,key=('#ffc27d',420));garden(4,grass=900);rball((.1,-.8,1.15),1.12,(.25,.3,.1));flies([(1.75,-1.2,2.7,1.2)],14)
    d=M()
    for i in range(16):a=.3*i;sphere(d,(-1.5-.13*i+.2*math.sin(i*2),-.3+.4*math.cos(i*3),.18+.12*(i%4)),.24-.008*i,'#c9a26a',10,8)
    put(d,'dust',rough=1);C1()
@p('c2')
def _():
    st(sky='#2d4480',sk=.55,key=('#ffc27d',360));garden(5);rolly('brave',(1.25,.2,0),.85,-.3)
    for x,y,s,r in((-1.5,-.9,1.9,.2),(-.55,-1.8,1.5,.5),(-2.2,-2.0,1.3,.1)):
        m=M();sphere(m,(0,0,.3),.38,'#e8332f',26,18,(.95,1,.9),fn=lambda U:np.array([lin(NAVY) if (abs(u[0])<.05 and u[1]>-.5) or any((u[0]-a)**2+(u[2]-b)**2<.03 for a,b in((.45,.55),(-.45,.55),(.65,.1),(-.65,.1))) else lin('#e8332f') for u in U]));sphere(m,(0,-.28,.26),.22,NAVY,18,12)
        for q in(-1,1):sphere(m,(q*.1,-.43,.33),.1,'#ffffff',14,10);sphere(m,(q*.09,-.51,.34),.055,NAVY,8,6);tube(m,smooth_path([[q*.08,-.35,.46],[q*.14,-.45,.62],[q*.2,-.5,.7]],4),.02,NAVY,6);sphere(m,(q*.2,-.5,.7),.04,NAVY,6,5)
        place([put(m,'lb',rough=.25,coat=.8)],(x,y,0),s,r)
    flies([(.1,-1.1,3.1,1.1)],14);C1()
@p('c3')
def _():st(sky='#16244c',sk=.4,key=('#7f9cf0',110));garden(6,pond=(.4,1.0,2.6));bufo((.5,1.1,.15),1.45,0,lid=-.55,glow=2.4);rolly('brave',(-1.75,-2.2,0),.66,.45);C1()
@p('e1')
def _():
    st(sky='#3a4f86',sk=.6,key=('#ffbe7a',420));garden(7,pond=(0,1.2,2.6));bufo((0,1.1,.15),1.6,0,lid=1.2,mouth='open',look=.5)
    r=np.random.default_rng(3);flies([(r.uniform(-2.4,2.4),r.uniform(-1.6,.2),r.uniform(2.6,5.0),r.uniform(.6,1.15)) for _ in range(20)]+[(-.3,-1.2,1.7,.9),(.5,-1.4,2.2,1)],7);C1()
@p('e2')
def _():
    st(sky='#1a2850',sk=.5,key=('#86a4f0',230));garden(8);bufo((0,.2,0),1.35,0,lid=.95,mouth='sad',sad=.5,look=.45)
    t=M();lathe(t,[(.002,-.14),(.09,-.1),(.12,0),(.08,.12),(.002,.28)],'#7fd4ff',16,(-.98,-1.25,1.22));put(t,'tr',rough=.03,coat=1,emit=.5);cam((.4,-13,3.2),(0,0,1.35),70)
@p('e3')
def _():
    st(sky='#2c4276',sk=.5,key=('#ffbe7a',240));garden(9);bufo((1.15,.5,0),1.25,-.22,lid=.95,look=.2);rolly('joy',(-1.35,-.3,0),.8,.35)
    j=M();jar(j);place([put(j,'jr',rough=.15,coat=.8,emit=1.6)],(.05,-1.9,0),1.35);light('POINT',(.05,-2.6,1.0),(0,0,0),60,'#ffc94a',.3);flies([(.05,-1.7,1.75,1.0)],16);C1()
@p('e4')
def _():
    st(sky='#1c2c60',sk=.55,key=('#8fa8f0',130));garden(10,grass=500);bufo((1.2,.4,0),.8,.0,lid=1.1,look=1.25);rolly('sad',(-1.1,.1,0),.52)
    moon((.75,2.2,5.35),.72);b=M();D='#10182e'
    sphere(b,(.55,2.0,6.75),.55,D,24,16,(1.5,.7,.62));sphere(b,(-.4,1.9,7.02),.33,D,18,12);lathe(b,[(.12,0),(.002,.42)],'#e0a030',10,(0,0,0),fn=lambda V,C:((V@Ry(-math.pi/2-.2).T)+[-.68,1.85,6.98],C));sphere(b,(-.52,1.6,7.1),.07,'#ffffff',8,6)
    for q in(-1,1):leaf(b,(.6,2.0,6.9),2.3,.62,-q*1.45+.0,.55,D,D,-.25,12,6)
    leaf(b,(1.2,2,6.7),1.3,.28,-1.57,.1,'#f0f2ff',D,.1,8,5)
    for q in(-.2,.2):tube(b,[[.6+q,2.0,6.35],[.72+q,2.1,5.95]],.05,'#e0a030',6)
    put(b,'bird',rough=.6);cam((.3,-14,2.2),(0,0,3.5),46)
def wmap():
    from bpy_extras.object_utils import world_to_camera_view as w2c
    S=st((1080,1800),64,'#9fb4c8',.55,('#ffc27d',10));light('SUN',(-6,-2,8),(0,0,0),3.6,'#ffd29a',.1)
    N=[(-1.3,-8.6),(.9,-7.5),(1.7,-5.8),(-.1,-4.7),(-1.7,-3.4),(-.9,-1.8),(1.1,-1.1),(1.8,.6),(.1,1.6),(-1.7,2.6),(-.9,4.3),(.9,5.6)]
    path=smooth_path([[-1.9,-10.8,0]]+[[*n,0] for n in N]+[[.6,8,0]],16);r=np.random.default_rng(5);import geo;geo.rng=r
    g=M();X,Y=np.arange(-7,7.01,.085),np.arange(-12.5,15,.085);from scipy.spatial import cKDTree
    q=np.array([[x,y] for x in X for y in Y]);d=cKDTree(path[:,:2]).query(q)[0];pc=np.array([.5,7.6]);dp=np.hypot(q[:,0]-pc[0],(q[:,1]-pc[1])*1.15)
    n=np.array([noise.noise(Vector((x*.6,y*.6,1))) for x,y in q]);n2=np.array([noise.noise(Vector((x*3,y*3,5))) for x,y in q])
    c=mix('#2d7540','#5fae46',.5+n+n2*.3);k=np.clip((.5+n2*.12-d)*9,0,1)[:,None];c=c*(1-k)+mix('#b98a50','#dcb074',.5+n2)*k;k=np.clip((2.05+n2*.1-dp)*9,0,1)[:,None];c=c*(1-k)+mix('#1a7f94','#38b4b4',.5+n2+n)*k
    z=.12*n-np.clip(.5-d,0,1)*.12-np.clip(2.05-dp,0,1)*.2;g.add(np.c_[q,z],grid_faces(len(X),len(Y)),c)
    ok=lambda x,y,m:np.hypot(*(path[:,:2]-[x,y]).T).min()>m and math.hypot(x-pc[0],(y-pc[1])*1.15)>2.15
    def sc(n,m,f,x=5.4,y0=-11.5,y1=13.5):
        i=0
        while i<n:
            a,b=r.uniform(-x,x),r.uniform(y0,y1)
            if ok(a,b,m):f(a,b,i);i+=1
    sc(1500,.55,lambda x,y,i:blade(g,(x,y,-.03),r.uniform(.2,.5),r.uniform(.02,.04),r.uniform(0,6.28),r.uniform(.2,.8),'#256b38',r.choice(['#8fd24e','#6cbf47','#b4dc58'])))
    sc(70,.95,lambda x,y,i:[leaf(g,(x,y,0),r.uniform(.5,1.0),r.uniform(.13,.24),r.uniform(0,6.28),r.uniform(.6,1.1),r.choice(['#5cb84a','#83cc4e','#2f9a58']),'#1f6f4b',.8) for _ in range(5)])
    sc(26,.85,lambda x,y,i:shroom(g,(x,y,0),r.uniform(.25,.7),r.uniform(.22,.5),['#ea3f3a','#f5b52e','#4ab0c9'][i%3],yaw=r.uniform(0,6),tilt=r.uniform(-.2,.2)))
    sc(44,.75,lambda x,y,i:flower(g,(x,y,0),r.uniform(.3,.6),r.uniform(.17,.28),*[('#fff4e2','#ffbf2b'),('#ff8a6b','#ffe08a'),('#8fc7f2','#fff0b0')][i%3],8,0,.6));sc(40,.62,lambda x,y,i:stone(g,(x,y,.02),r.uniform(.1,.3),'#a9b3a6',seed=i))
    for i in range(34):a=i/34*6.283;stone(g,(pc[0]+2.08*math.cos(a),pc[1]+1.82*math.sin(a),.02),r.uniform(.13,.24),r.choice(['#a9b3a6','#c2b99e']),seed=i)
    for x,y in N:lathe(g,[(.62,-.1),(.6,.06),(.52,.1),(.002,.11)],['#7d8a86','#b7c0ae','#d8dcc4','#dfe2cc'],30,(x,y,0),.04)
    for i in range(24):leaf(g,(-6+i*.52,10.6+(i%2)*.7,-.1),r.uniform(2.6,3.8),.75,math.pi+r.uniform(-.6,.6),1.0,r.choice(['#3fa35a','#2f8f58','#57b45a']),'#176a4c',.4,12,8)
    l=M();lathe(l,[(.002,.05),(.7,.06),(1.15,.1)],['#8fd052','#6fbf4c','#3f9a4c'],40,(*pc,0));put(l,'lp',rough=.5)
    o=g.obj('map');o.data.materials.append(mat('mp',.8));bufo((pc[0],pc[1],.08),.82,0,lid=.25,look=.8,glow=1.2);rolly('joy',(-2.35,-9.4,0),.36,.35)
    cam((0,-19,24),(0,-1.1,0),60,17.6);S=bpy.context.scene;bpy.context.view_layer.update()
    json.dump([[round(w2c(S,S.camera,Vector((x,y,.11))).x,4),round(1-w2c(S,S.camera,Vector((x,y,.11))).y,4)] for x,y in N],open('../src/map.json','w'));go('map')
if __name__=='__main__':
    for n in(args or [*P,'map']):
        if n=='map':wmap()
        else:P[n]();go(n)
