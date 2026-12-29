import sys;args=sys.argv[1:]
from chars import *
from geo import lin
def stage(res,samples=64,fill='#bfe0ff',key='#ffe2b0'):
    global S
    S=reset(samples);S.render.film_transparent=True;S.render.resolution_x,S.render.resolution_y=res;S.render.image_settings.color_mode='RGBA'
    world(fill,.55);light('AREA',(-4,-6,8),(0,0,1.3),620,key,3);light('AREA',(6,-3,3),(0,0,1.3),130,'#8fd0ff',4);light('AREA',(1,6,6),(0,0,1.5),700,'#fff0c0',3);return S
def cam(at,to,lens=60,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();c.lens=lens
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    bpy.context.scene.camera=o
def put(m,name,**k):
    o=m.obj(name);o.data.materials.append(mat(name,**k));x=o.modifiers.new('s','SUBSURF');x.render_levels=1;return o
def go(p):bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
FONT='lilita.ttf'
def text(ch,at,size,ex,off,c,rot=0,bevel=.04,rough=.35,coat=.6,tilt=0):
    d=bpy.data.curves.new('t','FONT');d.body=ch;d.font=bpy.data.fonts.load(FONT,check_existing=True);d.size=size;d.extrude=ex;d.offset=off;d.bevel_depth=bevel;d.bevel_resolution=4;d.align_x='CENTER';d.align_y='CENTER'
    o=bpy.data.objects.new('t',d);o.location=at;o.rotation_euler=(math.pi/2+tilt,rot,0);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mat('t'+ch+c,rough,color=c,coat=coat));return o
def rolly(pose):
    m,g,e=M(),M(),M();hero(m,g,e,pose);put(m,'soft',rough=.55,sss=.12);put(g,'gloss',rough=.32,coat=.5);put(e,'eye',rough=.05,coat=1)
if 'ball' in args or 'all' in args:
    stage((256,256),48);m,e,t=M(),M(),M();ball(m,1);eyes(e,1,sx=.32,y=-.83,z=.3,s=.33);smile(t,(0,-1.02,-.04),.26,.28,r=.05)
    for o in(put(m,'b',rough=.3,coat=.6),put(e,'e',rough=.05,coat=1),put(t,'s',rough=.5)):o.rotation_euler=(.3,.1,0)
    cam((0,-12,1),(0,0,0),60,2.35);go('/tmp/ball.png')
if 'joy' in args or 'all' in args:
    for p in('joy','sad'):
        stage((820,960));rolly(p);cam((.9,-11,3.1),(0,0,1.72),75);go(f'/tmp/hero_{p}.png')
if 'logo' in args or 'all' in args:
    stage((1500,720),72);light('AREA',(-3,-9,6),(0,0,0),500,'#fff3d8',5)
    X=[(-2.75,'R',-.09,.02),(1.13,'L',.05,.0),(2.3,'L',-.05,.06),(3.55,'Y',.09,-.06)]
    for x,ch,r,z in X:
        text(ch,(x,0,z),2.75,.16,.0,'#fff0c2',r,.05);text(ch,(x,.32,z),2.75,.12,.13,'#ef6a16',r,.05);text(ch,(x,.62,z-.03),2.75,.16,.27,'#123b34',r,.06,coat=.2)
    m,e=M(),M();ball(m,1.02);eyes(e,1.02,sx=.31,y=-.84,z=.32,s=.3);t=M();smile(t,(0,-1.02,-.04),.24,.26,r=.045)
    for o in(put(m,'b',rough=.3,coat=.6),put(e,'e',rough=.05,coat=1),put(t,'s',rough=.5)):o.location=(-.83,-.12,-.03);o.rotation_euler=(.3,.12,.08)
    b=M();lathe(b,[(.01,0),(1.3,0),(1.34,.1),(1.3,.2),(.01,.2)],'#123b34',64);o=put(b,'bk',rough=.4);o.rotation_euler=(-math.pi/2,0,0);o.location=(-.83,.75,-.03)
    l=M();leaf(l,(0,0,0),1.0,.3,0,.5,'#8fd84e','#3f9a40',.4,12,8);o=put(l,'lf',rough=.4);o.location=(3.95,-.2,.95);o.rotation_euler=(.9,.5,-.9)
    cam((0,-20,1.6),(.32,0,.05),60,9.3);go('/tmp/logo.png')
if 'icon' in args or 'all' in args:
    stage((1024,1024),96);S=bpy.context.scene;S.render.film_transparent=False
    # full-bleed: Rolly peeking out of a curl of big leaves
    g=M();v=[(-9,3.2,-9),(9,3.2,-9),(9,3.2,9),(-9,3.2,9)];g.add(v,[[0,1,2,3]],lin('#1f8f6a'));put(g,'bg',rough=1)
    l=M()
    for i in range(11):
        a=i/11*2*math.pi+.2;t=M();leaf(t,(0,0,0),2.5,.72,0,.12,['#7fd04a','#4fb653','#a6dc58'][i%3],'#1f7a48',.1,16,10,.2)
        l.merge(t,lambda v,a=a,i=i:(v@Rx(-.0).T)[:,[0,2,1]]*[1,-1,1]@Ry(a).T+[0,1.5+.05*(i%3),0]+0*v)
    put(l,'lv',rough=.4,coat=.3)
    m,e,t=M(),M(),M();ball(m,1.42);eyes(e,1.42,sx=.32,y=-.83,z=.36,s=.31);smile(t,(0,-1.45,-.02),.36,.4,r=.062)
    for q in(-1,1):tube(t,smooth_path([[q*.3,-1.05,1.1],[q*.48,-1.3,1.62],[q*.86,-1.35,1.86]],7),.075,OR2,10);sphere(t,(q*.86,-1.35,1.86),.17,'#ffd05a',16,10)
    for o in(put(m,'b',rough=.3,coat=.6),put(e,'e',rough=.05,coat=1),put(t,'s',rough=.5)):o.rotation_euler=(.33,.1,0);o.location=(0,0,-.2)
    cam((0,-16,1.2),(0,0,0),60,4.7);go('/tmp/icon.png')
if 'toad' in args or 'all' in args:
    stage((760,620),64);b=toad_body();put(b,'td',rough=.35,coat=.5)
    e=M()
    for q in(-1,1):sphere(e,(q*.5,-.6,1.4),.27,'#ffd84a',24,16);sphere(e,(q*.48,-.8,1.42),.16,NAVY,18,12,(1.4,.6,.7));sphere(e,(q*.48+.07,-.9,1.5),.05,'#ffffff')
    put(e,'e',rough=.05,coat=1);k=M();smile(k,(0,-1.02,.86),.72,.3,c='#33501f',r=.04)
    for q in(-1,1):sphere(k,(q*.16,-1.14,1.04),.03,'#33501f',8,6)
    lathe(k,[(.42,0),(.46,.05),(.46,.2),(.43,.22),(.38,.2),(.38,0)],'#ffc933',32,(0,-.1,1.5))
    for i in range(6):a=i*math.pi/3;lathe(k,[(.1,.15),(.08,.32),(.002,.48)],'#ffc933',10,(.42*math.cos(a),-.1+.42*math.sin(a),1.5));sphere(k,(.42*math.cos(a),-.1+.42*math.sin(a),2.0),.07,'#ff5a4f',10,8)
    put(k,'k',rough=.3,coat=.4);cam((1.2,-9,2.6),(0,0,.95),70);go('/tmp/toad.png')
