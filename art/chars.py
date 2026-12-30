import sys;sys.path.insert(0,'.')
from geo import *;from layout import L
OR,OR2,CREAM,NAVY='#ff8a1f','#e8540f','#ffe6bd','#1c2433'
def saw(x):return x-math.floor(x)
def ball(m,r=1,N=9,face=.62):
    """curled pill bug: overlapping plates around the X axis; the face sits at -Y"""
    nl,na=126,40;V=[];C=[]
    for i in range(nl):
        t=2*math.pi*i/nl            # 0 = -Y, turning up over the back
        for j in range(na+1):
            p=math.pi*j/na;s=math.sin(p);x=math.cos(p)
            e=min(t,2*math.pi-t)
            if e>face:
                u=(t-face)/(2*math.pi-2*face)*N;k=saw(u);h=1.0+.075*(k**.7)*min(1,s*1.6)
                if k>.93:h-=.05*(k-.93)/.07
                c=mix(OR,OR2,k**1.6*.9) if k<.86 else lin('#ffc56b')
                if int(u)%2:c=c*np.array([1,.86,.7])
                rim=max(0,(.35-s)/.35);c=c*(1-rim*.35)
            else:
                h=.9+.05*math.cos(e/face*math.pi*.5);c=lin(CREAM)*(1 if e<face*.86 else .72)
                if s<.62:c=mix(CREAM,OR,(.62-s)*5)
            V.append([r*h*x*.99,-r*h*s*math.cos(t),r*h*s*math.sin(t)]);C.append(c)
    m.add(V,grid_faces(nl,na+1,False,True),np.array(C))
def eyes(m,r=1,look=(0,0),sx=.3,y=-.86,z=.16,s=.27,lid=0):
    for q in(-1,1):
        sphere(m,(q*sx*r,y*r,z*r),s*r,'#ffffff',20,14,(1,.72,1.12))
        sphere(m,(q*(sx-.05)*r+look[0]*r,(y-.13)*r,(z+look[1])*r),s*.62*r,NAVY,16,10,(1,.62,1.1))
        sphere(m,(q*(sx-.05)*r+.05*r+look[0]*r,(y-.29)*r,(z+.09+look[1])*r),s*.2*r,'#ffffff',10,8)
def smile(m,at,w,dep,c='#8c2f14',r=.03,open_=0):
    p=[[at[0]+w*math.sin(a),at[1]+.1*w*abs(math.sin(a)),at[2]-dep*math.cos(a)*.6] for a in np.linspace(-1.25,1.25,14)]
    tube(m,p,r,c,8)
