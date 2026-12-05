from itertools import combinations, product
from random import Random
from functools import lru_cache

def bits(x):
    while x:
        b=x&-x; yield b; x^=b

def bad(R):
    out=set()
    for x in R:
        for y in R:
            d=x^y
            if d.bit_count()%2 or any(not any(x^i^j in R for j in bits(d) if j!=i) for i in bits(d)):
                out.add(d)
    return out

def even_delta(R):
    return all((x^y).bit_count()%2==0 and all(any(x^i^j in R for j in bits(x^y) if j!=i) for i in bits(x^y)) for x in R for y in R)

def fibers(R,mask):
    groups={}
    for x in R: groups.setdefault(x&mask,set()).add(x&~mask)
    return groups.values()

def add(W,v): return frozenset(W|{u^v for u in W})

def rankhit(E,k,W=frozenset({0})):
    e=next((e for e in E if not W.intersection(e)),None)
    if e is None:return W
    if len(W)==1<<k:return None
    for v in e:
        s=rankhit(E,k,add(W,v))
        if s is not None:return s
    return None

def subspaces(d):
    seen={frozenset({0})}; stack=list(seen)
    while stack:
        W=stack.pop()
        for v in range(1,1<<d):
            if v not in W:
                S=add(W,v)
                if S not in seen:seen.add(S);stack.append(S)
    return sorted(seen,key=len)

def main():
    rng=Random(2705); cases=tests=0
    for q in range(1,5):
        universe=list(range(1<<q))
        relations=({x for x in universe if m>>x&1} for m in range(1<<(1<<q))) if q<=3 else ({x for x in universe if rng.randrange(2)} for _ in range(3000))
        for R in relations:
            B=bad(R);cases+=1
            for mask in universe:
                assert all(d&mask for d in B)==all(even_delta(S) for S in fibers(R,mask)),(R,mask)
                tests+=1
    spaces=subspaces(4); systems=0
    for _ in range(500):
        rels=[];E=[]
        for j in range(rng.randint(1,5)):
            q=rng.randint(1,4); R={x for x in range(1<<q) if rng.randrange(2)};labels=[rng.randrange(16) for i in range(q)]
            rels.append((R,labels))
            E.extend({labels[i] for i in range(q) if mask>>i&1} for mask in bad(R))
        optimum=next(W for W in spaces if all(all(even_delta(S) for S in fibers(R,sum(1<<i for i,v in enumerate(labels) if v in W))) for R,labels in rels))
        found=next(W for k in range(5) if (W:=rankhit(E,k)) is not None)
        assert len(found)==len(optimum);systems+=1
    # Native three-port residues: every subset of a single weight 1 or 2 is even delta;
    # weight 0 mod 3 is bad precisely when both endpoints occur.
    for r in range(3):
        U=[x for x in range(8) if x.bit_count()%3==r]
        for m in range(1<<len(U)):
            R={x for i,x in enumerate(U) if m>>i&1}
            assert even_delta(R)==(R!={0,7})
    # Four-port modular candidate signatures and actual cube region.
    stats=[]
    for r in range(3):
        U=[x for x in range(16) if ((x&3).bit_count()-(x>>2).bit_count())%3==r]
        Rs=[{x for i,x in enumerate(U) if m>>i&1} for m in range(1,1<<len(U))]
        stats.append((len(Rs),sum(map(even_delta,Rs)),sum(len({x.bit_count()%2 for x in R})==1 for R in Rs)))
    assert stats==[(63,36,63),(31,16,16),(31,16,16)]
    R=set()
    for a,b,c,y,z in product(range(2),repeat=5):
        if a+b+c==1 and a+b+y==1 and a+c+z==1:
            R.add(b+2*c+4*y+8*z)
    assert R=={0,9,6} and not even_delta(R)
    print(dict(four_port_stats=stats,cube_relation=sorted(R)))
    print(dict(relations=cases,fiber_checks=tests,rank_systems=systems,subspaces_d4=len(spaces),discrepancies=0))
if __name__=='__main__':main()
