"""World 2, the Moon Tree. The feature side is mirrored; launch lane, flippers and drain stay put."""
import json
from layout import L as A,CX,arc
m=lambda p:[round(2*CX-p[0],4),*p[1:]]
W=[w for w in A['walls'] if w['k'] in('outer','lane','sep')]+[dict(k=w['k'],p=[m(p) for p in w['p']]) for w in A['walls'] if w['k'] in('orbit','ramp')]
L=dict(A,mirror=1,walls=W,
 bumps=[[m(p) for p in b] for b in A['bumps']],
 bumpers=[m(p) for p in A['bumpers']],toad=[-.45,6.25],
 bugs=[m(p) for p in A['bugs']],spinner=m(A['spinner']),ramp=[m(p) for p in A['ramp']])
if __name__=='__main__':json.dump(L,open('../src/layout2.json','w'))
