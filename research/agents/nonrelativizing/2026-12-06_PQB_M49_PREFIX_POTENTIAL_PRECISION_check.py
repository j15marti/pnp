from fractions import Fraction as F
from itertools import product
from random import Random

rng=Random(49)
checks={'approx_potential':0,'repair':0,'slack_identity':0,'ambiguity':0,'counterexample':0,'floor_ceil':0}

def nodes(n): return [''.join(b) for j in range(n+1) for b in product('01',repeat=j)]
def exact_counts(n,table):
    return {v:sum(table[int(x,2) if x else 0] for x in nodes(n) if len(x)==n and x.startswith(v)) for v in nodes(n)}
def verify(n,table,L,U):
    V=nodes(n)
    for v in V:
        assert 0<=L[v]<=U[v]
        if len(v)==n:
            bit=table[int(v,2) if v else 0]
            assert L[v]<=bit<=U[v]
        else:
            assert L[v]<=L[v+'0']+L[v+'1']
            assert U[v]>=U[v+'0']+U[v+'1']
    checks['approx_potential']+=len(V)
    for v in V:
        assert int(U[v]//1)>=-int((-L[v])//1)
        if len(v)<n:
            assert U[v]//1>=U[v+'0']//1+U[v+'1']//1
            assert -((-L[v])//1)<=-((-L[v+'0'])//1)-((-L[v+'1'])//1)
        checks['floor_ceil']+=1
    slack={v:(U[v]-L[v] if len(v)==n else U[v]-U[v+'0']-U[v+'1']+L[v+'0']+L[v+'1']-L[v]) for v in V}
    assert all(a>=0 for a in slack.values())
    assert sum(slack.values())==U['']-L['']; checks['slack_identity']+=1
    amb=sum(L[v]<=0 and U[v]>=1 for v in V if len(v)==n)
    assert amb<=U['']-L['']; checks['ambiguity']+=1
    UU={v:int(U[v]//1) for v in V}
    resid={v:UU[v]-(table[int(v,2) if v else 0] if len(v)==n else UU[v+'0']+UU[v+'1']) for v in V}
    assert all(r>=0 for r in resid.values())
    assert sum(resid.values())==UU['']-sum(table)
    assert sum(r>0 for r in resid.values())<=UU['']-sum(table)
    for v in V:
        assert UU[v]-sum(r for u,r in resid.items() if u.startswith(v))==sum(table[int(x,2) if x else 0] for x in V if len(x)==n and x.startswith(v))
        checks['repair']+=1

for n in range(1,6):
    V=nodes(n); M=2**n
    tables=product((0,1),repeat=M) if n<=3 else (tuple(rng.randrange(2) for _ in range(M)) for _ in range(100))
    for table in tables:
        N=exact_counts(n,table)
        for eps in (F(1,2),F(1,10),F(1,100)):
            d=eps/(16*(n+1)); a=(1+d)/(1-d)
            A={v:N[v]*(1+rng.choice((-1,0,1))*d) for v in V}
            U={v:(F(N[v]) if len(v)==n else a**(n-len(v))*A[v]/(1-d)) for v in V}
            L={v:(F(N[v]) if len(v)==n else a**(-(n-len(v)))*A[v]/(1+d)) for v in V}
            assert U['']<=(1+eps)*L['']; verify(n,table,L,U)
        for g in (0,1,M//2,M):
            missing=set(rng.sample(range(M),g))
            lower=tuple(0 if i in missing else b for i,b in enumerate(table))
            upper=tuple(1 if i in missing else b for i,b in enumerate(table))
            L=exact_counts(n,lower); U=exact_counts(n,upper)
            assert U['']-L['']==g; verify(n,table,L,U)
        L=N.copy(); U=N.copy(); U['']+=M
        assert U['']-L['']==M; verify(n,table,L,U)
        checks['counterexample']+=1
print(checks, 'total',sum(checks.values()))
