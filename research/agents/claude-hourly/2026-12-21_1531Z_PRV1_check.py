# PRV-1 checker: for h fixed and leaf-input sets L of z_h allowed by PRV-1(i),
# count e* (all n^3 triples) with e* meeting h, e* != h... (e*=h allowed: forced output) and e* missing every g in L.
# Claim: min count >= (n-1)^2 - 2(n-1) + 1 = (n-2)^2 ... report exact minimum and compare with (n-2)^2.
# Also verify PM-existence facts used: PM avoiding any 4 given triples, and PM containing h avoiding 3 given triples meeting nothing? (counting) exhaustively n=3,4.
import itertools, sys
def meets(a,b): return any(a[i]==b[i] for i in range(3))
def run(n):
    T=list(itertools.product(range(n),repeat=3)); h=(0,0,0)
    others=[g for g in T if g!=h]
    foreign=lambda g: meets(g,h)
    worst=None
    for k in (1,2):
        for L in itertools.combinations(others,k):
            if k==2 and foreign(L[0]) and foreign(L[1]): continue  # excluded by PRV-1(i)
            c=sum(1 for e in T if meets(e,h) and not any(meets(e,g) for g in L))
            if worst is None or c<worst[0]: worst=(c,L)
    return worst
fails=0
for n in range(3,9):
    w=run(n); ok=w[0]>=(n-2)**2
    fails+= not ok
    print(f"n={n} min#e*={w[0]} (n-2)^2={(n-2)**2} worstL={w[1]} {'OK' if ok else 'FAIL'}")
# PM facts
def pms(n):
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            yield frozenset((i,p[i],q[i]) for i in range(n))
for n in (3,4):
    P=list(pms(n)); T=list(itertools.product(range(n),repeat=3))
    import random; random.seed(1)
    bad=0
    for _ in range(3000):
        S=random.sample(T,4)
        if not any(not (set(S)&M) for M in P): bad+=1
    h=(0,0,0)
    for _ in range(3000):
        f,g=random.sample([t for t in T if t!=h],2)
        if not any(h not in M and f not in M and g not in M for M in P): bad+=1
    print(f"n={n} PM-existence failures={bad}"); fails+=bad
print("TOTAL FAILURES",fails)
