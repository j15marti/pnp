"""PGC-BTA-1 finite checks. Exhaustive small multiway partitions are validation, NOT production multiway cut."""
import itertools as it
import random
from collections import defaultdict
from importlib.machinery import SourceFileLoader
from pathlib import Path
import networkx as nx
helper=SourceFileLoader("rap",str(Path(__file__).with_name("2026-12-03_0707Z_RECURSIVE_ROOTED_ANCHOR_PATTERN_check.py"))).load_module()
key,val,assignments,planar_min=helper.key,helper.val,helper.assignments,helper.planar_min

def check(B,I,w,t):
    G=nx.Graph();G.add_nodes_from(B+I);G.add_edges_from(w)
    assert nx.is_connected(G)
    J={e:-v*t[e[0]]*t[e[1]] for e,v in w.items()}
    histories=[];minsum=0;ties=0
    for x in assignments(B[1:]):
        x[B[0]]=1
        es=[val(J,x|y) for y in assignments(I)];m=min(es);minsum+=m;ties+=es.count(m)>1
        histories.append((x,m))
    best=None;maps=[];exists=False;tested=0
    for labels in it.product(B,repeat=len(I)):
        a=dict(zip(I,labels))|{r:r for r in B}
        cut=sum(v for (u,z),v in w.items() if a[u]!=a[z])
        p={i:t[i]*t[a[i]] for i in I}
        lift=lambda x:{i:p[i]*x[a[i]] for i in I}
        total=sum(val(J,x|lift(x)) for x,m in histories)
        assert total==len(histories)*(-sum(w.values())+cut)
        universal=total==minsum
        assert universal==all(val(J,x|lift(x))==m for x,m in histories)
        exists|=universal;tested+=1
        if best is None or cut<best:best=cut;maps=[(a,p,universal)]
        elif cut==best:maps.append((a,p,universal))
    assert all(ok==exists for a,p,ok in maps)
    a,p,ok=maps[0]
    assert all(nx.is_connected(G.subgraph([i for i in B+I if a[i]==r])) for r in B)
    C=0;R=defaultdict(int)
    for (u,z),v in J.items():
        h,k=a[u],a[z];v*=p.get(u,1)*p.get(z,1)
        if h==k:C+=v
        else:R[key(h,k)]+=v
    D=defaultdict(int,J)
    for e,v in R.items():D[e]-=v
    assert planar_min(B+I,D)[0]-C==min(m-C-val(R,x) for x,m in histories)
    return tested,len(histories),ties,exists,len(maps)

def main():
    rng=random.Random(20261203);ncase=maps=hist=tied=admitted=multi=0
    for _ in range(120):
        b=rng.randint(2,5);B=list(range(b));I=[b];n=b+1
        if b==2:faces=[(0,1,b)]
        else:faces=[(i,(i+1)%b,b) for i in B]
        for _ in range(rng.randint(0,3)):
            u,v,z=faces.pop(rng.randrange(len(faces)));faces.extend([(u,v,n),(v,z,n),(z,u,n)]);I.append(n);n+=1
        edges={key(u,v) for f in faces for u,v in zip(f,f[1:]+f[:1])}
        w={e:rng.randint(1,4) for e in edges};t={i:rng.choice((-1,1)) for i in B+I}
        m,h,k,ok,l=check(B,I,w,t);maps+=m;hist+=h;tied+=k;admitted+=ok;multi+=l>1;ncase+=1
    m,h,k,ok,l=check([0,1],[2],{(0,2):1,(1,2):1},{0:1,1:1,2:1});assert ok and k and l==2
    m,h,k,ok,l=check([0,1,2],[3],{(i,3):1 for i in range(3)},{i:1 for i in range(4)});assert not ok
    print(f'balanced_random_disks={ncase} anchor_maps_enumerated={maps} boundary_histories={hist} tied_histories={tied} admitted={admitted} multiple_minimum_partitions={multi} tied_two_port_control=pass majority_control=pass discrepancies=0')
if __name__=='__main__':main()
