import bpy,math,numpy as np
from mathutils import noise,Vector
rng=np.random.default_rng(7)
def lin(h):
    if not isinstance(h,str): return np.array(h,float)
    h=h.lstrip('#');c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
class M:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.n=0
    def add(s,v,f,c):
        v=np.asarray(v,float).reshape(-1,3);c=np.asarray(c,float)
        if c.ndim==1:c=np.tile(c,(len(v),1))
        s.v.append(v);s.c.append(c);s.f+=[[i+s.n for i in q] for q in f];s.n+=len(v)
    def merge(s,o,fn=lambda v:v):
        s.add(fn(np.vstack(o.v)),o.f,np.vstack(o.c));return s
    def obj(s,name,smooth=True):
        me=bpy.data.meshes.new(name);V=np.vstack(s.v)
        me.from_pydata(V.tolist(),[],s.f);me.update()
        a=me.color_attributes.new('base','FLOAT_COLOR','POINT')
        a.data.foreach_set('color',np.hstack([np.vstack(s.c),np.ones((len(V),1))]).ravel())
        me.shade_smooth() if smooth else me.shade_flat()
        o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def grid_faces(n,m,wrap_m=False,wrap_n=False):
    F=[]
    for i in range(n-(0 if wrap_n else 1)):
        for j in range(m-(0 if wrap_m else 1)):
            a=i*m+j;b=i*m+(j+1)%m;c=((i+1)%n)*m+(j+1)%m;d=((i+1)%n)*m+j
            F.append([a,b,c,d])
    return F
def mix(a,b,t):
    t=np.clip(np.asarray(t,float),0,1)[...,None];return lin(a)*(1-t)+lin(b)*t
def lathe(m,prof,c,seg=24,at=(0,0,0),wob=0,fn=None):
    """prof [(r,z)] ; c hex | list per ring"""
    P=np.array(prof,float);a=np.linspace(0,2*np.pi,seg,endpoint=False)
    V=[];C=[]
    for i,(r,z) in enumerate(P):
        for t in a:
            rr=r*(1+wob*math.sin(3*t+i*.4)*.5+wob*math.sin(5*t+1)*.4)
            V.append([at[0]+rr*math.cos(t),at[1]+rr*math.sin(t),at[2]+z]);C.append(lin(c[i] if isinstance(c,list) else c))
    V=np.array(V);C=np.array(C)
    if fn is not None: V,C=fn(V,C)
    m.add(V,grid_faces(len(P),seg,True),C)
