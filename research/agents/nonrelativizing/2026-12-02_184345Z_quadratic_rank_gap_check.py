"""Finite checks of QRGC-1. Test enumeration only, not the theorem's algorithm."""
from collections import Counter
from random import Random

def rank(rows):
    piv = {}
    for x in rows:
        while x:
            i=x.bit_length()-1
            if i in piv: x ^= piv[i]
            else: piv[i]=x; break
    return len(piv)

def span_insert(S,x): return S | {s^x for s in S}
def parity(x): return x.bit_count() & 1

def check(n, atoms, rng):
    a=len(atoms); m=1<<a
    def evaluate(b):
        return sum((c^parity(b&l)^ (sum(((b>>i)&1)*((b>>j)&1) for i,j in es)&1))<<k
                   for k,(c,l,es) in enumerate(atoms))
    mats=[]
    for c,l,es in atoms:
        rows=[0]*n
        for i,j in es: rows[i]^=1<<j; rows[j]^=1<<i
        mats.append(rows)
    rad=[b for b in range(1<<n) if all(not parity(row&b) for mat in mats for row in mat)]
    V={evaluate(b)^evaluate(0) for b in rad}
    D=[alpha for alpha in range(m) if all(not parity(alpha&v) for v in V)]
    d=len(D).bit_length()-1
    ranks={}
    for alpha in D:
        rows=[0]*n
        for j,mat in enumerate(mats):
            if alpha>>j&1: rows=[x^y for x,y in zip(rows,mat)]
        ranks[alpha]=rank(rows)
    basis=[]; H={0}
    while True:
        bad=next((alpha for alpha in D if alpha not in H and ranks[alpha]<2*(d+len(basis)+1)),None)
        if bad is None: break
        basis.append(bad); H=span_insert(H,bad)
    ell=len(basis)
    def project(y): return sum(parity(y&alpha)<<i for i,alpha in enumerate(basis))
    counts=Counter(evaluate(b) for b in range(1<<n)); low={project(y) for y in counts}
    expected={y for y in range(m) if project(y) in low}
    assert set(counts)==expected, (n,atoms,d,ell,counts,expected)
    assert all(c*(1<<(a+ell+1)) >= (1<<n) for c in counts.values())
    # Arbitrary outer payoff and K bounded point flips (sampled).
    payoff=[rng.randrange(2) for _ in range(m)]
    ys=[evaluate(b) for b in range(1<<n)]
    cap=max(0, ((1<<n)-1)//(1<<(a+ell+1)))
    exc=set(rng.sample(range(1<<n),min(cap,3)))
    actual=[payoff[y]^(i in exc) for i,y in enumerate(ys)]
    assert any(actual)==(any(payoff[y] for y in expected) or bool(exc))
    assert all(actual)==(all(payoff[y] for y in expected) and not exc)
    return a,d,ell,len(counts)

def main():
    rng=Random(20261202); cases=0; strict=0; radical=0; lowhigh=0
    def run(n,atoms):
        nonlocal cases,strict,radical,lowhigh
        a,d,l,_=check(n,atoms,rng); cases+=1; strict+=l<d; radical+=d<a; lowhigh+=0<l<d
    for n in (4,6,8,10):
        for a in (1,2,3):
            for _ in range(16):
                run(n,[(rng.randrange(2),rng.randrange(1<<n),[(i,j) for i in range(n) for j in range(i+1,n) if rng.randrange(2)]) for _ in range(a)])
    for _ in range(20):
        # One low-rank form and a rank-eight form. Outside low span rank >=8.
        run(10,[(rng.randrange(2),rng.randrange(1024),[(8,9)]),(rng.randrange(2),rng.randrange(1024),[(i,i+1) for i in range(0,8,2)])])
        # Common radical supplies one atom freely; high rank supplies the other.
        run(7,[(0,1<<6,[]),(rng.randrange(2),rng.randrange(64),[(0,1),(2,3),(4,5)])])
        # Two independent AND residuals with free output bits.
        run(6,[(0,1<<4,[(0,1)]),(0,1<<5,[(2,3)])])
    print(f'cases={cases}; strict rank contractions={strict}; nontrivial radical images={radical}; mixed low/high cases={lowhigh}; discrepancies=0')
if __name__=='__main__': main()
