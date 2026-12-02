from itertools import product
import random

# Polynomials are sets of square-free monomial bitmasks, XOR coefficients.
def xor(a,b): return a ^ b
def mul(a,b):
    r=set()
    for x in a:
        for y in b:
            z=x|y
            if z in r:r.remove(z)
            else:r.add(z)
    return r
def evalp(q,x): return sum((x & t)==t for t in q)&1
def subst(q,b,L):
    a={t for t in q if not t&b}; d={t^b for t in q if t&b}
    return a ^ mul(d,L)
def value(guards,q,x):
    for L,c in guards:
        if evalp(L,x): return c
    return evalp(q,x)
def eliminate(guards,q,i,c):
    b=1<<i
    for j,(L,w) in enumerate(guards):
        if b in L:
            if w==c:return guards[:j],({0} if c else set())
            H=L^{b}
            return guards[:j]+[(subst(K,b,H),z) for K,z in guards[j+1:]],subst(q,b,H)
    A={t for t in q if not t&b};D={t^b for t in q if t&b}
    return guards+([(D,c)] if D else []),A
def check(n,guards,q,owners):
    g=[(set(L),c) for L,c in guards];q=set(q);cnt=0
    for i in reversed(range(n)):
        gg,qq=eliminate(g,q,i,owners[i]); b=1<<i
        assert all(not t&b and t.bit_count()<=1 for L,c in gg for t in L)
        assert all(not t&b and t.bit_count()<=2 for t in qq)
        assert len(gg)<=len(g)+1
        for x in range(b):
            f=value(g,q,x);h=value(g,q,x|b)
            assert value(gg,qq,x)==(max(f,h) if owners[i] else min(f,h))
            cnt+=1
        g,q=gg,qq
    return cnt

rng=random.Random(20261202); games=checks=0
for n in range(1,5):
    terms=[j for j in range(1<<n) if j.bit_count()<=2]
    for mask in range(1<<len(terms)):
        q={t for i,t in enumerate(terms) if mask>>i&1}
        for own in product(range(2),repeat=n):
            checks+=check(n,[],q,own);games+=1
print('exhaustive',games,checks)
rg=rc=0
for _ in range(2000):
    n=rng.randint(1,9);terms=[j for j in range(1<<n) if j.bit_count()<=2]
    q={t for t in terms if rng.getrandbits(1)}
    guards=[({t for t in [0]+[1<<i for i in range(n)] if rng.getrandbits(1)},rng.getrandbits(1)) for _ in range(rng.randint(0,8))]
    own=[rng.getrandbits(1) for _ in range(n)]
    rc+=check(n,guards,q,own);rg+=1
print('random',rg,rc)
# Exact challenge for randomly generated Boolean AND/XOR/NOT circuits.
# Gate constraints e_i(x,g)=0 and final output target. For each x verify
# existential gate assignment/universal selector and its dual.
cc=0
for _ in range(350):
    n=rng.randint(1,3);m=rng.randint(1,4); ops=[]
    for j in range(m):ops.append((rng.choice(['and','xor','not']),rng.randrange(n+j),rng.randrange(n+j)))
    for x in range(1<<n):
        vals=[(x>>i)&1 for i in range(n)]
        for op,a,b in ops:vals.append(vals[a]&vals[b] if op=='and' else vals[a]^vals[b] if op=='xor' else 1^vals[a])
        want=vals[-1];ex=0;un=1
        for g in range(1<<m):
            v=[(x>>i)&1 for i in range(n)]+[(g>>i)&1 for i in range(m)]
            e=[v[n+j]^(v[a]&v[b] if op=='and' else v[a]^v[b] if op=='xor' else 1^v[a]) for j,(op,a,b) in enumerate(ops)]
            e1=e+[1^v[-1]]; e0=e+[v[-1]]
            ev1=ev0=0
            for z in range(1<<(m+1)):
                z1=sum(e1[j] for j in range(m+1) if z>>j&1)&1
                z0=sum(e0[j] for j in range(m+1) if z>>j&1)&1
                ev1|=z1;ev0|=z0;cc+=1
            ex|=1^ev1;un&=ev0
        assert ex==un==want
print('challenge comparisons',cc,'zero discrepancies')
