import itertools as it, random, json, time, resource

def par(x): return x.bit_count()&1
def span(vs):
    d={}
    for x in vs:
        while x:
            p=x.bit_length()-1
            if p in d: x^=d[p]
            else: d[p]=x; break
    return d

def has(d,x):
    while x:
        p=x.bit_length()-1
        if p not in d:return False
        x^=d[p]
    return True

def tt(n,mask):
    return sum((int((x&mask)==mask)<<x) for x in range(1<<n))
def xorall(xs):
    a=0
    for x in xs:a^=x
    return a

def quads(n):
    ms=[m for m in range(1<<n) if m.bit_count()<=2]
    ts=[tt(n,m) for m in ms]
    return ms,ts

def polar_rank(f,dirs,base=0):
    return len(span(sum(((f>>(base^u^v) ^ f>>(base^u) ^ f>>(base^v) ^ f>>base)&1)<<j for j,v in enumerate(dirs)) for u in dirs))

def run():
    start=time.monotonic();rng=random.Random(49061); cases=0; no=0; aff_no=0; pred_hist={}; checks=0; one_gate_checks=0
    # n=1..3 exhaustive R0; all pairs of affine b coefficients for n<=2, seeded pairs n=3.
    for n in range(1,4):
        full=(1<<(1<<n))-1; xbits=[tt(n,1<<i) for i in range(n)]; aff=[xorall(t for j,t in enumerate([full]+xbits) if (a>>j)&1) for a in range(1<<(n+1))]
        ms,ts=quads(n); qs=[xorall(t for j,t in enumerate(ts) if (a>>j)&1) for a in range(1<<len(ts))]
        pairs=list(it.product(aff,repeat=2)) if n<=2 else rng.sample(list(it.product(aff,repeat=2)),80)
        for L in pairs:
            K=[x for x in range(1<<n) if all(((f>>x)&1)==0 for f in L)]
            # kernel of homogeneous linear parts, including inconsistent case.
            ker=[x for x in range(1<<n) if all(((f>>x)^f)&1==0 for f in L)]
            dirs=list(span(ker).values()); gen=span([f&a for f in L for a in [full]+xbits]);
            one_gate={a&b&v for a in aff for b in aff for v in [L[0],L[1],L[0]^L[1]]}
            for R in qs:
                cases+=1; isno=all((R>>x)&1==0 for x in K)
                if not isno: continue
                no+=1; g=0 if K else polar_rank(R,dirs)//2
                pred_hist[g]=pred_hist.get(g,0)+1
                assert has(gen,R)==(g==0); checks+=1
                if g==0:aff_no+=1
                else:
                    assert g==1 and any(has(gen,R^v) for v in one_gate); one_gate_checks+=1
                # A direct exhaustive check of all pairs of affine candidate functions for selected instances.
                if cases%97==0:
                    assert any(((L[0]&b0)^(L[1]&b1))==R for b0 in aff for b1 in aff)==(g==0);checks+=1
    # Search for a quadratic UNSAT cover with no affine multiplier identity.
    witness=None; attempts=0
    for n in range(3,7):
        full=(1<<(1<<n))-1; ms,ts=quads(n); xs=[full]+[tt(n,1<<i) for i in range(n)]
        for _ in range(25000):
            attempts+=1
            masks=[rng.randrange(1,1<<len(ms)) for j in range(rng.randrange(2,7))]
            ps=[xorall(t for j,t in enumerate(ts) if (a>>j)&1) for a in masks]
            cover=0
            for p in ps:cover|=p
            if cover==full and not has(span([p&x for p in ps for x in xs]),full):
                witness={'n':n,'monomial_masks':ms,'polynomial_masks':masks,'truth_tables':ps,'span_rank':len(span([p&x for p in ps for x in xs]))};break
        if witness:break
    assert witness is not None
    n=witness['n']; p,q=witness['truth_tables']; full=(1<<(1<<n))-1
    assert witness['polynomial_masks']==[1490,121]
    dual=1387; xs=[full]+[tt(n,1<<i) for i in range(n)]
    assert par(dual) and all(not par(dual&r&x) for r in [p,q] for x in xs)
    assert p|q==full and polar_rank(q,[1,2,4,8])==2
    a,b,c,d=xs[1:]; assert q==full^c^((a^b)&(b^c))^b
    assert (p&(full^q))^q==full
    print(json.dumps({'one_gate_checks':one_gate_checks,'cases':cases,'no_cases':no,'affine_no_cases':aff_no,'predicted_min_and_hist':pred_hist,'checks':checks,'cover_attempts':attempts,'counterexample':witness,'seconds':time.monotonic()-start,'peak_rss_kib':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss},indent=2))
if __name__=='__main__':run()
