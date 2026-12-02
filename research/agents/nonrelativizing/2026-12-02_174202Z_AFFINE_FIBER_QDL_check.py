from itertools import product
from random import Random

# Square-free GF(2) polynomials as sets of monomial masks.
def ev(p,x): return sum((x&t)==t for t in p)&1
def mul(p,q):
    r=set()
    for a in p:
        for b in q: r.symmetric_difference_update({a|b})
    return r
def sub(p,b,H):
    return {t for t in p if not t&b} ^ mul({t^b for t in p if t&b},H)
def val(D,x):
    guards,q=D
    for L,c in guards:
        if ev(L,x): return c
    return ev(q,x)
def elim(D,i,c):
    guards,q=D; b=1<<i
    for j,(L,w) in enumerate(guards):
        if b in L:
            H=L^{b}
            if w==c: return guards[:j], ({0} if c else set())
            return guards[:j]+[(sub(K,b,H),z) for K,z in guards[j+1:]],sub(q,b,H)
    A={t for t in q if not t&b}; H={t^b for t in q if t&b}
    return guards+([(H,c)] if H else []),A

def solve_flat(flat,free,m,n):
    # Each equation is (mask over quantified and then free bits, RHS).
    rows=[]; mask=(1<<n)-1
    for a,b in flat: rows.append([a&mask,b^((a>>n&free).bit_count()&1)])
    piv=[]; i=0
    for j in range(n):
        k=next((k for k in range(i,len(rows)) if rows[k][0]>>j&1),None)
        if k is None: continue
        rows[i],rows[k]=rows[k],rows[i]
        for k in range(len(rows)):
            if k!=i and rows[k][0]>>j&1:
                rows[k][0]^=rows[i][0];rows[k][1]^=rows[i][1]
        piv.append(j);i+=1
    if any(a==0 and b for a,b in rows): return set()
    freecols=[j for j in range(n) if j not in piv]; out=set()
    for bits in product((0,1),repeat=len(freecols)):
        z=sum(v<<j for j,v in zip(freecols,bits))
        for (a,b),j in zip(rows,piv): z|=(b^((a&z).bit_count()&1))<<j
        out.add(z)
    return out

def run(D,flats,free,m,n,owners):
    E=set(); checks=0; strategy=0
    for flat in flats: E ^= solve_flat(flat,free,m,n)
    actual=[val(D,z)^int(z in E) for z in range(1<<n)]
    for z in range(1<<n):
        direct=sum(all(((a&(z|(free<<n))).bit_count()&1)==b for a,b in flat) for flat in flats)&1
        assert direct==int(z in E)
    for i in reversed(range(n)):
        c=owners[i]; b=1<<i; Dnew=elim(D,i,c); En=set()
        for z in {z&(b-1) for z in E}:
            pair=[val(D,x)^int(x in E) for x in (z,z|b)]
            v=max(pair) if c else min(pair)
            if v!=val(Dnew,z): En.add(z)
        assert len(En)<=len(E)
        nxt=[]
        for z in range(b):
            pair=[actual[z],actual[z|b]]
            v=max(pair) if c else min(pair)
            assert v==val(Dnew,z)^int(z in En)
            choice=0 if (val(D,z)^int(z in E))==c else 1
            assert pair[choice]==v
            strategy+=1; checks+=1;nxt.append(v)
        D,E,actual=Dnew,En,nxt
    return checks,strategy

def main():
    rng=Random(20261202); games=checks=strategy=0
    for _ in range(700):
        n=rng.randint(1,8);m=rng.randint(0,4)
        terms=[j for j in range(1<<n) if j.bit_count()<=2]
        q={j for j in terms if rng.getrandbits(1)}
        guards=[({j for j in [0]+[1<<i for i in range(n)] if rng.getrandbits(1)},rng.getrandbits(1)) for _ in range(rng.randrange(6))]
        flats=[[(rng.randrange(1<<(m+n)),rng.getrandbits(1)) for _ in range(rng.randrange(n+2))] for _ in range(rng.randrange(5))]
        for x in range(1<<m):
            a,b=run((guards,q),flats,x,m,n,[rng.getrandbits(1) for _ in range(n)])
            games+=1;checks+=a;strategy+=b
    # Cubic obstruction: every nontrivial hyperplane has a cubic monomial
    # after solving a pivot outside one of the disjoint triples. Check distance
    # from both constants and the global third derivative on small instances.
    hyperplanes=0; derivatives=0
    for n in (6,9):
        f=lambda x:sum(((x>>(3*j))&7)==7 for j in range(n//3))&1
        for a in range(1,1<<n):
            for c in (0,1):
                ones=sum(f(x) for x in range(1<<n) if (x&a).bit_count()%2==c)
                assert min(ones,(1<<(n-1))-ones)>=1<<(n-4)
                hyperplanes+=1
        for x in range(0,1<<n,8):
            assert sum(f(x|i) for i in range(8))%2==1;derivatives+=1
    print(f'games={games} transition_checks={checks} strategy_checks={strategy} hyperplanes={hyperplanes} third_derivative_cubes={derivatives} discrepancies=0')
if __name__=='__main__': main()
