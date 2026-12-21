# CST-1 checker: exact worst-case z_h constancy credit and the 4/3 recurrence.
# h=(0,0,0). For each bad partner f with |f∩h|=2 and each admissible leaf set L of z_h
# (PRV-1(i): not two foreign signals, not x_h together with a foreign signal; no y_h),
# credit(L) = sum over e* meeting h and f of (1 - #{g in L : e* meets g}/2).
# Claim: min credit = (n-1)(2n-3)/2, so bad triples get bracket (n-1)^2+(n-1)(2n-3) >= good bracket.
import itertools, sys
from fractions import Fraction as F
fails=0
def meets(a,b): return any(x==y for x,y in zip(a,b))
for n in range(3,9):
    T=list(itertools.product(range(n),repeat=3)); h=(0,0,0)
    fs=[f for f in T if sum(x==y for x,y in zip(f,h))==2]
    kind=lambda g: 'h' if g==h else ('for' if meets(g,h) else 'non')
    best=None
    for f in fs:
        E=[e for e in T if meets(e,h) and meets(e,f)]
        if len(E)!=n*(2*n-1): fails+=1
        hit={g:sum(meets(e,g) for e in E) for g in T}
        # leaf sets of size 0,1,2 (multiset of triples; two signals of same triple allowed)
        cands=[()]+[(g,) for g in T]+list(itertools.combinations_with_replacement(T,2))
        for L in cands:
            ks=[kind(g) for g in L]
            if ks.count('for')>=2: continue
            if 'h' in ks and 'for' in ks: continue
            if ks.count('h')>=2: continue  # x_h twice -> unary gate (y_h excluded: cycle)
            c=F(len(E))-F(sum(hit[g] for g in L),2)
            if best is None or c<best: best=c
    target=F((n-1)*(2*n-3),2)
    ok = best==target
    if not ok: fails+=1
    print(f"n={n} min credit={best} target={(n-1)*(2*n-3)}/2 {'OK' if ok else 'FAIL'}")
# recurrence: I(n)-I(n-1) >= (n^3-n^2)*(n-1)*(2n-3)/(2n^3)  (min over good/bad brackets)
I=F(0)
for k in range(4,3001):
    I+=F((k**3-k**2)*(k-1)*(2*k-3),2*k**3)
    if k in (10,100,1000,3000): print(f"n={k} I/n^3 >= {float(I/k**3):.5f}")
print("TOTAL FAILURES",fails); sys.exit(1 if fails else 0)
