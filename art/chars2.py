"""World 2 cast and props: Pica the magpie, her chick, moths, webs, woodpecker, owl and treasures."""
import sys;sys.path.insert(0,'.')
import chars;from chars import *
INK,BLUE,TEAL,WH,BEAK='#1d2438','#2f63b8','#2fb3b0','#f7f3ea','#ffae2e'
def pica_body(m):
    sphere(m,(0,.1,.78),.82,INK,34,24,(.98,1.1,.92),fn=lambda U:np.array([mix(INK,WH,np.clip((-u[1]-.1-.35*max(0,u[2]))*5,0,1)*np.clip((.75-u[2])*5,0,1)) for u in U]))
    # long tail with a petrol sheen
    for q,l in((-.3,1.15),(-.15,1.45),(0,1.65),(.15,1.45),(.3,1.15)):
        t=M();leaf(t,(0,0,0),l,.17,0,.16,TEAL if abs(q)<.2 else BLUE,INK,.1,10,6,.12);m.merge(t,lambda v,q=q:v@Rz(-q*.8).T+np.array([q*.7,.85,.85]))
    # scarf of string with a button and a teaspoon
    a=np.linspace(0,2*math.pi,30);tube(m,np.c_[.5*np.sin(a),-.24-.5*np.cos(a),1.36-.1*np.cos(a)],.05,'#e8483f',8)
    t=M();button(t);m.merge(t,lambda v:v*.62@Rx(math.pi/2-.4).T+np.array([0,-.86,1.12]))
def pica_head(m):
    # origin at the neck
    sphere(m,(0,0,.36),.56,INK,34,24,(1.04,1,.98))
    tp=[[0,-.42,.3],[0,-.72,.24],[0,-.98,.12]]
    V=[];C=[];n,k=9,18
    for i in range(n):
        s=i/(n-1);r=.2*(1-s)**.75+.004
        for j in range(k):a=2*math.pi*j/k;V.append([r*1.05*math.cos(a),-.44-.62*s,.24-.16*s*s+r*.85*math.sin(a)]);C.append(mix(BEAK,'#f07f1a',(-math.sin(a)-.1)*3))
    m.add(np.array(V),grid_faces(n,k,True),np.array(C))
    for q,l,b in((-.32,.34,.3),(0,.46,.0),(.3,.36,-.25)):
        t=M();leaf(t,(0,0,0),l,.075,0,1.3,BLUE,INK,-.2,7,4,.1);m.merge(t,lambda v,q=q,b=b:v@Rz(q+3.1).T+np.array([q*.25,.02,.84]))
def pica_wing(m,s=1):
    """right wing, hinge at origin, spreading along +X"""
    for i in range(6):
        t=M();leaf(t,(0,0,0),1.25-.1*i,.2,-1.57,.1,[BLUE,BLUE,TEAL,BLUE,INK,INK][i],INK,.12,10,5,.1);m.merge(t,lambda v,i=i:v@Rz(.5-i*.24).T+np.array([.08,.06*i,-.035*i]))
    t=M();sphere(t,(.36,.04,.03),.36,WH,20,12,(1.15,.72,.2));m.merge(t);sphere(m,(.12,.04,.03),.26,INK,16,10,(1.1,.9,.45))
def pica_eye(m,r=.21,look=.35):
    d=np.array([0,-math.cos(look),math.sin(look)]);sphere(m,(0,0,0),r,'#ffffff',24,16);cap(m,r*1.02,d,.62,'#3fb6e8',c2='#1f6fb8');cap(m,r*1.045,d,.42,'#10141e')
    h=d*r+np.array([.06,0,.07]);h=h/np.linalg.norm(h)*r*1.03;sphere(m,h,.045,'#ffffff',8,6)
def button(m,c='#e8483f'):
    lathe(m,[(.002,.05),(.26,.05),(.3,.09),(.37,.1),(.4,.05),(.36,0),(.002,0)][::-1],c,26)
    for x,y in((.1,.1),(-.1,.1),(.1,-.1),(-.1,-.1)):sphere(m,(x,y,.055),.045,'#7a1f1a',8,5,(1,1,.4))
def spoon(m):
    tube(m,smooth_path([[-.72,0,.12],[-.3,0,.1],[.1,0,.07],[.3,0,.09]],6),np.linspace(.07,.05,19),'#cfdbe6',10,0,.6);sphere(m,(.52,0,.1),.3,'#e6eef6',22,14,(1,.72,.36));sphere(m,(.53,0,.17),.22,'#a9bccd',20,12,(1,.72,.2));sphere(m,(-.74,0,.12),.1,'#e6eef6',12,8)
def bell(m):
    lathe(m,[(.4,0),(.42,.05),(.38,.18),(.27,.32),(.1,.4),(.002,.41)],'#ffd35a',28);sphere(m,(0,0,.44),.07,'#fff0b8',12,8);tube(m,smooth_path([[.38,-.1,.12],[.6,-.2,.16],[.66,-.32,.2]],5),.045,'#c98a1f',8)
