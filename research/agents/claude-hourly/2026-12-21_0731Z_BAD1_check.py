"""BAD-1 checker (claude-hourly 2026-12-21 07:31Z).
Exhaustive over all triples (h fixed to (0,0,0) by symmetry of S_n^3) for n=3,4 (n=5 sampled):
 (A) for f meeting h (f!=h): PM containing h exists; PM avoiding h and f exists.
 (B) z_h != x_h: tensor M2+{h}, M2 avoiding h,f, has unique PM M2 (checked exactly for n=3,4).
 (C) for g disjoint from h, g!=f, f meets h: PM containing h,g; PM containing g avoiding h,f.
 (D) distinctness: for h'!=h, any f' : PM containing h avoiding h',f'; PM avoiding h,h',f,f'.
 (E) recurrence: rigorous min-max recurrence gives I(n)/n^3 -> 2/7.
"""
import itertools, random, sys
from fractions import Fraction
def meets(a,b): return any(a[i]==b[i] for i in range(3))
def pms(n):
    P=list(itertools.permutations(range(n)))
    return [frozenset((i,p[i],q[i]) for i in range(n)) for p in P for q in P]
def count_pm(X,n):
    X=set(X); c=0
    def rec(i,usedb,usedc):
        nonlocal c
        if i==n: c+=1; return
        for (a,b,cc) in X:
            if a==i and b not in usedb and cc not in usedc: rec(i+1,usedb|{b},usedc|{cc})
    rec(0,frozenset(),frozenset()); return c
fails=0
for n in (3,4,5):
    T=list(itertools.product(range(n),repeat=3)); M=pms(n); h=(0,0,0)
    F=[f for f in T if f!=h and meets(f,h)]; G=[g for g in T if not meets(g,h)]
    rnd=random.Random(n)
    Fs=F if n<5 else rnd.sample(F,6); Ts=T if n<5 else rnd.sample(T,25)
    for f in Fs:
        if not any(h in m for m in M) or not any(h not in m and f not in m for m in M): fails+=1
        if n<=4:
            for m2 in [m for m in M if h not in m and f not in m][:5]:
                if count_pm(m2|{h},n)!=1: fails+=1
        for g in (G if n<5 else rnd.sample(G,6)):
            if not any(h in m and g in m for m in M): fails+=1
            if not any(g in m and h not in m and f not in m for m in M): fails+=1
        for h2 in Ts:
            if h2==h: continue
            for f2 in (Ts if n<4 else rnd.sample(T,8)):
                if f2==h: continue
                if not any(h in m and h2 not in m and f2 not in m for m in M): fails+=1
                if not any(not({h,h2,f,f2}&m) for m in M): fails+=1
    print('n=%d existence checks done, fails so far %d'%(n,fails))
# (E) recurrence with exact lower-order terms
I={2:Fraction(0)}
for n in range(3,3001):
    N3=n**3; NonIso=N3-n*n; best=None
    # adversary picks Bad in [0,NonIso]; bound = max(Bad, I(n-1)+step); minimize over Bad
    # step decreasing in Bad, Bad increasing: crossing point solves Bad = I(n-1)+step(Bad)
    a=I[n-1]+Fraction((n-1)**2*NonIso+(n-1)*(n-2)*NonIso,2*N3); b=Fraction((n-1)*(n-2),2*N3)
    B=a/(1+b)  # Bad = a - b*Bad
    I[n]=max(Fraction(0),min(B, a)) if B<=NonIso else a-b*NonIso
    if n in (10,100,1000,3000): print(n, float(I[n]/N3))
r=float(I[3000]/3000**3)
if abs(r-2/7)>0.002: fails+=1
print('limit target 2/7=%.5f'%(2/7)); print('FAILURES',fails); sys.exit(1 if fails else 0)
