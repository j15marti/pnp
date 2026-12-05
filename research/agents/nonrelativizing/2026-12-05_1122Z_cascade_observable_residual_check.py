from itertools import product
from random import Random

def dot(a,b): return (a&b).bit_count()%2

def basis(vs):
    piv={}
    for v in vs:
        while v:
            j=v.bit_length()-1
            if j in piv: v^=piv[j]
            else: piv[j]=v; break
    return list(piv.values())

def features(x,ms): return sum((x&s==s)<<i for i,s in enumerate(ms))

def lin(cols,v):
    z=0
    for j,c in enumerate(cols):
        if v>>j&1: z^=c
    return z

def model(F,d,r):
    ms=[s for s in range(1<<d) if s.bit_count()<=r]
    ph=[features(x,ms) for x in range(1<<d)]
    # Column S is the ANF coefficient vector of phi(F(x)) at S.
    cols=[]
    for s in ms:
        col=0; t=s
        while True:
            col^=ph[F[t]]
            if t==0: break
            t=(t-1)&s
        cols.append(col)
    R=basis(ph[F[x]]^lin(cols,ph[x]) for x in range(1<<d))
    return ph,cols,R

def check(F,d,r,H):
    ph,M,R=model(F,d,r); D=len(M); W=[]
    for _ in range(min(H,D)):
        W2=basis(R+[lin(M,w) for w in W])
        if len(W2)==len(W): break
        W=W2
    states=list(range(1<<d)); tables=[]
    for _ in range(H+1):
        tables.append([ph[x] for x in states]); states=[F[x] for x in states]
    count=0
    for c in range(1<<D):
        ok=not any(dot(c,w) for w in W)
        # Independent brute force: degree via full Mobius transform.
        direct=True
        for table in tables:
            vals=[dot(c,v) for v in table]
            for i in range(d):
                for x in range(1<<d):
                    if x>>i&1: vals[x]^=vals[x^(1<<i)]
            if any(v and x.bit_count()>r for x,v in enumerate(vals)): direct=False; break
        assert ok==direct
        row=c; dual=True
        for _ in range(min(H,D)):
            dual &= not any(dot(row,v) for v in R)
            row=sum(dot(row,v)<<j for j,v in enumerate(M))
        assert ok==dual
        if ok:
            for x in range(1<<d):
                v=ph[x]
                for table in tables:
                    assert dot(c,v)==dot(c,table[x]); v=lin(M,v)
        count+=1
    return count

if __name__=='__main__':
    rng=Random(20261205); comparisons=0; cases=0
    for F in product(range(4),repeat=4):
        for r in range(3):
            for H in range(5):
                comparisons+=check(F,2,r,H); cases+=1
    for _ in range(80):
        d=3; F=[rng.randrange(1<<d) for _ in range(1<<d)]
        for r in (1,2):
            comparisons+=check(F,d,r,rng.randrange(1,10)); cases+=1
    orbit_tests=0
    for m in range(1,9):
        H=1<<m; mask=H-1
        F=lambda x: ((x+1)&mask) | (((x>>m)^int((x&mask)==0)^int(((x+1)&mask)==0))<<m)
        states=list(range(2*H)); rows=[]
        for k in range(H):
            rows.append(sum((v>>m)<<x for x,v in enumerate(states)))
            states=[F(v) for v in states]
        assert states==list(range(2*H)); assert len(basis(rows))==H
        orbit_tests+=1
    print(dict(network_horizon_cases=cases,readout_comparisons=comparisons,cyclic_rank_cases=orbit_tests,failures=0))