def hero(m,gl,ey,pose='joy'):
    """Rolly unrolled: round belly, plated back, big eyes"""
    # belly
    sphere(m,(0,0,1.15),1.0,CREAM,40,26,(.92,.82,1.12),fn=lambda U:np.array([mix(CREAM,OR,np.clip((u[1]+.18)*6,0,1))*(1-.1*(abs(math.sin(u[2]*9))<.22)*(u[1]<-.2)) for u in U]))
    # plates over the back
    for i in range(7):
        a=-.55+i*.42;R=1.0+.02*i;n,k=9,30;V=[];C=[]
        for ii in range(n):
            t=ii/(n-1);aa=a+t*.62;h=1.0+.1*t**.8
            for j in range(k):
                p=-1.62+3.24*j/(k-1)
                d=np.array([math.sin(p)*math.cos(aa*.55),math.cos(p)*math.cos(aa-.35),math.sin(aa-.35)])
                d/=np.linalg.norm(d);V.append(np.array([0,.02,1.15])+d*np.array([.98,.94,1.16])*h);C.append(mix(OR,OR2,t**1.5*.9) if t<.85 else lin('#ffc56b'))
        gl.add(V,grid_faces(n,k),np.array(C))
    # head
    hz=2.32;sphere(gl,(0,-.12,hz),.86,OR,40,26,(1.08,.95,.9),fn=lambda U:np.array([mix(OR,CREAM,np.clip((-u[1]-.42-.25*max(0,u[2]-.2))*7,0,1)) for u in U]))
    eyes(ey,.98,sx=.34,y=-.84,z=hz/.98+.1,s=.31,look=(0,-.05) if pose=='sad' else (.02,.05))
    if pose=='joy':
        V=[];C=[]
        for i in range(10):
            for j in range(25):
                a=math.pi*j/24;r=i/9;x=.36*r*math.cos(a);z=hz-.2-.36*r*math.sin(a)
                V.append([x,-.985+.42*x*x+.12*(hz-.2-z)-.03*(1-r),z]);C.append(mix('#7a1f1a','#ff7f78',(r*math.sin(a)-.5)*5))
        m.add(V,grid_faces(10,25),np.array(C));smile(m,(0,-.97,hz-.2),.36,.6,c='#7a1f1a',r=.03) if 0 else None
        tube(m,[[.37*math.cos(a),-.975+.05*math.cos(a)**2+.043*math.sin(a),hz-.2-.37*math.sin(a)] for a in np.linspace(0,math.pi,20)]+[[x,-.985+.4*x*x,hz-.2] for x in np.linspace(-.37,.37,9)],.028,'#8c2f14',8)
    elif pose=='brave':smile(m,(0,-.95,hz-.36),.26,.26,r=.04)
    elif pose=='sad':smile(m,(0,-.94,hz-.5),.2,-.24,r=.035)
    for q in(-1,1):
        up=pose=='joy';br=pose=='brave'
        # brows
        tube(m,smooth_path([[q*.18,-1.0,hz+(.74 if up else .5 if br else .58)],[q*.36,-.9,hz+(.8 if up else .64 if br else .52)],[q*.56,-.78,hz+(.68 if up else .72 if br else .38)]],5),.045,'#a8380a',8)
        sphere(m,(q*.62,-.74,hz-.24),.13,'#ff9e7a',14,8,(1,.4,.7))
        # antennae
        e=[q*.85,-.2,hz+1.05] if up else [q*.95,-.35,hz+.55]
        tube(gl,smooth_path([[q*.3,-.1,hz+.7],[q*.42,-.12,hz+1.05],e],7),.055,OR2,8);sphere(gl,e,.13,'#ffd05a',14,10)
        # arms and feet
        hand=[q*1.42,-.42,2.05] if up else [q*1.05,-.78,1.35] if br else [q*.98,-.62,.72]
        tube(gl,smooth_path([[q*.78,-.25,1.45],[q*1.12,-.4,1.5 if up else 1.12],hand],6),np.linspace(.15,.11,13),OR2,12);sphere(gl,hand,.19,'#ffb04d',16,12)
        sphere(gl,(q*.42,-.32,.12),.32,OR2,20,12,(1,1.35,.55))
def shell(m,**k):ball(m,**k)
# ---------- toad ----------
G1,G2,TB='#7a9a3a','#4d7131','#e9dc9a'
def toad_body(name='toad'):
    t=M();sphere(t,(0,.12,.62),1.05,G1,30,20,(1.08,.98,.72));sphere(t,(0,-.28,.86),.86,G1,30,20,(1.12,.85,.62))
    for q in(-1,1):
        sphere(t,(q*.85,.35,.42),.5,G1,18,12,(.85,1.1,.85));sphere(t,(q*.82,-.55,.2),.25,G1,14,10,(1,1.4,.7));sphere(t,(q*.5,-.42,1.3),.33,G1,18,12)
        tube(t,[[q*.72,-.15,.6],[q*.85,-.45,.3],[q*.82,-.75,.12]],.16,G1,10)
    o=t.obj(name);bpy.context.view_layer.objects.active=o;o.select_set(True)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.062;q=o.modifiers.new('s','SMOOTH');q.iterations=6;q.factor=.6
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    V=np.array([v.co for v in me.vertices]);W=V.copy();wr=[(math.cos(a)*r,math.sin(a)*r+.25) for r,k in((.35,4),(.7,8),(.95,9)) for a in np.arange(k)*2*math.pi/k+r*3]
    C=[]
    for i,v in enumerate(V):
        n=noise.noise(Vector((v*1.8).tolist()));c=mix(G1,G2,.45+n*1.2)
        if v[2]>.55:
            for wx,wy in wr:
                d=math.hypot(v[0]-wx,v[1]-wy)
                if d<.15 and v[1]>-.3:W[i,2]+=.07*(1-(d/.15)**2);c=mix(c,'#c9b04a',.8*(1-d/.15))
        # cream throat
        k=np.clip((-v[1]-.72)*5,0,1)*np.clip((.84-v[2])*7,0,1);c=mix(c,TB,k)
        C.append(c)
    m=M();m.add(W,[list(p.vertices) for p in me.polygons],np.array(C));return m
