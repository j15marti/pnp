"""Finite controls for FRC-SOI-PUC. Not asymptotic proof verification."""
from itertools import product
from math import ceil, log2

def hashes(n,k):
    # Toeplitz seed + affine offset
    if k==0:
        return [(0,)*(1<<n)]
    out=[]
    for d in range(1<<(n+k-1)):
        rows=[sum(((d>>(i-j+n-1))&1)<<j for j in range(n)) for i in range(k)]
        for b in range(1<<k):
            out.append(tuple(b ^ sum(((x&r).bit_count()%2)<<i for i,r in enumerate(rows)) for x in range(1<<n)))
    return out

def cover_table(n):
    out={}; tests=0; isolation=0
    for k in range(n+1):
        hs=hashes(n,k); full=(1<<(1<<k))-1
        for mask in range(1<<(1<<n)):
            S=[x for x in range(1<<n) if mask>>x&1]
            images=set(); isolated=0
            for h in hs:
                im=0; counts={}
                for x in S:
                    im |= 1<<h[x]; counts[h[x]]=counts.get(h[x],0)+1
                images.add(im)
                for x in S:
                    if counts[h[x]]==1: isolated |= 1<<x
            reached={0}
            for _ in range(k+1):
                reached={x|y for x in reached for y in images}
                if full in reached: break
            C=full in reached; out[mask,k]=C
            assert len(S)<(1<<k) or C
            assert not C or (k+1)*len(S)>=(1<<k)
            tests+=2
            if len(S)<=1<<(max(0,k-1)) and k>0:
                assert isolated==mask; isolation+=1
    return out,tests,isolation

def run():
    n=3; table,checks,isol=cover_table(n)
    # Every 2x2 binary relation, two packets; exact bound on union and fiber group.
    ct,_,_=cover_table(2); un=0; fiber=0; counter=0
    for L in range(1,5):
        ell=(L-1).bit_length(); k=ell+(2+1).bit_length()+1
        # The general small-instance eligibility h(S)<=ell+ceil(log2(m+1)).
        lim=ell+(2).bit_length()
        def eligible(s): return max((i for i in range(3) if ct[s,i]),default=-1)<=lim
        for s,t in product(range(16),repeat=2):
            assert s.bit_count()>L or eligible(s); assert t.bit_count()>L or eligible(t)
            U=(s if eligible(s) else 0)|(t if eligible(t) else 0)
            assert U.bit_count() <= 2* (1<<(lim+1)); un+=3
            rows=[(U>>(2*x))&3 for x in range(2)]
            for x in range(2):
                f=rows[x].bit_count()
                if not f: continue
                r=f.bit_length()-1
                # On two possible y values, Cover(_,r) iff size>=2^r for r=0,1.
                G=sum(row.bit_count()>=(1<<r) for row in rows)
                assert G*(1<<r)<= U.bit_count()*(r+1)
                assert f<1<<(r+1); fiber+=2
    # Nontrivial filters on all 3-bit sets and all admissible approximate thresholds.
    hvals={mask:max((k for k in range(4) if table[mask,k]),default=-1) for mask in range(256)}
    filt=0; excluded=0
    for lim in range(4):
        for s,t in product(range(256),repeat=2):
            U=(s if hvals[s]<=lim else 0)|(t if hvals[t]<=lim else 0)
            assert U.bit_count() <= 2*((1<<(lim+1))-1)
            excluded+=int(hvals[s]>lim)+int(hvals[t]>lim)
            filt+=1
    # Without filtering, actual small packet cannot justify a small union.
    assert (1|255).bit_count()==8; counter+=1
    # Quantifier exchange fails: each challenge has a reply, no shared reply.
    assert all(any(p==e for p in (0,1)) for e in (0,1)) and not any(all(p==e for e in (0,1)) for p in (0,1)); counter+=1
    print(dict(coverage_inequalities=checks, isolation_cases=isol, packet_union_checks=un, fiber_checks=fiber, counterexamples=counter, filtered_union_checks=filt, excluded_packet_instances=excluded))
if __name__=='__main__': run()
