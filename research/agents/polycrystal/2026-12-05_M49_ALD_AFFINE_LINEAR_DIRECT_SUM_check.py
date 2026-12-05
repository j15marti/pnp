import functools,json,time,resource,math,random

def setup(d,J):
    n=(d-1)*J; N=1<<n; full=(1<<N)-1
    residuals=[]
    for a in range(N):
        blocks=[]
        for j in range(J):
            v=(a>>(j*(d-1)))&((1<<(d-1))-1)
            blocks.append(v|((1^(v.bit_count()%2))<<(d-1)))
        residuals.append(blocks)
    coords=[[sum(1<<a for a,rs in enumerate(residuals) if rs[j]>>i&1) for i in range(d)] for j in range(J)]
    masks=[sum(1<<a for a in range(N) if (a&v).bit_count()%2) for v in range(1,N)]
    return n,N,full,coords,masks

def solve(d,J):
    n,N,full,coords,masks=setup(d,J); scans=0
    def terminal(F):return all(any(F&~s==0 for s in row) for row in coords)
    @functools.lru_cache(None)
    def dp(F):
        nonlocal scans
        if terminal(F):return (0,0)
        bestE=10**20; bestW=n+1; parts=set()
        for mask in masks:
            a=F&mask; b=F^a
            if not a or not b:continue
            if a>b:a,b=b,a
            if a in parts:continue
            parts.add(a); scans+=1
            ea,wa=dp(a); eb,wb=dp(b)
            bestE=min(bestE,F.bit_count()+ea+eb)
            bestW=min(bestW,1+max(wa,wb))
        return bestE,bestW
    t=time.perf_counter(); e,w=dp(full)
    assert e*2**(d-2)==N*J*(2**(d-1)-1)
    assert math.ceil(J*math.log2(d))<=w<=J*math.ceil(math.log2(d))
    return dict(d=d,J=J,domain=N,mean_numerator=e,mean=e/N,worst=w,states=dp.cache_info().currsize,splits=scans,seconds=time.perf_counter()-t)

def nonadaptive(d,J):
    n,N,full,coords,masks=setup(d,J)
    # Enumerate every kernel as a subspace of F2^n, then every coset.
    seen={frozenset([0])}; queue=list(seen); checks=0; valid=0
    for K in queue:
        for v in range(1,N):
            if v in K:continue
            H=K|frozenset(v^k for k in K)
            if H not in seen:seen.add(H);queue.append(H)
        left=set(range(N)); ok=True
        while left:
            a=min(left); coset={a^v for v in K};left-=coset
            F=sum(1<<v for v in coset)
            ok &= all(any(F&~s==0 for s in row) for row in coords)
            checks+=1
        assert ok == (len(K)==1)
        valid+=ok
    return dict(d=d,J=J,kernels=len(seen),cosets=checks,valid_kernels=valid)

def rank_accounting(trials=1000):
    rng=random.Random(4917); jumps=0; simultaneous=0
    for _ in range(trials):
        d,J=3,3;n=(d-1)*J;N=1<<n
        L={0}; local=[0]*J;rank=0
        for v in rng.sample(range(1,N),rng.randrange(1,N)):
            if v in L:continue
            L|={u^v for u in L};rank+=1
            new=[sum(1 for u in L if u&~(3<<(2*j))==0).bit_length()-1 for j in range(J)]
            diff=[a-b for a,b in zip(new,local)]
            assert all(0<=x<=1 for x in diff) and sum(new)<=rank
            jumps+=1;simultaneous+=sum(diff)>1;local=new
    return dict(trials=trials,rank_jumps=jumps,simultaneous_local_jumps=simultaneous)

def nonlinear_cache():
    # Diagonal-first selector: enumerate the 16 input pairs.
    odd=[1,2,4,7]; order=[(i,i) for i in range(3)]+[(i,j) for i in range(3) for j in range(3) if i!=j]
    freq={b:0 for b in order}
    for a in odd:
        for b in odd:
            out=next((i,j) for i,j in order if a>>i&1 and b>>j&1);freq[out]+=1
    assert sorted(freq.values())==[1]*6+[3,3,4]
    H=-sum(v/16*math.log2(v/16) for v in freq.values())
    m=12;return dict(frequencies=list(freq.values()),pair_entropy=H,blocks=2*m,shannon_length_upper=m*H+1,linear_cache_bound=3*m)

if __name__=='__main__':
    out=dict(adaptive=[solve(d,j) for d,j in [(2,3),(3,1),(3,2),(3,3),(4,1),(4,2),(5,1),(6,1),(7,1)]],nonadaptive=[nonadaptive(d,j) for d,j in [(2,3),(3,2),(3,3),(4,2),(7,1)]],rank_accounting=rank_accounting(),nonlinear_cache=nonlinear_cache())
    out['peak_rss_kib']=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    print(json.dumps(out,indent=2))
