import itertools, math
import numpy as np

def mul(x,y,d,poly):
    out=0
    while y:
        if y&1: out^=x
        y>>=1; x<<=1
        if x>>d: x^=poly
    return out

def rank(x,d):
    rows=[(x>>(i*d))&((1<<d)-1) for i in range(d)]
    r=0
    for j in range(d):
        pivot=next((i for i in range(r,d) if (rows[i]>>j)&1),None)
        if pivot is None: continue
        rows[r],rows[pivot]=rows[pivot],rows[r]
        for i in range(r+1,d):
            if (rows[i]>>j)&1: rows[i]^=rows[r]
        r+=1
    return r

def code(d,t,poly):
    out=[]
    for cs in itertools.product(range(1<<d),repeat=t):
        cols=[]
        for j in range(d):
            x=1<<j; y=0
            for c in cs:
                y^=mul(c,x,d,poly); x=mul(x,x,d,poly)
            cols.append(y)
        out.append(sum(((cols[j]>>i)&1)<<(i*d+j) for i in range(d) for j in range(d)))
    return out

rank_checks=0; ball_checks=0
for d,poly in [(2,7),(3,11),(4,19)]:
    for t in range(1,d+1):
        # Avoid enumerating the largest unnecessary codes.
        if d*t>10: continue
        C=code(d,t,poly); assert len(set(C))==len(C)
        for x in C[1:]: assert rank(x,d)>=d-t+1; rank_checks+=1
        if d==3 and t==1:
            B=[x for x in range(1<<(d*d)) if rank(x,d)<=1]
            seen=set()
            for c in C:
                shifted={c^b for b in B}; assert not seen&shifted; seen|=shifted; ball_checks+=len(B)

d=3; N=1<<(d*d); C=code(d,1,11); D=3
xs=np.arange(N); chars=np.array([[(-1)**((int(x)&c).bit_count()%2) for x in xs] for c in C],dtype=np.int32)
# Every binary rank-one matrix can be measured, plus the zero query.
labels=[v for v in range(N) if rank(v,d)<=1]
reply=np.array([[(int(x)&v).bit_count()%2 for x in xs] for v in labels],dtype=np.int32)
# Check optimal deterministic continuation after any supplied cache, and perfect-sound
# existential cylinder coverage. Includes nonlinear caches and exact projected cache.
rng=np.random.default_rng(49); det=cert=buckets=ind=0
for s in range(4):
    caches=[rng.integers(0,1<<s,N) for _ in range(40)]
    basis=[C[1<<i] for i in range(s)]
    caches.append(np.array([sum(((int(x)&c).bit_count()%2)<<i for i,c in enumerate(basis)) for x in xs]))
    for cache in caches:
        for ids in [np.arange(len(labels)),rng.choice(len(labels),5,replace=False)]:
            best=covered=0; sub=reply[ids]
            for state in range(1<<s):
                idx=np.flatnonzero(cache==state); size=len(idx)
                if not size: continue
                # Optimal sign assignment per reply, then optimal address per challenge.
                local=chars[:,idx]; rr=sub[:,idx]
                sums0=local@(1-rr).T; sums1=local@rr.T
                score=(abs(sums0)+abs(sums1)).max(axis=1)
                best+=score.sum()
                assert score.sum() <= math.sqrt(len(C)*size*N)+1e-8; buckets+=1
                cover=np.zeros((len(C),size),dtype=bool)
                for a in range(len(ids)):
                    for bit in (0,1):
                        mask=rr[a]==bit
                        if mask.any():
                            same=abs(local[:,mask].sum(axis=1))==mask.sum()
                            cover|=same[:,None]&mask[None,:]
                covered+=cover.sum()
            assert best/(N*len(C))<=min(1,2**((s-D)/2))+1e-9; det+=1
            assert covered/(N*len(C))<=min(1,len(ids)*2**(s-D))+1e-9; cert+=1
# Each single rank-one reply is independent of the complete D-bit code projection.
y=np.array([sum(((int(x)&C[1<<i]).bit_count()%2)<<i for i in range(D)) for x in xs])
for v,rr in zip(labels,reply):
    for b in np.unique(rr):
        counts=np.bincount(y[rr==b],minlength=1<<D); assert np.all(counts==counts[0]); ind+=1
print(dict(rank_checks=rank_checks,disjoint_ball_memberships=ball_checks,deterministic_controls=det,certificate_controls=cert,bucket_checks=buckets,projection_independence_checks=ind))
