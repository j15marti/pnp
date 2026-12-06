import json

def parity(x): return x.bit_count() & 1

def span(xs):
    S={0}
    for x in xs: S |= {y^x for y in S}
    return frozenset(S)

def subspaces(n):
    S={frozenset({0})}
    for x in range(1,1<<n):
        S |= {span(tuple(u)+(x,)) for u in S}
    return S

def good(F,C,n):
    if not F: return True
    a=F[0]; ds=[x^a for x in F]
    patterns={tuple(parity(w & x) for x in ds) for w in [0]+[1<<i for i in range(n)]}
    return all(tuple(parity(w & x) for x in ds) in patterns for w in C)

def check():
    out=[]; total=0; direct=0; gap=[]; two=[]; quotient=0
    for n in range(1,5):
        V=range(1<<n); subs=subspaces(n); fibers=[]; D=[0]+[1<<i for i in range(n)]
        for bits in range(1,1<<(1<<n)):
            F=[x for x in V if bits>>x&1]; a=F[0]
            U=span(x^a for x in F)
            avail=frozenset(w for w in V if any(all(not parity((w^v)&x) for x in U) for v in D))
            patterns={tuple(parity(v&x) for x in [y^a for y in F]) for v in D}
            direct_avail=frozenset(w for w in V if tuple(parity(w&(x^a)) for x in F) in patterns)
            assert direct_avail==avail
            direct+=1
            fibers.append((len(F),len(U),avail))
        for C in subs:
            r=min(len(U).bit_length()-1 for U in subs if C <= {u^v for u in U for v in D})
            for U in subs:
                rep=lambda w:min(w^u for u in U)
                assert ({rep(w) for w in C}<={rep(v) for v in D}) == (C<={u^v for u in U for v in D})
                quotient+=1
            overlap=max(sum((w^v).bit_count()<=1 for w in C) for v in V)
            spectral=next(s for s in range(n+1) if (1<<s)*overlap>=len(C))
            assert r>=spectral
            if r>spectral: gap.append((n, sorted(C), r, spectral))
            mx=0
            for size,hull,avail in fibers:
                if C<=avail:
                    assert hull<=1<<(n-r)
                    mx=max(mx,size)
                total+=1
            assert mx==1<<(n-r)
        out.append({'n':n,'codes':len(subs),'nonempty_fibers':len(fibers)})
        # Independent restricted adaptive decision-tree recurrence, for q=2.
        N=1<<n; full=(1<<N)-1
        masks=[sum(1<<x for x in V if parity(w&x)) for w in V]
        cuts=[masks[1<<i] for i in range(n)]
        A=[ [sum(1<<w for w,m in enumerate(masks) if F&m in (0,F)) for F in range(full+1)] ]
        for q in (1,2):
            prev=A[-1]; nxt=[]
            for F in range(full+1):
                a=prev[F]
                for c in cuts: a |= prev[F&c]&prev[F&(full^c)]
                nxt.append(a)
            A.append(nxt)
        for F,(_,_,avail) in enumerate(fibers,1): assert A[1][F]==sum(1<<w for w in avail)
        gap2=0
        for C in subs:
            cm=sum(1<<w for w in C)
            r=min(len(U).bit_length()-1 for U in subs if C<={u^v for u in U for v in V if v.bit_count()<=2})
            mx=max(F.bit_count() for F in range(1,full+1) if A[2][F]&cm==cm)
            if mx>1<<(n-r): gap2+=1
        two.append({'n':n,'codes':len(subs),'larger_nonlinear_fiber_cases':gap2})
    # 2-probe graph of AND: each of 8 parity masks is determined by x1,x2.
    F=[x | (((x&1) & ((x>>1)&1))<<2) for x in range(4)]
    assert len(span(x^F[0] for x in F))==8
    for w in range(8): assert len({(x&3,parity(w&x)) for x in F})==4
    assert not good(F,range(8),3)
    C={0,3,5,6}; assert C<={u^v for u in (0,7) for v in (0,1,2,4)}
    assert all(not C<={u^v for u in (0,a) for v in (0,1,2,4)} for a in C-{0})
    print(json.dumps({'one_probe':out,'fiber_code_checks':total,'two_probe_counterexample':F,'direct_fiber_checks':direct,'quotient_checks':quotient,'spectral_gap_count':len(gap),'first_gap':gap[0] if gap else None,'two_probe_search':two},indent=2))
if __name__=='__main__': check()
