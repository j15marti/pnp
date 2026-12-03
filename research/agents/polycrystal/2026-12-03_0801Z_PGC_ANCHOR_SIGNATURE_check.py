"""PGC-ASD-1: sample discovery and exact planar admission.
Requires NetworkX and pinned PGC-RAP-1 matching helper; run from same directory.
"""
import itertools as it
import random
from collections import defaultdict
from importlib.machinery import SourceFileLoader
from pathlib import Path
import networkx as nx
helper=SourceFileLoader("rap",str(Path(__file__).with_name("2026-12-03_0707Z_RECURSIVE_ROOTED_ANCHOR_PATTERN_check.py"))).load_module()
key,val,assignments,planar_min=helper.key,helper.val,helper.assignments,helper.planar_min

def clamp_min(I,B,J,x):
    K=defaultdict(int,J); r=B[0]; P=2*sum(map(abs,J.values()))+1
    for t in B[1:]: K[key(r,t)]-=P*x[r]*x[t]
    e,z=planar_min(I+B,K)
    z={i:s*z[r]*x[r] for i,s in z.items()}
    assert all(z[t]==x[t] for t in B)
    assert e+P*(len(B)-1)==val(J,z)
    return val(J,z),z

def discover(I,B,J):
    L=(len(B)-1).bit_length()
    samples=[dict.fromkeys(B,1)]+[{t:(-1 if (j>>k)&1 else 1) for j,t in enumerate(B)} for k in range(L)]
    ys=[clamp_min(I,B,J,x)[1] for x in samples]
    p={i:ys[0][i] for i in I}; a={}
    for i in I:
        code=sum((ys[k+1][i]!=p[i])<<k for k in range(L))
        if code>=len(B):return 'invalid_signature',None,len(samples)
        a[i]=B[code]
    C=0; R=defaultdict(int)
    for (u,v),w in J.items():
        r,t=a.get(u,u),a.get(v,v); w*=p.get(u,1)*p.get(v,1)
        if r==t:C+=w
        else:R[key(r,t)]+=w
    K=defaultdict(int,J)
    for e,w in R.items():K[e]-=w
    H=nx.Graph();H.add_nodes_from(I+B);H.add_edges_from(e for e,w in K.items() if w)
    if not nx.check_planarity(H)[0]:return 'nonplanar', (a,p,C,R),len(samples)
    e,z=planar_min(I+B,K)
    assert e-C<=0
    return ('admit' if e==C else 'negative_gap'),(a,p,C,R),len(samples)

def verify(I,B,J,result):
    status,data,_=result; unique=True; checks=0; valid=True; true_map={}
    histories=[]
    for x in assignments(B[1:]):
        x[B[0]]=1
        es=[(val(J,x|y),y) for y in assignments(I)];m=min(e for e,y in es)
        opts=[y for e,y in es if e==m];unique &=len(opts)==1
        histories.append((x,opts[0]));checks+=1
        if data:
            a,p,C,R=data
            lifted={i:p[i]*x[a[i]] for i in I}
            assert val(J,x|lifted)==C+val(R,x)
            valid &= val(J,x|lifted)==m
    if status=='admit':assert valid
    if status=='negative_gap':assert not valid
    if unique:
        for i in I:
            choices=[(r,p) for r in B for p in (-1,1) if all(y[i]==p*x[r] for x,y in histories)]
            if choices:true_map[i]=choices[0]
        if len(true_map)==len(I):
            assert data is not None
            a,p,*_=data
            assert all((a[i],p[i])==true_map[i] for i in I)
            assert status in ('admit','nonplanar')
        else: assert status!='admit'
    return checks,unique,len(true_map)==len(I)

def main():
    rng=random.Random(20261203); trials=checks=unique_count=admitted=planted=0
    for b in range(2,10):
        B=list(range(b));I=list(range(b,2*b));p={i:rng.choice((-1,1)) for i in I}
        J={key(r,r+b):-10*p[r+b] for r in B};J.update({key(i,i+1):rng.choice((-1,1)) for i in I[:-1]})
        res=discover(I,B,J);assert res[0]=='admit';a,q,*_=res[1]
        assert a=={i:i-b for i in I} and p==q
        if b<=7:
            c,u,_=verify(I,B,J,res);checks+=c;unique_count+=u
        planted+=1
    for _ in range(120):
        b=rng.randint(3,7);n=b+1;faces=[(i,(i+1)%b,b) for i in range(b)]
        for k in range(rng.randint(0,3)):
            u,v,w=faces.pop(rng.randrange(len(faces)));faces.extend([(u,v,n),(v,w,n),(w,u,n)]);n+=1
        B=list(range(b));I=list(range(b,n));edges={key(u,v) for f in faces for u,v in zip(f,f[1:]+f[:1])}
        J={e:rng.randint(-5,5) for e in edges};res=discover(I,B,J)
        c,u,_=verify(I,B,J,res);checks+=c;unique_count+=u;admitted+=res[0]=='admit';trials+=1
    hidden=0
    for b in range(4,11):
        B=list(range(b));I=[b];L=(b-1).bit_length()
        seen={tuple([1]*b)}|{tuple(-1 if (j>>k)&1 else 1 for j in B) for k in range(L)}
        v=next(v for v in it.product((-1,1),repeat=b) if v[0]==1 and v not in seen)
        J={(0,b):-(b-2)}|{(j,b):v[j] for j in B[1:]}
        res=discover(I,B,J);assert res[0]=='negative_gap';a,p,*_=res[1];assert a[b]==0 and p[b]==1
        c,u,_=verify(I,B,J,res);checks+=c;assert u;hidden+=1
    B=[0,1,2];I=[3];J={(j,3):-1 for j in B};res=discover(I,B,J);assert res[0]!='admit';c,u,_=verify(I,B,J,res);checks+=c;assert u
    nae=lambda a,b,c:int(a==b==c)
    for a,b,c in it.product((0,1),repeat=3):
        assert min(nae(a,b,u)+nae(1-u,c,0) for u in (0,1))==int(not(a or b or c))
    print(f'random_disks={trials} random_admitted={admitted} planted_strips={planted} unique_random_or_verified_strips={unique_count} hidden_exception_falsifiers={hidden} majority_falsifiers=1 exhaustive_boundary_comparisons={checks} faithful_clause_cases=8 discrepancies=0')

if __name__=='__main__':main()
