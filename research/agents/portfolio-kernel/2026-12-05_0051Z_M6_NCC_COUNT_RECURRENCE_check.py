from itertools import product
from fractions import Fraction

def anc_ok(x, pairs):
    for (a,b),(c,d) in zip(pairs,pairs[1:]):
        if not all((c>a or c>b,(d>a or d>b),a<c or a<d,b<c or b<d)):
            return False
    return True

def low(x,a,b):
    return a<3 and b<3 and (2>a or 2>b) and (1<a or 1<b)
def high(x,a,b):
    return a>1 and b>1 and (3>a or 3>b) and (2<a or 2<b) and (x==3 or (a<4 and b<4))
def unit_gt(p,a,x):return p>a or p>x

audit={}
for x in (3,4,5):
    vals=range(1,x+1); pairs=list(product(vals,repeat=2)); count=0; survivors=[]
    # Dynamic extension over all compatible layer-pair paths, also checks every adjacent-pair candidate.
    paths=[(p,) for p in pairs]
    for j in range(1,x):
        out=[]
        for p in paths:
            for nxt in pairs:
                count+=1
                if anc_ok(x,(p[-1],nxt)):out.append(p+(nxt,))
        paths=out
    assert paths==[tuple((j,j) for j in vals)]
    lows=[p for p in pairs if low(x,*p)]; highs=[p for p in pairs if high(x,*p)]
    assert lows==[(1,2),(2,1)] and highs==[(2,3),(3,2)]
    copy=0; clause=0; checked=0
    for a,aa in lows:
        got=[]
        for b,bb in pairs:
            copy+=1
            if high(x,b,bb) and unit_gt(b,a,x) and unit_gt(bb,aa,x):got.append((b,bb))
        assert got==[(a+1,aa+1)]
    for (a,aa),(b,bb),(c,cc) in product(lows,repeat=3):
        got=[]
        for w,ww in pairs:
            clause+=1
            if high(x,w,ww) and (w>a or w>b) and unit_gt(ww,aa,x) and unit_gt(ww,bb,x) and (3>w or 3>c+1):
                got.append((w,ww))
        truth=1 in (a,b,c)
        assert len(got)==int(truth)
        if truth: assert got==[(2,3) if 1 in (a,b) else (3,2)]
        checked+=1
    audit[x]=(count,len(paths),copy,clause,checked)
print('x:(anchor candidate extensions, valid anchor assignment, copy trials, clause trials, literal patterns)',audit)
# For each 2-bit Boolean truth table enumerate all range-respecting candidate count trees.
trees=0; good=0; midpoint=0
for m in (1,2):
    nodes=[(k,a) for k in range(m+1) for a in range(1<<k)]
    ranges=[range((1<<(m-k))+1) for k,a in nodes]
    for tab in range(1<<(1<<m)):
        valid=0
        for cand in product(*ranges):
            D=dict(zip(nodes,cand));trees+=1
            ok=all(D[m,a]==(tab>>a)&1 for a in range(1<<m)) and all(D[k,a]==D[k+1,2*a]+D[k+1,2*a+1] for k in range(m) for a in range(1<<k))
            if ok:
                valid+=1;good+=1;assert D[0,0]==tab.bit_count()
        assert valid==1
        # Direct exact multilinear interpolation at (1/2)^m.
        val=sum((Fraction(1,2)**m)*((tab>>a)&1) for a in range(1<<m))
        assert val*(1<<m)==tab.bit_count();midpoint+=1
print('count trees, unique correct trees, midpoint checks',trees,good,midpoint)
# Independently reconstruct NHAG-1 unique height-3 extension.
nhag_anchors=[]; nhag_occ=0; nhag_clauses=0
for l,m,h in product(range(1,4),repeat=3):
    if (m>l or m>h) and (m<l or m<h) and (h>l or h>m): nhag_anchors.append((l,m,h))
assert nhag_anchors==[(1,2,3)]
for b in (0,1):
    T,F=1+2*b,3-2*b
    Ls=[]; Hs=[]
    for u in range(1,4):
        nhag_occ+=2
        if (u<3 or u<2) and (u<T or u<2) and (1<u or 1<F): Ls.append(u)
        if (u>1 or u>2) and (3>u or 3>F) and (u>2 or u>T): Hs.append(u)
    assert Ls==[1+b] and Hs==[2+b]
for a,b,c in product((0,1),repeat=3):
    nhag_clauses+=1
    assert ((2-a<2+b) or (2-a<2+c))==bool(a or b or c)
# Known-witness selector count: exactly 1 + original truth-table weight.
selectors=0
for n in range(1,4):
    for tab in range(1<<(1<<n)):
        result=sum((not b and z==0) or (b and ((tab>>z)&1)) for b,z in product((0,1),range(1<<n)))
        assert result==1+tab.bit_count()
        selectors+=1
print('NHAG anchor survivors, occurrence trials, clauses, selector controls',len(nhag_anchors),nhag_occ,nhag_clauses,selectors)
