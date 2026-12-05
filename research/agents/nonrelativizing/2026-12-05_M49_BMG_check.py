from random import Random
def tt(n, mons):
    return sum((sum((x & m) == m for m in mons) % 2) << x for x in range(1 << n))
def restrict_nonzero(P, n, block, v):
    return any((P >> x) & 1 for x in range(1 << n) if (x & block) == v)
def anf(P,n):
    a=[(P>>i)&1 for i in range(1<<n)]
    for j in range(n):
        for i in range(1<<n):
            if i>>j&1:a[i]^=a[i^(1<<j)]
    return [i for i,x in enumerate(a) if x]
def degree(P,n):return max((m.bit_count() for m in anf(P,n)),default=0)
counts={"maximal_monomial_restrictions":0,"affine_policy_pairs":0,"random_degree_two_fibers":0,"fallback_certificates":0}
for n in range(1,4):
    for P in range(1,1<<(1<<n)):
        mons=anf(P,n)
        for m in mons:
            if any(m!=u and m&u==m for u in mons):continue
            for block in range(1<<n):
                if block&m:continue
                for v in range(1<<n):
                    if v&block!=v:continue
                    assert restrict_nonzero(P,n,block,v)
                    counts['maximal_monomial_restrictions']+=1
n=7; L=5; FULL=(1<<(1<<n))-1
A=[]
for a in range(1<<(n+1)):
    mons=([0] if a&1 else [])+[1<<j for j in range(n) if (a>>(j+1))&1]
    A.append(tt(n,mons))
zs=[tt(n,[1<<j]) for j in range(L)]
for F in range(16):
    winning=[y for y in range(2) if all((F>>(2*y+z))&1 for z in range(2))]
    bad=[0,0]
    for y in range(2):
        for z in range(2):
            if not ((F>>(2*y+z))&1):
                for Z in zs:bad[y]|=Z if z else FULL^Z
    for tag in A:
        active=FULL^tag
        for Y in A:
            fiber0=active&(FULL^Y); fiber1=active&Y
            passes=not (fiber0&bad[0] or fiber1&bad[1])
            if passes:
                assert not fiber0 or 0 in winning
                assert not fiber1 or 1 in winning
                if not winning:assert active==0
            counts['affine_policy_pairs']+=1
rng=Random(49); pool=[i for i in range(1<<n) if i.bit_count()<=2]
for _ in range(400):
    tag=tt(n,[m for m in pool if rng.randrange(2)])
    Y=tt(n,[m for m in pool if rng.randrange(2)])
    for y in range(2):
        P=(FULL^tag)&(Y if y else FULL^Y)
        if not P:continue
        assert degree(P,n)<=4
        assert any((P&Z) and (P&(FULL^Z)) for Z in zs)
        counts['random_degree_two_fibers']+=1
for R in range(2,9):
    f=tt(R,[1<<j for j in range(R)]+[(1<<R)-1])
    assert degree(f,R)==R
    for mask in range(1<<R):
        if mask.bit_count()>R-2:continue
        for v in range(1<<R):
            if v&mask!=v:continue
            assert restrict_nonzero(f,R,mask,v) and restrict_nonzero(((1<<(1<<R))-1)^f,R,mask,v)
            counts['fallback_certificates']+=1
assert not any(all(y==z for z in range(2)) for y in range(2))
assert all(z==z for z in range(2))
print(counts, 'total',sum(counts.values()), 'assertion failures 0')
