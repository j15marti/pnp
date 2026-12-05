from itertools import combinations, product
from functools import lru_cache
import random, json

@lru_cache(None)
def min_depth(xs, n):
    if len(xs) <= 1: return 0
    depths=[]
    for i in range(n):
        a=tuple(x for x in xs if not (x>>i)&1)
        b=tuple(x for x in xs if (x>>i)&1)
        if a and b: depths.append(1+max(min_depth(a,n),min_depth(b,n)))
    return min(depths)

def boundary_checks():
    rows=[]
    for n,c,s in [(1,1,0),(2,1,0),(2,1,1),(2,2,0),(3,1,1)]:
        k=1<<c; states=1<<(c+s); X=1<<n
        # State sets for each input: every injection has one such image;
        # permutations of the images do not affect this lower-bound test.
        opts=list(combinations(range(states),k))
        best=n; checked=0
        for images in product(opts,repeat=X):
            fibers=tuple(tuple(x for x,im in enumerate(images) if j in im) for j in range(states))
            q=max(min_depth(f,n) for f in fibers)
            assert s+q>=n
            best=min(best,q); checked+=1
        assert best==n-s
        rows.append(dict(n=n,c=c,s=s,checked=checked,min_q=best))
    return rows

def sparse_checks():
    rng=random.Random(20261204); operations=0; peak=0; total_live=0
    for _ in range(200):
        dense=[0]*1024; sparse={}; writes=[]
        for j in range(250):
            i=rng.randrange(len(dense)); x=rng.randrange(256)
            assert sparse.get(i,0)==dense[i]
            writes.append((i,dense[i])); dense[i]=x
            if x: sparse[i]=x
            else: sparse.pop(i,None)
            assert len(sparse)==sum(v!=0 for v in dense)
            peak=max(peak,len(sparse));total_live+=len(sparse);operations+=1
        for i,x in reversed(writes):
            dense[i]=x
            if x: sparse[i]=x
            else: sparse.pop(i,None)
            assert len(sparse)==sum(v!=0 for v in dense)
            total_live+=len(sparse);operations+=1
        assert not sparse and not any(dense)
    return dict(traces=200,writes_and_restores=operations,peak_nonzero_words=peak,sum_nonzero_words=total_live)

if __name__=='__main__':
    print(json.dumps(dict(boundary=boundary_checks(),sparse=sparse_checks()),indent=2))
