import json
from itertools import combinations

def span(xs):
    S={0}
    for x in xs: S |= {v^x for v in S}
    return S

def check(n, D, qmax, counts):
    N=1<<n; full=(1<<N)-1
    masks=[sum(1<<x for x in range(N) if (w&x).bit_count()%2) for w in range(N)]
    cuts=[masks[d] for d in D if d]
    weights=[F.bit_count() for F in range(full+1)]
    hull=[]
    for F in range(1,full+1):
        a=(F&-F).bit_length()-1
        H=span(x^a for x in range(N) if F>>x&1)
        if 2*weights[F]>len(H):
            U={w for w in range(N) if all(not ((w&x).bit_count()%2) for x in H)}
            hull.append((F,U))
    V={0}; errors=[[min((F&m).bit_count(),(F&(full^m)).bit_count()) for F in range(full+1)] for m in masks]
    for q in range(qmax+1):
        miss=set(range(N))-V
        mass_sets={w:[u for u in range(N) if u^w in V] for w in miss}
        cover_masks=[sum(1<<w for w in miss if u^w in V) for u in range(N)]
        for F in range(full+1):
            # unnormalized Walsh coefficients of the one-bit cache sign
            W=[2*weights[F]-N]+[2*(weights[F]-2*(F&m).bit_count()) for m in masks[1:]]
            assert sum(v*v for v in W)==N*N
            exact=[]
            for w in miss:
                bias=N-2*(errors[w][F]+errors[w][full^F])
                mass=sum(W[u]**2 for u in mass_sets[w])
                assert 0<=bias<=N and bias*bias<=mass
                counts['bias_checks']+=1
                if bias==N: exact.append(w)
            if exact:
                support={u for u,v in enumerate(W) if v}
                assert W[0]==0 and all(support<=set(mass_sets[w]) for w in exact)
                u=min(support)
                assert all(w^u in V for w in exact)
                counts['exact_nontrivial_cache_checks']+=1
            E=sum(1<<w for w in miss if errors[w][F]==0)
            if F and E:
                m=E.bit_count(); lam=max((E&A).bit_count() for A in cover_masks)
                assert weights[F]*(m+lam)<=N*lam
                counts['centered_fiber_checks']+=1
            counts['cache_budget_checks']+=1
        for F,U in hull:
            cover={u^v for u in U for v in V}
            assert all(errors[w][F] or w in cover for w in range(N))
            counts['dense_hull_checks']+=1
        if q==qmax: break
        V|={u^d for u in V for d in D}
        errors=[[min([e[F]]+[e[F&c]+e[F&(full^c)] for c in cuts]) for F in range(full+1)] for e in errors]
    counts['dictionary_cases']+=1

def main():
    counts=dict(bias_checks=0,exact_nontrivial_cache_checks=0,cache_budget_checks=0,dense_hull_checks=0,dictionary_cases=0,centered_fiber_checks=0,disjoint_block_controls=0)
    for n in range(1,4):
        for mask in range(1<<((1<<n)-1)):
            D=[0]+[d for d in range(1,1<<n) if mask>>(d-1)&1]
            check(n,D,n,counts)
    check(4,[0,1,2,4,8],4,counts)
    # Sharp half-density exception: graph of AND, all parities answered by two probes.
    F={0,1,2,7}; assert len(span(F))==8 and len(F)*2==8
    assert len({x&3 for x in F})==4 and 7 .bit_count()==3
    for q in range(1,4):
        for k in range(1,6):
            n=2*q*k; C=span(((1<<(2*q))-1)<<(2*q*j) for j in range(k))
            assert all(w.bit_count()>=2*q for w in C if w)
            for a,b,c in combinations(C,3):
                assert max((a^b).bit_count(),(a^c).bit_count(),(b^c).bit_count())>2*q
                counts['disjoint_block_controls']+=1
            # Spectral overlap is at most 2, with equality at the midpoint of a block.
            mid=(1<<q)-1; assert sum((w^mid).bit_count()<=q for w in C)==2
            assert 2*(1<<(k-1)) < (1<<k)+1
    print(json.dumps(counts,indent=2))
if __name__=='__main__': main()
