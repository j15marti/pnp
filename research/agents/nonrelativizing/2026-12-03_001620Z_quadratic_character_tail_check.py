"""Exact finite checks for quadratic-character tail elimination. No SAT oracle."""
from itertools import product, combinations
from random import Random


def bits(mask):
    while mask:
        b = mask & -mask
        yield b
        mask ^= b


def mul(a,b):
    out=set()
    for x in a:
        for y in b:
            z=x|y
            if z in out: out.remove(z)
            else: out.add(z)
    return out


def subst(q, b, a):
    # replace the variable b by polynomial a (not involving b)
    return {v for v in q if not v&b} ^ mul({v^b for v in q if v&b},a)


def ev(q,x):
    return sum((x&m)==m for m in q)&1


def assignments(active):
    ans=[0]
    for b in bits(active): ans += [x|b for x in ans]
    return ans


def gauss(q,active):
    q=set(q); factor=1
    while True:
        cross=next((m for m in q if m.bit_count()==2),None)
        if cross is None:
            return 0 if any(q-{0}) else factor*(-1 if 0 in q else 1)*(1<<active.bit_count())
        b,c=tuple(bits(cross))
        a={m^b for m in q if m&b and not m&c}
        d={m^c for m in q if m&c and not m&b}
        q={m for m in q if not m&(b|c)} ^ mul(a,d)
        active ^= b|c; factor*=2


def reduce_system(eqs,active):
    eqs=[set(q) for q in eqs]
    while True:
        basis={}; aff=[]
        for q in eqs:
            while True:
                k=max((m for m in q if m.bit_count()==2),default=0)
                if not k:
                    if q: aff.append(q)
                    break
                if k in basis: q=q^basis[k]
                else: basis[k]=q; break
        if {0} in aff: return None,active
        if not aff: return list(basis.values()),active
        a=aff.pop(); b=next(iter(a-{0}))
        eqs=[subst(q,b,a^{b}) for q in list(basis.values())+aff]
        active^=b


def count_system(eqs,active):
    basis,active=reduce_system(eqs,active)
    if basis is None: return 0,0
    r=len(basis); total=0
    for mask in range(1<<r):
        q=set()
        for i in range(r):
            if mask>>i&1: q ^= basis[i]
        total += gauss(q,active)
    assert total>=0 and total%(1<<r)==0
    return total>>r,r


def cubic_tail(poly,nx,ny,dual=False):
    # E x A y P=1; dual evaluates A x E y P=1.
    xmask=(1<<nx)-1
    p=set(poly) ^ ({0} if dual else set())
    coeff={0:set()}
    for m in p:
        coeff.setdefault(m&~xmask,set()).add(m&xmask)
    eqs=[q^({0} if y==0 else set()) for y,q in coeff.items()]
    triples=[m for q in eqs for m in q if m.bit_count()==3]
    hit=0
    for m in triples:
        if not m&hit: hit|=m&-m
    total=0; maxrank=0
    for a in assignments(hit):
        cur=eqs
        for b in bits(hit): cur=[subst(q,b,{0} if a&b else set()) for q in cur]
        assert all(m.bit_count()<=2 for q in cur for m in q)
        c,r=count_system(cur,xmask^hit); total+=c; maxrank=max(maxrank,r)
    value=bool(total)
    return (not value if dual else value),total,hit.bit_count(),maxrank


def brute(poly,nx,ny,dual=False):
    outcomes=[]
    for x in range(1<<nx):
        v=[bool(ev(poly,x|(y<<nx))) for y in range(1<<ny)]
        outcomes.append(any(v) if dual else all(v))
    return all(outcomes) if dual else any(outcomes)


def main():
    rng=Random(20261202); qc=sc=gc=fc=0
    for n in range(1,8):
        mons=[m for m in range(1<<n) if m.bit_count()<=2]; active=(1<<n)-1
        for _ in range(150):
            q={m for m in mons if rng.randrange(2)}
            assert gauss(q,active)==sum((-1)**ev(q,x) for x in range(1<<n)); qc+=1
            eqs=[{m for m in mons if rng.randrange(2)} for j in range(rng.randrange(0,8))]
            assert count_system(eqs,active)[0]==sum(all(ev(q,x)==0 for q in eqs) for x in range(1<<n)); sc+=1
    for mask in range(256):
        p={i for i in range(8) if mask>>i&1}
        for dual in (False,True):
            assert cubic_tail(p,2,1,dual)[0]==brute(p,2,1,dual); gc+=1
    for nx,ny in [(3,1),(3,2),(4,2),(5,3)]:
        mons=[m for m in range(1<<(nx+ny)) if m.bit_count()<=3]
        for _ in range(250):
            p={m for m in mons if rng.randrange(4)==0}
            for dual in (False,True):
                got,c,t,r=cubic_tail(p,nx,ny,dual)
                assert got==brute(p,nx,ny,dual)
                want=sum(all(ev(p,x|(y<<nx))==int(not dual) for y in range(1<<ny)) for x in range(1<<nx))
                assert c==want; gc+=1
    for r in range(1,9):
        for lam in range(1<<r):
            # unnormalized Fourier coefficient of delta at zero = 1
            a=sum(((-1)**((lam&z).bit_count()%2))*(z==0) for z in range(1<<r))
            assert a==1; fc+=1
    print(f'quadratic Gauss sums={qc}; quadratic-system exact counts={sc}; cubic game polarity comparisons={gc}; nonzero Fourier coefficients={fc}; discrepancies=0')

if __name__=='__main__': main()
