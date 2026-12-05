"""M49-AAR finite controls. Python 3, standard library, deterministic seeds."""
import itertools, math, random, json, time, resource
from collections import Counter

def bit(x,i): return (x >> i) & 1

def mix(x):
    x &= 0xffffffff
    x ^= x >> 16; x = x * 0x7feb352d & 0xffffffff
    x ^= x >> 15; x = x * 0x846ca68b & 0xffffffff
    return x ^ (x >> 16)

def candidate(n, known, values, threshold):
    unknown = ((1 << n)-1) ^ known
    if threshold is not None and threshold < 0:
        a = values
        for _ in range((-a.bit_count()) % 3):
            v=unknown & -unknown; assert v
            a|=v; unknown^=v
        assert a.bit_count()%3==0
        return a
    if threshold is not None:
        a = values | unknown
        assert a.bit_count() >= threshold
        return a
    a = values
    if a.bit_count() % 2 == 0: a |= unknown & -unknown
    assert a.bit_count() % 2 == 1
    return a

def cache(x,s,seed,mode):
    mask=(1<<s)-1
    if mode==0: return x & mask
    if mode==1: return mix(x ^ seed) & mask
    return sum(((x & mix(seed+j)).bit_count()%2)<<j for j in range(s))

def run(n,T,s,q,seed,mode,threshold,C,raw,auth):
    known=values=0; seen={}; replies=[]; errors=[]; failures=[]; trace=[]
    for j in range(T):
        a=candidate(n,known,values,threshold)
        fresh=[i for i in range(n) if not bit(known,i)]
        h=mix(seed ^ (C<<9) ^ (known<<2) ^ values ^ (j<<19))
        # Query count and addresses depend only on replayable data.
        if len(replies)<q and h%4!=0:
            i=fresh[(h>>5)%len(fresh)]
            v=raw(i,len(replies)); replies.append(v); seen[i]=v
        guesses={i:bit(C,i) for i in range(s) if i in fresh}
        guesses.update({i:v for i,v in seen.items() if i in fresh})
        hits=[i for i,v in guesses.items() if bit(a,i)!=v]
        if hits: out=hits[h%len(hits)]
        elif j and mode==1 and h%5==0: out=(known & -known).bit_length()-1
        else: out=fresh[(h>>11)%len(fresh)]
        invalid=out not in fresh
        i=fresh[0] if invalid else out
        prediction=0 if invalid else 1-bit(a,i)
        y=auth(i,prediction,j)
        e=y^prediction
        failures.append(int(invalid or e)); errors.append(e)
        known|=1<<i; values|=y<<i
        trace.append((a,out,i,prediction,y))
    return (tuple(replies),tuple(errors),tuple(failures),known,values,tuple(trace))

def h2(p): return 0.0 if p==0 or p==1 else -p*math.log2(p)-(1-p)*math.log2(1-p)

def log_beta(n,T,domain):
    best=0
    for inds in itertools.combinations(range(n),T):
        mask=sum(1<<i for i in inds)
        best=max(best,max(Counter(x&mask for x in domain).values()))
    return math.log2(best/len(domain)),best

def main():
    start=time.perf_counter(); rng=random.Random(491205)
    count=Counter(); largest_excess=0.0; max_entropy_gap=0.0
    examples=[]
    for n in range(2,9):
        for threshold in (None, (n+1)//2, -1, -2):
            domain=[x for x in range(1<<n) if (x.bit_count()%2==0 if threshold is None else x.bit_count()%3==-threshold if threshold<0 else x.bit_count()<threshold)]
            maxT=n-1 if threshold is None or threshold<0 else n-threshold+1
            for T in sorted({1,maxT,max(1,maxT//2)}):
                logb,beta_count=log_beta(n,T,domain)
                if threshold is not None and threshold < 0:
                    assert beta_count<=max(sum(math.comb(n-T,j) for j in range(n-T+1) if j%3==r) for r in range(3))
                    count["mod3_cylinder_checks"]+=1
                for s in range(min(3,n-1)+1):
                    for q in range(min(3,T)+1):
                        for mode in range(3):
                            seed=rng.getrandbits(32); hist=Counter(); predhist=Counter(); transcripts=Counter(); total_q=total_e=total_fail=0
                            for x in domain:
                                C=cache(x,s,seed,mode)
                                out=run(n,T,s,q,seed,mode,threshold,C,lambda i,k:bit(x,i),lambda i,p,j:bit(x,i))
                                r,e,f,known,values,trace=out
                                replay=run(n,T,s,q,seed,mode,threshold,C,lambda i,k:r[k],lambda i,p,j:p^e[j])
                                assert replay==out and (x&known)==values and known.bit_count()==T
                                assert sum(e)<=sum(f) and len(r)<=q
                                hist[sum(f)]+=1; predhist[sum(e)]+=1; transcripts[(C,r,e)]+=1
                                total_q+=len(r); total_e+=sum(e); total_fail+=sum(f); count['replays']+=1
                            for k in range(T+1):
                                vol=sum(math.comb(T,j) for j in range(k+1))
                                obs=sum(v for j,v in hist.items() if j<=k)
                                obsp=sum(v for j,v in predhist.items() if j<=k)
                                bound=(1<<(s+q))*vol*beta_count
                                assert obs<=bound and obsp<=bound
                                count['integer_tail_checks']+=2
                            assert max(transcripts.values())<=beta_count
                            count['transcript_fiber_checks']+=len(transcripts)
                            N=len(domain); pe=total_e/(N*T); pf=total_fail/(N*T)
                            # Prefix-free cache and variable-length raw reply replay.
                            H=-sum((v/N)*math.log2(v/N) for v in transcripts.values())
                            upper=s+total_q/N+T*h2(pe)
                            assert H+1e-9>=-logb and H<=upper+1e-9
                            assert s+total_q/N+T*h2(min(pf,0.5))+1e-9>=-logb
                            max_entropy_gap=max(max_entropy_gap,upper-H)
                            count['entropy_checks']+=3; count['cases']+=1
                            if threshold is None and s==0 and q==0 and mode==0:
                                assert hist==Counter({k:math.comb(T,k)*(1<<(n-1-T)) for k in range(T+1)})
                                count['exact_binomial_controls']+=1
                            if n==8 and threshold is None and T==7 and mode==0 and (s,q) in ((0,0),(1,0),(2,1),(3,3)):
                                examples.append(dict(n=n,T=T,s=s,q_cap=q,mean_q=total_q/N,mean_failure=pf,tail=dict(sorted(hist.items()))))
    print(json.dumps(dict(counts=dict(count),max_entropy_slack=max_entropy_gap,examples=examples,elapsed_s=time.perf_counter()-start,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),indent=2))
if __name__=='__main__': main()
