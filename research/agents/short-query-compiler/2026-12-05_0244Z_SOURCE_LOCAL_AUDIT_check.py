"""Finite semantic check of source-local audit partition, not a SAT benchmark."""
import random
rng=random.Random(20261204)
checks=0; cases=0; corrupted=0
# A cell record is (symbol, head state), head state -1 means absent.
# Decoder record (copy, explicit symbol, head state). Blank symbol is 2.
def initial(x,j): return x[j] if 0<=j<len(x) else 2
def decode(rec,j,read):
    cp,a,q=rec
    return (read(j) if cp else a,q)
def expected(l,c,r,trans):
    a,q=c
    a2=trans[q,a][0] if q>=0 else a
    heads=[]
    for delta, (b,h) in zip((-1,0,1),(l,c,r)):
        if h>=0:
            _,h2,move=trans[h,b]
            if delta+move==0: heads.append(h2)
    return None if len(heads)>1 else (a2,heads[0] if heads else -1)
for trial in range(250):
    n=rng.randrange(1,25); T=rng.randrange(n,n+12)
    x=[rng.randrange(2) for _ in range(n)]
    lo=-T-2; hi=n+T+1
    coords=list(range(lo,hi+1)); trans={(q,a):(rng.randrange(3),rng.randrange(3),rng.randrange(-1,2)) for q in range(3) for a in range(3)}
    tape={j:initial(x,j) for j in coords}; h=0; q=0; rows=[]
    for t in range(T+1):
        rows.append({j:(tape[j],q if j==h else -1) for j in coords})
        if t<T:
            a,q2,move=trans[q,tape[h]]; tape[h]=a; h+=move; q=q2
    D=[]
    for row in rows:
        D.append({j:(int(a==initial(x,j) and rng.randrange(2)==0),a,q) for j,(a,q) in row.items()})
    def defects(D, centers, read):
        bad=set(); count=0
        def get(t,j): return decode(D[t][j],j,read) if j in D[t] else (2,-1)
        for j in centers:
            count+=1
            if get(0,j)!=(read(j),0 if j==0 else -1): bad.add((0,j))
            for t in range(T):
                count+=1
                if get(t+1,j)!=expected(get(t,j-1),get(t,j),get(t,j+1),trans): bad.add((t+1,j))
        return bad,count
    for mutate in (False,True):
        if mutate:
            t=rng.randrange(T+1); j=rng.choice(coords); a,h0=decode(D[t][j],j,lambda k: initial(x,k)); D[t][j]=(0,(a+1)%3,h0)
        full,c=defects(D,coords,lambda j: initial(x,j)); checks+=c
        if mutate: assert full; corrupted+=1
        else: assert not full
        for B in {1,2,3,n,rng.randrange(1,n+1)}:
            blocks=[(lo,-1)]+[(a,min(n-1,a+B-1)) for a in range(0,n,B)]+[(n,hi)]
            union=set()
            for a,b in blocks:
                halo={j:x[j] for j in range(max(0,a-1),min(n,b+2))}
                def read(j):
                    if 0<=j<n: return halo[j]  # fail if any nonlocal read
                    return 2
                part,c=defects(D,range(a,b+1),read); union|=part; checks+=c
            assert union==full
            cases+=1
print({'machines':250,'partition_cases':cases,'corrupted_histories':corrupted,'local_checks':checks})
