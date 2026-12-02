from itertools import product
from random import Random

def eliminate(f, width, existential):
    step = 1 << width
    op = any if existential else all
    return tuple(int(op(f[i:i+step])) for i in range(0,len(f),step))

def diff(a,b):
    return {i for i,(x,y) in enumerate(zip(a,b)) if x != y}

def repair(b,e):
    return tuple(x ^ (i in e) for i,x in enumerate(b))

def main():
    tables=list(product((0,1),repeat=8))
    checks=0
    for f in tables:
        for b in tables:
            for w in (1,2):
                for owner in (0,1):
                    d=diff(eliminate(f,w,owner),eliminate(b,w,owner))
                    assert d <= {i >> w for i in diff(f,b)}
                    checks+=1
    rng=Random(20261202)
    steps=0
    for _ in range(2000):
        n=rng.randrange(1,8)
        f=tuple(rng.randrange(2) for _ in range(1<<n))
        b=tuple(rng.randrange(2) for _ in f)
        e=diff(f,b)
        total=len(e)
        while n:
            w=rng.randrange(1,n+1); owner=rng.randrange(2)
            nxt=tuple(rng.randrange(2) for _ in range(1<<(n-w)))
            innovations=diff(eliminate(b,w,owner),nxt)
            candidates={i>>w for i in e}|innovations
            f=eliminate(f,w,owner)
            e2={i for i in candidates if f[i]!=nxt[i]}
            assert e2==diff(f,nxt)
            total+=len(innovations)
            assert len(e2)<=total and repair(nxt,e2)==f
            b,e=nxt,e2; n-=w; steps+=1
    print('projection checks:',checks,'repair steps:',steps,'discrepancies: 0')
if __name__=='__main__': main()
