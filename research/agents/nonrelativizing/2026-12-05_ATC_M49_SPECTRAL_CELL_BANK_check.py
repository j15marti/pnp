"""Finite checks of ATC-SCB: exact stopping and spectral mass bound.
No asymptotic performance claim. Uses exhaustive small decision-tree policies.
"""
import random, math
from functools import lru_cache
from collections import Counter
from itertools import combinations
rng=random.Random(20261205)
checks=Counter()
for trial in range(350):
    n=rng.randrange(2,6); N=1<<n; m=rng.randrange(1,n+1); K=rng.randrange(1,8); w=rng.randrange(1,3); A=1<<w
    h=[rng.randrange(1<<m) for _ in range(N)]
    if trial%4==0: h=list(range(N)); m=n
    S=rng.randrange(0,min(n,3)+1); states=[rng.randrange(1<<S) for _ in range(N)]
    bank=[[rng.randrange(A) for _ in range(N)] for _ in range(K)]
    q=rng.randrange(0,min(3,K)+1)
    D=sum(math.comb(K,j)*(A-1)**j for j in range(q+1))
    global_short=0; global_best=0
    for state in set(states):
        F=tuple(i for i in range(N) if states[i]==state)
        mass=sum(sorted(Counter(h[i] for i in F).values(),reverse=True)[:D])
        short=0; best=0
        for z in range(1<<m):
            labels=[(z&v).bit_count()%2 for v in h]
            @lru_cache(None)
            def solve(cell,left,remaining):
                ones=sum(labels[i] for i in cell); zeros=len(cell)-ones
                # max exact completions with optional abstention; max correct capped predictions
                ex=len(cell) if not ones or not zeros else 0
                acc=max(ones,zeros)
                if left and ex!=len(cell):
                    for j in remaining:
                        parts={}
                        for i in cell: parts.setdefault(bank[j][i],[]).append(i)
                        if len(parts)==1: continue
                        v=[solve(tuple(v),left-1,tuple(k for k in remaining if k!=j)) for v in parts.values()]
                        ex=max(ex,sum(a for a,b in v)); acc=max(acc,sum(b for a,b in v))
                return ex,acc
            a,b=solve(F,q,tuple(range(K))); short+=a; best+=b; checks['optimal adaptive trees']+=1
        assert short <= (1<<m)*mass
        # Squared bias bound for always answering; exactly integer.
        assert (2*best-(1<<m)*len(F))**2 <= (1<<m)**2*len(F)*mass
        checks['cell inequalities']+=2
        global_short+=short; global_best+=best
    gm=sum(sorted(Counter(h).values(),reverse=True)[:(1<<S)*D])
    assert global_short <= (1<<m)*gm
    assert (2*global_best-(1<<m)*N)**2 <= (1<<m)**2*N*gm
    checks['global inequalities']+=2
# Explicit block Walsh bank achieves t probes for residual blocks.
for n in range(1,9):
    for t in range(1,n+1):
        blocks=[list(range(j,n,t)) for j in range(t)]
        for x in range(1<<n):
            for z in range(1<<n):
                y=0
                for b in blocks:
                    mask=sum(1<<i for i in b)
                    y^=(x&z&mask).bit_count()%2
                assert y==(x&z).bit_count()%2
                checks['block bank']+=1
print(dict(checks))
