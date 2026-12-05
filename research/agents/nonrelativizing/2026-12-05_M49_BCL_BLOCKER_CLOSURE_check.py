from itertools import combinations
from random import Random
from functools import lru_cache

def span(vs):
    a={0}
    for v in vs:a|={x^v for x in a}
    return a

def closure(A,n,k):
    masks=[sum(1<<i for i in p) for p in combinations(range(n),min(k,n))]
    proj=[{a&m for a in A} for m in masks]
    return {y for y in range(1<<n) if all(y&m in p for m,p in zip(masks,proj))}

def packing(C,n):
    z=[x for x in C if x]
    @lru_cache(None)
    def f(m):
        return max([0]+[1+f(m^v) for v in z if v&m==v])
    return f((1<<n)-1)

def subspaces(C):
    seen={frozenset([0])}; q=list(seen)
    for a in q:
        for v in C-a:
            b=frozenset(a|{x^v for x in a})
            if b not in seen:seen.add(b);q.append(b)
    return seen

def fibers(C,n,k):
    c=sorted(C); full=(1<<len(c))-1
    masks=[sum(1<<i for i in p) for p in combinations(range(n),min(k,n))]
    bad=[]
    for y in set(range(1<<n))-C:
        matches={sum(1<<i for i,x in enumerate(c) if x&m==y&m) for m in masks}
        if 0 in matches:continue
        matches=[a for a in matches if not any(b!=a and b&a==b for b in matches)]
        bad.append(matches)
    ok=[]
    for a in range(1,full+1):
        if all(any(a&m==0 for m in z) for z in bad):ok.append(a)
    return c,ok

def optimal_policy(A,y,n,t):
    if not A:return True
    if any(all((x^y)>>i&1 for x in A) for i in range(n)):return True
    if t==0:return False
    return any(all(optimal_policy([x for x in A if x>>i&1==b],y,n,t-1) for b in (0,1)) for i in range(n))

if __name__=='__main__':
    rng=Random(49); total=policy=0; witness=None; seen=set()
    for n in range(2,9):
        for _ in range(30):
            d=min(3,n); C=span(rng.randrange(1<<n) for i in range(d))
            key=(n,frozenset(C))
            if key in seen:continue
            seen.add(key)
            c,ok=fibers(C,n,2); P=packing(C,n)
            assert max(a.bit_count() for a in ok)==1<<P
            for a in ok:
                A={x for i,x in enumerate(c) if a>>i&1}
                B=closure(A,n,2); b=min(B); V=span(x^b for x in B)
                assert V<=C and all(x&y in V for x in V for y in V)
                total+=1
            if n<=5:
                for _ in range(10):
                    A={x for x in C if rng.randrange(2)} or {0}
                    for y in set(range(1<<n))-C:
                        for k in (1,2,3):
                            assert optimal_policy(list(A),y,n,k-1)==(y not in closure(A,n,k))
                            policy+=1
    # Try to falsify the extension to two probes (k=3) for random small codes.
    trials=0
    for n in range(4,10):
        for _ in range(35):
            C=span(rng.randrange(1<<n) for i in range(3))
            c,ok=fibers(C,n,3)
            amax=max(a.bit_count() for a in ok)
            lmax=max(len(E) for E in subspaces(C) if closure(E,n,3)<=C)
            trials+=1
            if amax>lmax:
                a=max(ok,key=int.bit_count);witness=(n,sorted(C),[x for i,x in enumerate(c) if a>>i&1],amax,lmax);break
        if witness:break
    print('distinct codes',len(seen),'valid fibers checked',total,'policy/closure checks',policy,'k3 trials',trials,'k3 witness',witness)
    from itertools import product
    # Greedy cover of [4]^b by boxes that exclude one letter per coordinate.
    for b in range(1,6):
        words=list(product(range(4),repeat=b)); masks=[]
        for u in words:
            masks.append(sum(1<<i for i,x in enumerate(words) if all(a!=v for a,v in zip(u,x))))
        remaining=(1<<len(words))-1; count=0
        while remaining:
            best=max(masks,key=lambda a:(a&remaining).bit_count())
            assert (best&remaining).bit_count()*4**b>=remaining.bit_count()*3**b
            remaining&=~best;count+=1
        print('greedy box dimension',b,'boxes',count)
    # Verify local two-probe policies for every translate of the six-point fiber.
    C={x for x in range(16) if x.bit_count()%2==0}; local=0
    for u in C:
        A=C-{u,u^15}
        for y in set(range(16))-C:
            v=min((u,u^15),key=lambda z:(z^y).bit_count())
            assert (v^y).bit_count()==1
            coords=[i for i in range(4) if (v^y)>>i&1==0]
            for x in A:
                i=next((i for i in coords[:2] if (x^y)>>i&1),coords[2])
                assert (x^y)>>i&1;local+=1
    print('local translated recovery checks',local)