def smooth_path(p,n):
    p=np.asarray(p,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);out=[]
    for i in range(1,len(p)-2):
        for k in range(n):
            t=k/n;a,b,c,d=p[i-1:i+3]
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out.append(p[-2]);return np.array(out)
def tube(m,path,r,c,seg=8,rough=0,flat=1.0,c2=None):
    p=np.asarray(path,float);T=np.gradient(p,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    V=[];C=[];n=len(p);r=np.broadcast_to(np.asarray(r,float),(n,))
    for i in range(n):
        up=np.array([0,0,1.]);s=np.cross(T[i],up)
        if np.linalg.norm(s)<1e-3:s=np.array([1.,0,0])
        s/=np.linalg.norm(s);u=np.cross(s,T[i])
        for j in range(seg):
            a=2*np.pi*j/seg;k=r[i]*(1+rough*noise.noise(Vector((p[i][0]*2+j,p[i][1]*2,j*1.7))))
            V.append(p[i]+s*k*math.cos(a)+u*k*flat*math.sin(a))
            C.append(mix(c2,c,.5+.5*math.sin(a)) if c2 else lin(c))
    b=len(V);V+= [p[0],p[-1]];C+=[C[0],C[-1]]
    F=grid_faces(n,seg,True)+[[b,(j+1)%seg,j] for j in range(seg)]+[[b+1,(n-1)*seg+j,(n-1)*seg+(j+1)%seg] for j in range(seg)]
    A=np.array(V)
    # local volume sign decides the winding, measured around the tube itself
    A=A-A.mean(0);sg=0
    for q in F[:seg]:
        ce=A[q].mean(0)-A[:seg*2].mean(0);sg+=np.dot(ce,np.cross(A[q[1]]-A[q[0]],A[q[2]]-A[q[0]]))
    if sg<0:F=[q[::-1] for q in F]
    m.add(V,F,np.array(C))
def sphere(m,at,r,c,seg=20,ring=12,sc=(1,1,1),bump=0,seed=0,fn=None,rot=None):
    V=[]
    for i in range(ring+1):
        ph=math.pi*i/ring
        for j in range(seg):
            t=2*math.pi*j/seg;V.append([math.sin(ph)*math.cos(t),math.sin(ph)*math.sin(t),math.cos(ph)])
    V=np.array(V);U=V.copy()
    if bump:V*=np.array([1+bump*noise.noise(Vector((v*1.6+seed).tolist())) for v in U])[:,None]
    V=V*np.array(sc)*r
    if rot is not None:V=V@np.array(rot).T
    C=np.tile(lin(c),(len(V),1)) if fn is None else fn(U)
    m.add(V+np.array(at),[[a,d,cc,b] for a,b,cc,d in grid_faces(ring+1,seg,True)],C)
def Rz(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def Rx(a):c,s=math.cos(a),math.sin(a);return np.array([[1.,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1.,0],[-s,0,c]])
def leaf(m,at,L,W,yaw,lift,c1,c2,curl=.5,n=9,k=6,fold=.25):
    """broad leaf from base outward, drooping"""
    V=[];C=[]
    for i in range(n):
        t=i/(n-1);w=W*math.sin(math.pi*min(1,t**.75*1.0))*(1-.15*t)+.012
        y=L*t;z=lift*L*math.sin(t*math.pi*.62)-curl*L*t*t*.5
        for j in range(k):
            s=j/(k-1)*2-1
            V.append([s*w,y,z+abs(s)*w*fold]);C.append(mix(c2,c1,min(1,abs(s)*2.4)*.8+.2*(1-t)))
    V=np.array(V)@Rz(yaw).T+np.array(at)
    m.add(V,grid_faces(n,k),np.array(C))
def blade(m,at,h,w,yaw,bend,c1,c2):
    V=[];C=[]
    for i in range(5):
        t=i/4;ww=w*(1-t**1.6)+.004
        for s in(-1,1):V.append([s*ww,bend*h*t*t,h*t*(1-.25*bend*t)]);C.append(mix(c1,c2,t))
    m.add(np.array(V)@Rz(yaw).T+np.array(at),grid_faces(5,2),np.array(C))
def stone(m,at,r,c,sc=(1,1,.6),seed=0,seg=16,ring=10):
    sphere(m,at,r,c,seg,ring,sc,bump=.28,seed=seed*3.1,fn=lambda U:np.array([lin(c)*(1+.25*noise.noise(Vector((u*3+seed).tolist()))) for u in U]),rot=Rz(seed*1.3))
def shroom(m,at,h,r,cap,spots='#fff3dc',stem='#f4dfbd',tilt=0,yaw=0,seg=22,gill='#e7b98f'):
    t=M()
    lathe(t,[(r*.36,0),(r*.26,h*.3),(r*.24,h*.7),(r*.3,h)],stem,seg)
    prof=[(r*.28,h*.98),(r*.8,h*.93),(r*.98,h*.96),(r*1.0,h*1.03),(r*.94,h+r*.22),(r*.78,h+r*.43),(r*.52,h+r*.6),(r*.25,h+r*.69),(.002,h+r*.71)]
    lathe(t,prof,[gill,gill,cap,cap,cap,cap,cap,cap,cap],seg)
    for q,(a,b) in enumerate([(0,.0),(.6,.52),(1.9,.6),(3.1,.5),(4.2,.62),(5.3,.52),(1.2,.86),(2.6,.88),(3.75,.86),(5.0,.88),(6.1,.87)]):
        rr=r*b;z=h+r*.71*math.sqrt(max(0,1-(b*.985)**2.3)) ; s=r*(.17 if b<.7 else .11)
        nx=b*.8;sphere(t,(rr*math.cos(a),rr*math.sin(a),z-.01*r),s,spots,10,6,(1,1,.38),rot=Rz(a)@Ry(nx))
    R=Rz(yaw)@Rx(tilt);m.merge(t,lambda v:v@R.T+np.array(at))
def flower(m,at,h,r,pet,mid,n=8,yaw=0,tilt=.6,stem='#3f8a3c'):
    top=np.array(at)+Rz(yaw)@np.array([0,-h*.18,h])
    tube(m,smooth_path([at,np.array(at)+[0,0,h*.55],top],4),.02+.01*r,stem,6)
    t=M()
    for i in range(n):
        leaf(t,(0,0,0),r,r*.3,2*math.pi*i/n,.25,pet,pet,.35,6,4,.15)
    sphere(t,(0,0,.05*r),r*.3,mid,12,8,(1,1,.6))
    R=Rz(yaw)@Rx(tilt);m.merge(t,lambda v:v@R.T+top)
def mat(name,rough=.8,attr='base',sss=0,color=None,coat=0,emit=0):
    k=bpy.data.materials.new(name);k.use_nodes=True;b=k.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough
    if color is not None:b.inputs['Base Color'].default_value=(*lin(color),1)
    else:
        a=k.node_tree.nodes.new('ShaderNodeAttribute');a.attribute_name=attr;k.node_tree.links.new(a.outputs['Color'],b.inputs['Base Color'])
        if emit:k.node_tree.links.new(a.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.2,.1,.06);b.inputs['Subsurface Scale'].default_value=.4
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    return k
def reset(samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.view_settings.view_transform='Standard'
    s.cycles.max_bounces=5;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
    return s
def world(c,st):
    n=bpy.context.scene.world.node_tree.nodes;b=n.get('Background') or n.new('ShaderNodeBackground');o=n.get('World Output') or n.new('ShaderNodeOutputWorld')
    bpy.context.scene.world.node_tree.links.new(b.outputs[0],o.inputs[0])
    b.inputs[0].default_value=(*lin(c),1);b.inputs[1].default_value=st
def light(kind,at,to,power,c,size=1):
    d=bpy.data.lights.new('l',kind);d.energy=power;d.color=lin(c)
    if kind=='AREA':d.size=size
    elif kind=='SUN':d.angle=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d);o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);return o
def tone(c,exp=1.0):
    """gentle shoulder that keeps saturation, linear -> sRGB"""
    c=np.maximum(np.asarray(c,float)*exp,0);p=c.max(-1,keepdims=True)+1e-6
    q=np.where(p<.6,p,.6+.4*(1-np.exp(-(p-.6)/.4)));c=c*q/p+np.maximum(0,p-1.2)*.05;c=np.clip(c,0,1)
    return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
