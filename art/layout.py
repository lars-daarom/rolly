"""Single source of truth for the table: used by Blender (art) and the game (physics)."""
import json,math
CX=-.375
def mir(p): return [round(2*CX-p[0],4),p[1]]
def arc(cx,cy,r,a,b,n): return [[round(cx+r*math.cos(math.radians(a+(b-a)*i/n)),4),round(cy+r*math.sin(math.radians(a+(b-a)*i/n)),4)] for i in range(n+1)]
sepL=[[-4.15,-3.6],[-4.15,-5.7],[-2.5,-6.7]]
slL=[[-3.35,-3.9],[-3.35,-5.25],[-2.2,-5.95]]
L=dict(ball=.29,cx=CX,
 walls=[
  dict(k='outer',p=[[-5,-9.7]]+arc(0,4,5,180,0,40)+[[5,-9.7]]),
  dict(k='lane',p=[[4.25,-9.7],[4.25,4.1]]),
  dict(k='sep',p=sepL),dict(k='sep',p=[mir(p) for p in sepL]),
  dict(k='orbit',p=[[-4.1,1.35]]+arc(0,4,4.1,180,142,10)),
  dict(k='ramp',p=[[1.45,.75],[1.86,1.7],[1.95,3.3],[2.45,3.95],[2.98,3.3],[2.98,1.7],[3.1,.95]]),
 ],
 bumps=[[[-5,-1.2],[-4.45,-2.2],[-4.4,-2.75],[-5,-3.15]],[[4.25,-2.5],[3.8,-2.75],[4.25,-3.35]],[[4.25,.6],[3.83,-.15],[4.25,-.15]]],
 lgate=[[-3.74,7.36],[-3.2,6.5]],
 slings=[slL,[mir(p) for p in slL]],
 flippers=[dict(x=-2.33,y=-6.95,s=1),dict(x=2*CX+2.33,y=-6.95,s=-1)],
 flen=1.55,
 bumpers=[[-2.55,4.45],[-2.75,2.15],[-1.05,3.2]],br=.6,
 toad=[.35,6.2],tr=1.12,
 bugs=[[4.05,-.6],[4.05,-1.4],[4.05,-2.2]],
 gate=[[5,5.05],[4.25,4.3]],
 spinner=[-4.55,2.1],
 # x,y,height
 ramp=[[2.38,1.3,.15],[2.42,2.4,.9],[2.6,3.9,1.7],[2.9,5.6,1.9],[2.3,7.3,1.95],[.8,8.25,2.0],[-1.2,8.2,2.0],[-3.0,7.1,1.95],[-4.1,5.4,1.85],[-4.55,3.4,1.75],[-4.62,1.2,1.6],[-4.6,-1,1.3],[-4.3,-2.8,.95],[-3.85,-3.9,.55],[-3.75,-4.6,.12]],
)
if __name__=='__main__': json.dump(L,open('../src/layout.json','w'))