def cap(m,r,d,ang,c,sx=1,n=7,k=36,c2=None):
    """a smooth round patch lying on the eyeball, facing d"""
    d=np.array(d,float);d/=np.linalg.norm(d);u=np.array([1.,0,0]);w=np.cross(d,u);w/=np.linalg.norm(w);V=[];C=[]
    for i in range(n):
        for j in range(k):
            t=2*math.pi*j/k;a=ang*i/(n-1);e=np.array([sx*math.cos(t),math.sin(t)])*math.sin(a);z=math.sqrt(max(0,1-e@e))
            V.append(r*(u*e[0]+w*e[1]+d*z));C.append(mix(c,c2 or c,(i/(n-1)-.55)*3))
    F=grid_faces(n,k,True);A=np.array(V);q=F[-1];
    if np.dot(np.cross(A[q[1]]-A[q[0]],A[q[2]]-A[q[0]]),d)<0:F=[x[::-1] for x in F]
    m.add(A,F,np.array(C))
def toad_eye(m,r=.37,look=.7):
    d=np.array([0,-math.cos(look),math.sin(look)])
    sphere(m,(0,0,0),r,'#fff6dc',32,22)
    cap(m,r*1.012,d,.74,'#ffc02a',c2='#e8780c');cap(m,r*1.03,d,.4,'#141a14',sx=1.3)
    h=d*r*1.0+np.array([.1,-.0,.1]);h=h/np.linalg.norm(h)*r*1.02;sphere(m,h,.07,'#ffffff',12,8)
def toad_lid(m,r=.395,c='#6f9136',c2='#4d7131'):
    V=[];C=[];n,k=12,30
    for i in range(n+2):
        e=min(i,n-1);ph=math.pi*.5*e/(n-1);rr=r if i<n else r*(.93 if i==n else .8)
        for j in range(k):
            t=2*math.pi*j/k;V.append([rr*math.sin(ph)*math.cos(t),rr*math.sin(ph)*math.sin(t),rr*math.cos(ph)]);C.append(mix(c,c2,(ph-1.25)*4))
    m.add(np.array(V),[q[::-1] for q in grid_faces(n+2,k,True)],np.array(C))
def snail(m,shell='#d98a4a',body='#f3cf8e'):
    # crawls along +X
    tube(m,smooth_path([[-.55,0,.05],[-.2,0,.1],[.25,0,.12],[.48,0,.26],[.56,0,.42]],6),np.r_[np.linspace(.04,.15,8),np.linspace(.15,.15,17)],body,12)
    sphere(m,(.57,0,.46),.17,body,16,12)
    for q in(-1,1):
        tube(m,[[.6,q*.07,.56],[.64,q*.11,.7],[.67,q*.14,.8]],.03,body,6);sphere(m,(.68,q*.15,.84),.085,'#ffffff',12,8);sphere(m,(.745,q*.16,.85),.05,NAVY,8,6)
    sphere(m,(-.1,0,.42),.4,shell,34,24,(1,.72,1),fn=lambda U:np.array([mix('#ffd9a0',shell,abs(((math.hypot(u[0],u[2])*1.9-math.atan2(u[2],u[0])/(2*math.pi))%1)*2-1)*2-.35) for u in U]))
def acorn(m):
    lathe(m,[(.002,0),(.16,.02),(.28,.16),(.32,.32),(.3,.46)],['#8a4f22','#c47a35','#e09a4c','#e8a95a','#d08a40'],24)
    lathe(m,[(.36,.42),(.38,.5),(.33,.64),(.2,.76),(.05,.8),(.002,.8)],['#5d3a1e','#7b5230','#8a6038','#7b5230','#6b4526','#6b4526'],24,wob=.05);tube(m,[[0,0,.78],[.03,0,.9],[.08,0,.96]],.035,'#5d3a1e',7)
def lantern(m):
    lathe(m,[(.3,0),(.3,.07),(.12,.1),(.1,.3),(.24,.34),(.24,.38)],'#7a5634',20);lathe(m,[(.3,.8),(.22,.92),(.08,1.0),(.002,1.02)],'#d8703c',20)
    for i in range(4):a=i*math.pi/2+.4;tube(m,[[.22*math.cos(a),.22*math.sin(a),.36],[.24*math.cos(a),.24*math.sin(a),.82]],.025,'#7a5634',6)
def glass(m,c='#fff0b0'):lathe(m,[(.002,.36),(.17,.38),(.21,.5),(.21,.68),(.17,.8),(.002,.82)],c,20)
def jar(m):
    lathe(m,[(.002,.02),(.3,.02),(.35,.1),(.35,.5),(.26,.6),(.26,.66)],['#e08a14','#ffb52a','#ffc63e','#ffd768','#ffe9a8','#ffe9a8'],26);lathe(m,[(.3,.64),(.31,.68),(.31,.78),(.27,.8),(.002,.81)],['#c4622c','#e07a3e','#e07a3e','#f0935a','#f0935a'],24)
    for a,z in((-1.2,.25),(-1.9,.42),(-.6,.4)):sphere(m,(.33*math.cos(a),.33*math.sin(a),z),.06,'#ffffff',8,6)
