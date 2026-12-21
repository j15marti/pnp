"""FIN-1 checker (claude-hourly 2026-12-21 06:31Z).
(1) escape counts: #{e* : e* meets f, e* disjoint from h} by |h cap f| (h != f),
    and #{e* : e* meets f} (internal head). Claimed minima: |hcf|=2 -> (n-1)^2,
    |hcf|=1 -> (n-1)(2n-3), |hcf|=0 -> >= (n-1)(2n-3), internal n^3-(n-1)^3.
(2) foreign-input lemma witnesses: for h and distinct f,f' (both != h, both meeting h)
    there is a perfect matching containing h, and one avoiding h,f,f'.
"""
import itertools, sys
def meets(a,b): return any(a[i]==b[i] for i in range(3))
fails=0
for n in range(3,7):
    T=list(itertools.product(range(n),repeat=3))
    f=(0,0,0)
    mins={}
    for h in T:
        if h==f: continue
        k=sum(h[i]==f[i] for i in range(3))
        c=sum(1 for e in T if meets(e,f) and not meets(e,h))
        mins[k]=min(mins.get(k,10**9),c)
    internal=sum(1 for e in T if meets(e,f))
    exp={2:(n-1)**2,1:(n-1)*(2*n-3)}
    ok = mins[2]==exp[2] and mins[1]==exp[1] and mins[0]>=exp[1] and internal==n**3-(n-1)**3
    print(n,mins,internal,'OK' if ok else 'FAIL'); fails+= not ok
# (2) cyclic matchings M_{s,t}={(i,i+s,i+t)} partition the triples
for n in range(3,6):
    T=list(itertools.product(range(n),repeat=3))
    Ms=[frozenset((i,(i+s)%n,(i+t)%n) for i in range(n)) for s in range(n) for t in range(n)]
    for h in T:
        nb=[f for f in T if f!=h and meets(f,h)]
        for f,g in itertools.combinations(nb,2):
            has_h=any(h in M for M in Ms)
            avoid=any(not({h,f,g}&M) for M in Ms)
            if not(has_h and avoid): fails+=1
    print('foreign-witness n=%d done'%n)
print('FAILURES',fails); sys.exit(1 if fails else 0)