def egg(m,r=.29):
    V=[]
    pts=rng.normal(size=(26,3));pts/=np.linalg.norm(pts,axis=1)[:,None]
    sphere(m,(0,0,0),r,'#bfe3df',44,30,(.95,.95,1.08),fn=lambda U:np.array([lin('#6b7f8c') if (np.arccos(np.clip(pts@u,-1,1))<np.linspace(.09,.2,26)).any() else lin('#c9ebe4') for u in U]))
def moth(m,gl=None):
    sphere(m,(0,0,.0),.11,'#f3e6cf',12,8,(1,1.7,1));sphere(m,(0,-.2,.03),.11,'#fff6e6',14,10)
    for q in(-1,1):sphere(m,(q*.06,-.28,.06),.05,NAVY,10,8);sphere(m,(q*.075,-.32,.085),.017,'#ffffff',6,5);tube(m,smooth_path([[q*.04,-.27,.12],[q*.1,-.38,.22],[q*.17,-.42,.24]],4),.014,'#c9a878',5)
def mothwing(m):
    for a,l,w,c in((.42,.5,.2,'#ffe9b8'),(-.5,.38,.17,'#ffd08a')):
        t=M();leaf(t,(0,0,0),l,w,-1.57,.02,c,'#f0a860',.0,9,7,0);m.merge(t,lambda v,a=a:v@Rz(a).T)
    sphere(m,(.3,.12,.012),.07,'#7a5a48',10,6,(1,1,.2))
def knot(m):
    """a knothole: raised bark lips around a dark mouth"""
    a=np.linspace(0,2*math.pi,36);tube(m,np.c_[.56*np.cos(a),.56*np.sin(a),.05+0*a],.16,'#b0907a',10,.35,.9,'#5d4840');lathe(m,[(.002,.03),(.3,.035),(.52,.05)],['#05080f','#0a0f1a','#2a2028'],30)
def bark(m):lathe(m,[(.002,.24),(.3,.23),(.52,.16),(.56,.04)][::-1],['#5d4840','#8a6c5a','#a5846c','#b0907a'],26,wob=.05);[tube(m,[[-.35+i*.2,-.35,.24],[-.3+i*.2,.35,.24]],.02,'#6b5246',5) for i in range(4)]
def pecker(m):
    # woodpecker clinging, beak toward -Y
    sphere(m,(0,.1,.42),.34,'#f3ead8',22,16,(.9,1,1.35),fn=lambda U:np.array([mix('#f3ead8','#2a2e3c',np.clip((u[1]+.05)*6,0,1)) for u in U]));sphere(m,(0,-.08,.98),.27,'#f3ead8',20,14)
    sphere(m,(0,.02,1.1),.25,'#e8332f',18,12,(.9,1.15,.75));lathe(m,[(.075,0),(.05,.22),(.002,.46)],'#55606e',10,(0,0,0),fn=lambda V,C:((V@Rx(math.pi/2+.15).T)+[0,-.28,.96],C))
    for q in(-1,1):sphere(m,(q*.13,-.27,1.05),.08,'#ffffff',12,8);sphere(m,(q*.13,-.335,1.055),.042,NAVY,8,6);leaf(m,(q*.26,.0,.75),.7,.17,math.pi-q*.25,-.9,'#3a4054','#2a2e3c',.0,7,5)
def owl(m):
    sphere(m,(0,0,.5),.46,'#a5785a',28,20,(1,.92,1.15),fn=lambda U:np.array([mix('#a5785a','#ead2ac',np.clip((-u[1]-.35)*6,0,1)*np.clip((.45-u[2])*6,0,1)*(.75+.25*(math.sin(u[0]*22)*math.sin(u[2]*18)>0))) for u in U]))
    for q in(-1,1):
        sphere(m,(q*.19,-.34,.72),.2,'#f7ead0',20,12,(1,.4,1));t=M();leaf(t,(0,0,0),.3,.1,0,1.2,'#8a6048','#6b4838',.0,6,4);m.merge(t,lambda v,q=q:v@Ry(q*.4).T+np.array([q*.28,-.05,.93]))
        leaf(m,(q*.42,-.02,.75),.65,.2,math.pi-q*.2,-1.1,'#8a6048','#6b4838',.0,7,5)
    lathe(m,[(.07,0),(.002,.17)],BEAK,10,(0,0,0),fn=lambda V,C:((V@Rx(math.pi*.8).T)+[0,-.45,.66],C))
