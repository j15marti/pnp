# SFL-1 checker: stopped-frontier lemma for dense 3DM witness circuits.
# (1) M + {e} has unique perfect matching M (n=3 exhaustive, n=4 exhaustive over e for fixed M by symmetry).
# (2) For every e and every set F' of triples (e not in F') with |F'| < (n-1)^2, there exist
#     M1 containing e avoiding F' and M2 avoiding F' and e.  (n=3 exhaustive over all F', |F'|<=3)
# (3) Tightness of the counting for this method at n=3: some F' of size (n-1)^2 = 4 blocks M1.
import itertools, sys
def matchings(n):
    P=list(itertools.permutations(range(n)))
    return [frozenset((i,p[i],q[i]) for i in range(n)) for p in P for q in P]
def count_pm(X,n):
    X=list(X); c=0
    for S in itertools.combinations(X,n):
        if len({t[0] for t in S})==n and len({t[1] for t in S})==n and len({t[2] for t in S})==n: c+=1
    return c
ok=True
for n in (3,4):
    Ms=matchings(n); T=[(i,j,k) for i in range(n) for j in range(n) for k in range(n)]
    Mlist = Ms if n==3 else Ms[:1]
    for M in Mlist:
        for e in T:
            if e in M: continue
            if count_pm(M|{e},n)!=1: ok=False; print("uniq fail",n,M,e)
    print("unique-after-adding-one-triple n=%d ok"%n, ok)
n=3; Ms=matchings(n); T=[(i,j,k) for i in range(n) for j in range(n) for k in range(n)]
bad=0; tested=0
for e in T:
    thru=[M for M in Ms if e in M]; avoid=[M for M in Ms if e not in M]
    others=[t for t in T if t!=e]
    for q in range((n-1)**2):
        for F in itertools.combinations(others,q):
            Fs=set(F); tested+=1
            if not any(not (M&Fs) for M in thru) or not any(not (M&Fs) for M in avoid): bad+=1
print("n=3 F' tests",tested,"failures",bad)
e=(0,0,0); thru=[M for M in Ms if e in M]
block=None
for F in itertools.combinations([t for t in T if t!=e],4):
    if all(M&set(F) for M in thru): block=F; break
print("blocking F' of size 4 for M1 at n=3:",block)
sys.exit(0 if ok and bad==0 and block else 1)
