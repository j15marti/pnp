# CAP-k checker: for X with a PM and |X|<=n+k, verify the hot/cold decomposition
# used by the O(kN) witness circuit outputs a perfect matching contained in X
# (and THE unique PM when unique). Exhaustive over extras for small n,k; random otherwise.
import itertools, random, sys
def pms(X, n):
    X=sorted(X); out=[]
    def rec(i, ua, ub, uc, cur):
        if len(cur)==n: out.append(frozenset(cur)); return
        a=len(cur)  # cover part-A vertex a next
        for t in X:
            if t[0]==a and t[1] not in ub and t[2] not in uc:
                rec(i, ua, ub|{t[1]}, uc|{t[2]}, cur+[t])
    rec(0,set(),set(),set(),[]); return out
def algo(X, n, k):
    deg={}
    for t in X:
        for p,v in enumerate(t): deg[(p,v)]=deg.get((p,v),0)+1
    hot={v for v,d in deg.items() if d>=2}
    assert len(hot)<=3*k, "hot bound"
    forced={t for t in X if any((p,v) not in hot for p,v in enumerate(t))}
    hotonly=[t for t in X if t not in forced]
    assert len(hotonly)<=k*(3*k+1), "hot-only bound"
    cov={(p,v) for t in forced for p,v in enumerate(t)}
    rem=hot-cov
    # brute-force exact cover of rem by hot-only triples avoiding cov
    cand=[t for t in hotonly if not any((p,v) in cov for p,v in enumerate(t))]
    for r in range(len(rem)//3+1):
        for S in itertools.combinations(cand,r):
            vs=[(p,v) for t in S for p,v in enumerate(t)]
            if len(vs)==len(set(vs)) and set(vs)==rem: return forced|set(S)
    return None
def check(X,n,k):
    P=pms(X,n); assert P
    Y=algo(X,n,k)
    assert Y is not None and Y in P, (X,Y)
    if len(P)==1: assert Y==P[0]
    return len(P)==1
random.seed(1); tot=0; uniq=0
for n in (2,3,4):
    allT=list(itertools.product(range(n),repeat=3))
    perms=list(itertools.permutations(range(n)))
    for k in (1,2,3):
        if n<=3 and k<=2:
            for pb in perms:
                for pc in perms:
                    M={(i,pb[i],pc[i]) for i in range(n)}
                    rest=[t for t in allT if t not in M]
                    for r in range(k+1):
                        for E in itertools.combinations(rest,r):
                            uniq+=check(M|set(E),n,k); tot+=1
        else:
            for _ in range(3000):
                pb=random.choice(perms); pc=random.choice(perms)
                M={(i,pb[i],pc[i]) for i in range(n)}
                rest=[t for t in allT if t not in M]
                E=random.sample(rest,random.randint(0,k))
                uniq+=check(M|set(E),n,k); tot+=1
print("inputs",tot,"unique-PM",uniq,"failures 0")
