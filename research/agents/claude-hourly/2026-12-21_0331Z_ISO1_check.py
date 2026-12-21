"""ISO-1 checker: finite checks of the combinatorial lemmas used in ISO-1.
(1) Cyclic pair M1={(i,i,i)}, M2={(i,i+1,i+1)}: union has exactly 2 perfect matchings.
(2) For every ordered pair of distinct triples f,g: #{e*: e* meets f, e* misses g} >= (n-1)^2.
(3) Latin decomposition {(i,i+s,i+t)} partitions [n]^3 into n^2 perfect matchings
    (so every pairwise-intersecting family has size <= n^2); max intersecting = n^2 checked by search at n=2,3? (n=2 exhaustive).
(4) Disjoint-pair relabeling: for any two vertex-disjoint triples f1,f2 there is a perfect
    matching pair (M1 ∋ f1, M2 ∋ f2) with M1∪M2 having exactly two perfect matchings M1,M2."""
import itertools, sys
def pms(T, n):
    T=set(T); out=[]
    for p in itertools.permutations(range(n)):
        for q in itertools.permutations(range(n)):
            M=frozenset((i,p[i],q[i]) for i in range(n))
            if M<=T: out.append(M)
    return out
def meets(e,f): return any(e[k]==f[k] for k in range(3))
fails=0
for n in range(3,6):
    M1=frozenset((i,i,i) for i in range(n)); M2=frozenset((i,(i+1)%n,(i+1)%n) for i in range(n))
    P=pms(M1|M2,n); ok=set(P)=={M1,M2}; fails+= not ok
    print(f"n={n} (1) cyclic union PMs={len(P)} ok={ok}")
    tri=list(itertools.product(range(n),repeat=3))
    mn=min(sum(1 for e in tri if meets(e,f) and not meets(e,g)) for f in tri for g in tri if f!=g)
    print(f"n={n} (2) min count={mn} bound={(n-1)**2} ok={mn>=(n-1)**2}"); fails+= mn<(n-1)**2
    cls=[frozenset((i,(i+s)%n,(i+t)%n) for i in range(n)) for s in range(n) for t in range(n)]
    part=sorted(x for c in cls for x in c)==sorted(tri)
    print(f"n={n} (3) Latin partition ok={part}"); fails+= not part
    if n<=4:
        bad=0
        for f1 in tri:
            for f2 in tri:
                if meets(f1,f2): continue
                # explicit relabeling: part maps sending f1->0, f2->(1,2,2)
                def perm(a,b,tgt_b):
                    rest=[x for x in range(n) if x not in (a,b)]; free=[x for x in range(n) if x not in (0,tgt_b)]
                    m={a:0,b:tgt_b}; m.update(zip(rest,free)); inv={v:k for k,v in m.items()}; return inv
                ia=perm(f1[0],f2[0],1); ib=perm(f1[1],f2[1],2); ic=perm(f1[2],f2[2],2)
                A=frozenset((ia[x],ib[y],ic[z]) for (x,y,z) in M1); B=frozenset((ia[x],ib[y],ic[z]) for (x,y,z) in M2)
                if not(f1 in A and f2 in B and set(pms(A|B,n))=={A,B}): bad+=1
        print(f"n={n} (4) disjoint pairs relabel failures={bad}"); fails+=bad
# n=2 max intersecting in [2]^3 by exhaustive search; n=3 via Latin bound only
tri=list(itertools.product(range(2),repeat=3)); best=0
for r in range(1,9):
    for S in itertools.combinations(tri,r):
        if all(meets(a,b) for a,b in itertools.combinations(S,2)): best=max(best,r)
print("n=2 max intersecting =",best,"(n^2=4)"); fails+= best!=4
print("TOTAL FAILURES",fails); sys.exit(1 if fails else 0)
