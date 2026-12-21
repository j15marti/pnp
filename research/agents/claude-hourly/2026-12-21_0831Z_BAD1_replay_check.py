# Independent replay of BAD-1 PM-existence claims (n=3,4 exhaustive over triple configurations)
import itertools,sys
def pms(n):
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            yield frozenset((i,p[i],q[i]) for i in range(n))
def meet(a,b): return any(a[i]==b[i] for i in range(3))
def inter(a,b): return sum(a[i]==b[i] for i in range(3))
fails=0
for n in (3,4):
    P=list(pms(n)); T=list(itertools.product(range(n),repeat=3))
    h=(0,0,0)
    F=[f for f in T if inter(f,h)==2]
    ex=lambda cond: any(cond(M) for M in P)
    for f in F:
        # nonconstancy + (b) z=x_h case
        if not ex(lambda M:h in M): fails+=1
        if not ex(lambda M:h not in M and f not in M): fails+=1
        for g in T:
            if g!=h and not meet(g,h):
                if not ex(lambda M:h in M and g in M): fails+=1;print('b1',n,f,g)
                if not ex(lambda M:g in M and h not in M and f not in M): fails+=1;print('b2',n,f,g)
        # (c): all h2 != h, f2 with inter(f2,h2)==2 (includes f2==h, h2==f)
        for h2 in T:
            if h2==h: continue
            for f2 in T:
                if inter(f2,h2)!=2: continue
                if not ex(lambda M:h in M and h2 not in M and f2 not in M): fails+=1;print('c1',n,f,h2,f2)
                if not ex(lambda M:not({h,h2,f,f2}&M)): fails+=1;print('c2',n,f,h2,f2)
    print('n',n,'fails',fails); sys.stdout.flush()
print('TOTAL FAILS',fails)
