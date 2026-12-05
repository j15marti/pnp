from random import Random

def q(v,m):
    return ((v & ((1<<m)-1)) & (v>>m)).bit_count()%2

def spaces(n):
    known={frozenset([0])}
    level=known
    while level:
        new=set()
        for S in level:
            for v in range(1<<n):
                if v not in S:
                    new.add(S|frozenset(x^v for x in S))
        new-=known
        known|=new
        level=new
    return known

stats={"cosets":0,"affine_cosets":0,"tradeoff_checks":0,"orbit_checks":0}
for m in range(1,4):
    for S in spaces(2*m):
        seen=set()
        for u in range(1<<(2*m)):
            if u in seen: continue
            A={u^v for v in S}; seen|=A
            affine=all(q(u^a^b,m)^q(u^a,m)^q(u^b,m)^q(u,m)==0
                       for a in S for b in S)
            stats["cosets"]+=1
            if affine:
                stats["affine_cosets"]+=1
                assert len(S)<=1<<m
for m in range(1,8):
    mask=(1<<m)-1
    for x in range(1<<m):
        for y in range(1<<m):
            xx,yy,z=x,y,0
            for h in range(m+1):
                assert z==((x&y&((1<<h)-1)).bit_count()%2)
                stats["orbit_checks"]+=1
                xx,yy,z=(xx>>1)|((xx&1)<<(m-1)),(yy>>1)|((yy&1)<<(m-1)),z^((xx&1)&(yy&1))
            for a in range(m+1):
                high=((x&y)&(mask^((1<<a)-1))).bit_count()%2
                low=((x&y)&((1<<a)-1)).bit_count()%2
                assert high^low==q(x|(y<<m),m)
                stats["tradeoff_checks"]+=1
print(stats)

# Exhaustive truth tables are used only for finite tests, not the theorem's learner.
rng=Random(581)
def interpolate(F,w,d):
    c={}
    for s in range(1<<w):
        if s.bit_count()>d: continue
        v=F[s]; sub=s
        while sub:
            sub=(sub-1)&s
            v ^= c[sub]
        c[s]=v
    return c
def evalpoly(c,x):
    v=0
    for s,a in c.items():
        if s&x==s: v^=a
    return v
def degree(F,w):
    c=interpolate(F,w,w)
    return max([s.bit_count() for s,a in c.items() if a] or [0])

pstats={"candidate_checks":0,"accepted":0,"rejected":0,"doubling_checks":0,"hostile_degree_checks":0}
for w in range(1,5):
    fs=([tuple((a>>i)&1 for i in range(2)) for a in range(4)] if w==1 else [])
    fs += [tuple(rng.randrange(1<<w) for _ in range(1<<w)) for _ in range(200)]
    for F in fs:
        for j in range(4):
            true_degree=degree(F,w)
            for d in range(w+1):
                C=interpolate(F,w,d)
                ok=all(evalpoly(C,x)==F[x] for x in range(1<<w))
                assert ok==(true_degree<=d)
                pstats["candidate_checks"]+=1
                pstats["accepted" if ok else "rejected"]+=1
                if ok:
                    assert all(evalpoly(C,evalpoly(C,x))==F[F[x]] for x in range(1<<w))
                    pstats["doubling_checks"]+=1
            F=tuple(F[F[x]] for x in range(1<<w))
for m in range(1,9):
    w=m+1
    F=tuple(((x&((1<<m)-1))>>1)|((x&1)<<(m-1))|((((x>>m)&1)&(x&1))<<m) for x in range(1<<w))
    for j in range(m.bit_length()):
        assert degree(F,w)==2**j+1
        pstats["hostile_degree_checks"]+=1
        F=tuple(F[F[x]] for x in range(1<<w))
print(pstats)