def moonball(m,r=1):sphere(m,(0,0,0),r,'#fff3c4',36,26,fn=lambda U:np.array([mix('#fffbe6','#e6cf96',np.clip(noise.noise(Vector((u*2.3).tolist()))*2.4,0,1)) for u in U]))
def chick(m,e,hat=1):
    sphere(m,(0,0,.5),.5,'#8fa0b8',30,20,(1,.95,.98),bump=.05,fn=lambda U:np.array([mix('#8fa0b8','#eef2f6',np.clip((-u[1]-.25)*5,0,1)) for u in U]))
    for q in(-1,1):sphere(e,(q*.19,-.42,.62),.15,'#ffffff',18,12,(1,.7,1.1));sphere(e,(q*.17,-.525,.63),.095,NAVY,14,10,(1,.6,1.1));sphere(e,(q*.17+.03,-.585,.68),.03,'#ffffff',8,6);leaf(m,(q*.45,.02,.55),.34,.13,math.pi-q*.7,-.6,'#6b7c98','#55637c',.0,6,4);sphere(m,(q*.17,-.2,.03),.1,BEAK,10,6,(1,1.5,.5))
    lathe(m,[(.1,0),(.06,.1),(.002,.18)],BEAK,12,(0,0,0),fn=lambda V,C:((V@Rx(math.pi/2).T)+[0,-.46,.5],C))
    if hat:
        n=30;V=[];C=[]
        for i in range(8):
            ph=1.25*i/7
            for j in range(n):
                a=2*math.pi*j/n;p=ph+(.16*(1 if j%4<2 else -1) if i==7 else 0);V.append([.47*math.sin(p)*math.cos(a),.47*math.sin(p)*math.sin(a),.56+.5*math.cos(p)]);C.append(lin('#6b7f8c') if noise.noise(Vector((V[-1][0]*7,V[-1][1]*7,V[-1][2]*7)))>.33 else lin('#c9ebe4'))
        m.add(np.array(V),grid_faces(8,n,True),np.array(C))
def web(m):
    """unit web panel along X (length 2), threads in the ground-facing plane"""
    for q in(-1,1):tube(m,[[q,0,0],[q,0,.55]],.07,'#b0907a',8,.2);sphere(m,(q,0,.57),.1,'#e8dcc8',10,8)
    for z in(.12,.26,.4):tube(m,[[x,0,z+.05*math.cos(x*1.57)-.05] for x in np.linspace(-1,1,13)],.028,'#e9f6ff',6)
    for x in(-.66,-.33,0,.33,.66):tube(m,[[x,0,.06],[x,0,.42]],.02,'#e9f6ff',5)
def branch(m):
    p=np.c_[np.linspace(-1,1,15),.03*np.sin(np.linspace(0,7,15)),np.full(15,.22)];tube(m,p,.13,'#efe3cb',10,.15,1.3,'#7d6a5a');sphere(m,(0,0,.3),.2,'#c9a878',14,10)
    for x,y in((-.8,1),(-.35,-1),(.4,1),(.85,-1)):leaf(m,(x,0,.3),.36,.12,-1.57*y+1.57+.4,.4,'#8fd8b4','#2f8078',.6,6,4)
def root(m):lathe(m,[(.36,0),(.33,.12),(.27,.4),(.2,.52),(.002,.55)],['#5d4840','#8a6c5a','#c9a886','#e8d2ae','#e8d2ae'],18,wob=.12)
def sap(m):
    n,k=9,40;V=[];C=[]
    for i in range(n):
        for j in range(k):
            a=2*math.pi*j/k;q=i/(n-1);R=q*(1+.1*math.sin(3*a)+.05*math.sin(5*a+2));V.append([R*math.cos(a),R*math.sin(a),.02+.11*math.sqrt(max(0,1-q*q))]);C.append(mix('#e8a02c','#a85a10',q**2))
    m.add(np.array(V),grid_faces(n,k,True),np.array(C))
def feather(m):leaf(m,(0,-.5,0),1.0,.16,0,.1,WH,'#c9d6e6',.1,9,5,.1);tube(m,[[0,-.7,0],[0,.3,.07]],.018,'#e8eef6',5)
if __name__=='__main__':
    P=[('pica',pica_body,.7),('picaHead',pica_head,.6),('picaWing',pica_wing,.3),('picaEye',lambda m:pica_eye(m,r=.225,look=.55),.1),('picaLid',lambda m:toad_lid(m,r=.241,c='#39435f',c2='#141a2a'),.1),('button',button,.5),('spoon',spoon,.4),('bell',bell,.5),('egg',egg,.2),('moth',moth,.3),('mothWing',mothwing,.0),('knot',knot,.4),('bark',bark,.4),('pecker',pecker,.6),('owl',owl,.6),
       ('owlEye',lambda m:pica_eye(m,.16,.5),.1),('owlLid',lambda m:toad_lid(m,r=.172,c='#c99a74',c2='#8a6048'),.1),('moon',moonball,0),('web',web,.2),('branch',branch,.5),('root',root,.6),('sap',sap,.1),
       ('fungus',lambda m:shroom(m,(0,0,0),.42,.78,'#22c3cc',spots='#e6fff8',stem='#d8ece4',gill='#7fded6',seg=32),.7)]
    chars.S=S;chars.parts.clear()
    for n,f,k in P:
        m=M();f(m);chars.ao(m,n,k)
    np.savez('chars2.npz',**{f'{k}__{i}':a for k,v in chars.parts.items() for i,a in enumerate(v)})