def dew(m):
    lathe(m,[(.002,0),(.13,.02),(.21,.12),(.22,.22),(.16,.36),(.07,.5),(.002,.6)],['#3aa0d8','#4db4e6','#6cc8f0','#8ad8f6','#b0e8fb','#d8f6ff','#ffffff'],20);sphere(m,(-.08,-.16,.26),.05,'#ffffff',8,6)
def firefly(m,gl,at,s=1,yaw=0):
    R=Rz(yaw);at=np.array(at,float);p=lambda v:at+R@np.array(v,float)*s
    sphere(m,p((0,-.02,.1)),.13*s,'#4a3524',12,8)
    for q in(-1,1):sphere(m,p((q*.06,-.13,.13)),.055*s,'#ffffff',10,8);sphere(m,p((q*.055,-.175,.135)),.03*s,NAVY,8,6);w=M();leaf(w,(0,0,0),.36,.13,0,.3,'#e6f7ff','#bfe6f5',.1,6,4);m.merge(w,lambda v,q=q:(v@Rz(-q*1.25).T)@R.T*s+p((0,.02,.2)))
    sphere(gl,p((0,.14,.0)),.16*s,'#ffe97a',14,10,(1,1.2,1))
S=reset(24);world('#ffffff',1)
parts={}
def ao(m,name,k=.75):
    o=m.obj(name);o.data.materials.append(mat(name));a=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=a
    for x in bpy.context.scene.objects:x.select_set(x==o);x.hide_render=x!=o
    bpy.context.view_layer.objects.active=o;S.cycles.samples=48;world('#ffffff',1);bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    d=np.empty(len(o.data.vertices)*4,'f4');o.data.color_attributes['ao'].data.foreach_get('color',d);ao=np.clip(d.reshape(-1,4)[:,:1],0,1)
    o.data.calc_loop_triangles();c=np.vstack(m.c)*(1-k+k*ao)
    parts[name]=(np.vstack(m.v).astype('f4'),np.array([list(t.vertices) for t in o.data.loop_triangles],'i4'),c.astype('f4'),np.array([v.normal for v in o.data.vertices],'f4'));print(name,len(c),len(parts[name][1]))
if __name__=='__main__':
    r=L['ball']
    m=M();ball(m,r);ao(m,'rolly',.5)
    m=M();eyes(m,r,sx=.3,y=-.9,z=.12);
    for q in(-1,1):tube(m,smooth_path([[q*.2*r,-.75*r,.6*r],[q*.35*r,-1.0*r,.95*r],[q*.62*r,-1.1*r,1.12*r]],5),.05*r,OR2,6);sphere(m,(q*.62*r,-1.1*r,1.12*r),.12*r,'#ffd05a',10,6)
    smile(m,(0,-.97*r,-.2*r),.2*r,.22*r,r=.03*r);ao(m,'rollyFace',.2)
    # mushroom bumper: cap and stem apart, so the cap can squash
    m=M();shroom(m,(0,0,0),.42,.78,'#ea3f3a',seg=32);ao(m,'bumper',.8)
    # flipper: a sprung leaf with a thick cream edge
    FL=L['flen'];m=M();V=[];C=[];n,k=26,20
    for i in range(n):
        t=i/(n-1);R=.25+(.15-.25)*t
        for j in range(k):
            a=2*math.pi*j/k;V.append([FL*t,R*math.cos(a),.26+.17*math.sin(a)*(1-.15*t)]);top=math.sin(a)
            c=mix('#ffd23f','#fff0a8',(top>.55)*1.);c=mix(c,'#ff9d1c',(abs(math.cos(a))<.13 and top>0)*.8) if t<.93 else c;C.append(c if top>-.2 else lin('#d1781a'))
    m.add(V,grid_faces(n,k,True),np.array(C));sphere(m,(0,0,.26),.25,'#ffd23f',20,14,(1,1,.69));sphere(m,(FL,0,.26),.15,'#ffd23f',16,10,(1,1,.97));sphere(m,(0,0,.44),.13,'#e8483f',16,8,(1,1,.5));ao(m,'flipper',.6)
    ao(toad_body(),'toad',.8)
    m=M();toad_eye(m);ao(m,'toadEye',.1)
    m=M();toad_lid(m);ao(m,'lid',.1)
    m=M();V=[];C=[]
    sphere(m,(0,0,0),1,'#6b1a2a',28,14,(1,.42,1),fn=lambda U:np.array([mix('#8a1830','#ff8c92',np.clip((.42-u[2]-.9*u[0]**2)*6,0,1)) for u in U]));ao(m,'toadMouth',.1)
    m=M();smile(m,(0,0,0),.62,.34,c='#33501f',r=.035);ao(m,'toadLip',.1)
    # crown for later nights
    m=M();lathe(m,[(.32,0),(.35,.04),(.35,.16),(.33,.18),(.29,.16),(.29,0)],'#ffc933',24)
    for i in range(6):
        a=i*math.pi/3;lathe(m,[(.07,.12),(.055,.24),(.002,.36)],'#ffc933',8,(.32*math.cos(a),.32*math.sin(a),0));sphere(m,(.32*math.cos(a),.32*math.sin(a),.37),.05,'#ff5a4f',8,6)
    ao(m,'crown',.5)
    # lily pad
    m=M();n,k=8,40;V=[];C=[]
    for i in range(n):
        for j in range(k):
            a=-math.pi/2+.18+(2*math.pi-.36)*j/(k-1);R=1.42*(i/(n-1));V.append([R*math.cos(a),R*math.sin(a),.05+.06*(i/(n-1))**3+.01*math.sin(a*9)*i/n]);C.append(mix('#8fd052','#3f9a4c',(math.sin(a*9)*.5+.5)*.5+.4*i/n))
    m.add(V,grid_faces(n,k),np.array(C));ao(m,'lily',.2)
    # ladybird target, looking to -X
    m=M();sphere(m,(0,0,.3),.38,'#e8332f',26,18,(.72,1.05,.9),fn=lambda U:np.array([lin(NAVY) if (abs(u[1])<.055 and u[0]>-.5) or any((u[1]-a)**2+(u[2]-b)**2<.03 for a,b in((.45,.55),(-.45,.55),(.62,.05),(-.62,.05),(.3,.9),(-.3,.9))) else lin('#e8332f') for u in U]))
    sphere(m,(-.24,0,.26),.2,NAVY,16,10)
    for q in(-1,1):sphere(m,(-.37,q*.1,.33),.09,'#ffffff',12,8);sphere(m,(-.44,q*.09,.33),.05,NAVY,8,6);tube(m,smooth_path([[-.3,q*.08,.45],[-.42,q*.14,.6],[-.55,q*.2,.62]],4),.02,NAVY,6);sphere(m,(-.55,q*.2,.62),.04,NAVY,6,5)
    ao(m,'bug',.6)
    # dragonfly spinner
    m=M();tube(m,[[-.38,0,0],[.38,0,0]],.05,'#2c7f9c',8)
    for q in(0,1,2,3):
        t=M();leaf(t,(0,0,0),.42,.17,0,.0,'#d9f7ff','#7fd6e8',.0,7,5,.05);m.merge(t,lambda v,q=q:(v@Rx(q*math.pi/2).T))
    ao(m,'spinner',.2)
    m=M();P=np.array([[.0,0,.42],[-.4,0,.5],[-.78,0,.36]]);tube(m,smooth_path(P,6),.05,'#ffd23f',8);leaf(m,(0,0,.4),.78,.13,math.pi/2,.1,'#ffe06b','#f2a51f',.1,8,5);ao(m,'gate',.3)
    # firefly lamp insert: a petal shape
    # plunger: coiled fern
    m=M();a=np.linspace(0,12*math.pi,130);tube(m,np.c_[.16*np.cos(a),a/(12*math.pi),.27+.16*np.sin(a)],.035,'#b7e25f',6);sphere(m,(0,1.0,.27),.24,'#ff8f7a',16,10,(1,.45,1));ao(m,'plunger',.4)
    for nm,fn in(('snail',snail),('acorn',acorn),('lantern',lantern),('glass',glass),('jar',jar),('dew',dew)):
        m=M();fn(m);ao(m,nm,.5 if nm in('snail','acorn','lantern') else .15)
    m=M();n,k=7,36;V=[];C=[]
    for i in range(n):
        for j in range(k):
            a=2*math.pi*j/k;q=i/(n-1);R=q*(1+.09*math.sin(3*a+1)+.06*math.sin(5*a));V.append([R*math.cos(a),R*math.sin(a),.035+.03*math.sin(q*9)*(1-q)]);C.append(mix('#5a3a20','#8a5d33',.5+.5*math.sin(q*9)))
    m.add(V,grid_faces(n,k,True),np.array(C));ao(m,'mud',.1)
    np.savez('chars.npz',**{f'{k}__{i}':a for k,v in parts.items() for i,a in enumerate(v)})
