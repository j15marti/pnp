"""Finite checks for PQB-WBC-1/2/3. Python 3.10+, no dependencies."""
from itertools import product
from functools import lru_cache


def events(g):
    return {j:(len(g)-j)*(v-(g[j-1] if j else 0))
            for j,v in enumerate(g) if v!=(g[j-1] if j else 0)}


@lru_cache(None)
def canonical(a, addresses):
    """Find lex-first isolating matrix list by exact finite search over coverage masks."""
    B=max(1,len(addresses)); m=(2*B-1).bit_length(); ell=B.bit_length()
    R=1<<a; M=1<<m; full=(1<<len(addresses))-1
    # For every possible isolation coverage keep the earliest matrix.
    options={}
    for s in range(1<<(a*m)):
        buckets=tuple(sum(((j & ((s>>(a*i))&(R-1))).bit_count()&1)<<i
                          for i in range(m)) for j in addresses)
        mask=sum(1<<k for k,b in enumerate(buckets) if buckets.count(b)==1)
        options.setdefault(mask,(s,buckets))
    ordered=sorted((s,mask,buckets) for mask,(s,buckets) in options.items())
    @lru_cache(None)
    def solve(remaining,covered):
        if not remaining: return () if covered==full else None
        for s,mask,buckets in ordered:
            rest=solve(remaining-1,covered|mask)
            if rest is not None: return ((s,mask,buckets),)+rest
        return None
    layers=solve(ell,0); assert layers is not None
    assigned={}
    for i,(_,mask,buckets) in enumerate(layers):
        for k,j in enumerate(addresses):
            if mask>>k&1 and j not in assigned: assigned[j]=(i,buckets[k])
    assert len(assigned)==len(addresses)==len(set(assigned.values()))
    return ell,M,assigned


def run():
    seq=slot_bits=multi=sort_checks=0
    for a in (1,2,3):
        R=1<<a
        for g in product((-1,0,1),repeat=R):
            E=events(g); assert sum(E.values())==sum(g)
            ell,M,assignment=canonical(a,tuple(E))
            multi+=any(i>0 for i,b in assignment.values())
            vals={assignment[j]:w for j,w in E.items()}; out=0
            for i,b in product(range(ell),range(M)):
                w=vals.get((i,b),0)
                for k in range(a+2):
                    plus=(w>0 and (w>>k)&1)
                    minus=(w<0 and ((-w)>>k)&1)
                    out+=(int(plus)-int(minus))<<k
                    slot_bits+=1
            assert out==sum(g);seq+=1
            # Rank/select escape: exact finite sorting and at most three nonzero jumps.
            order=sorted(range(R),key=lambda j:(g[j],j))
            assert len(set(order))==R and len(events([g[j] for j in order]))<=3
            sort_checks+=1
    affine=0;mins={}
    for a in (2,4):
        R=1<<a;m=a//2;mask=(1<<m)-1
        def f(x):return ((x&mask)&(x>>m)).bit_count()&1
        def rec(cols,span):
            nonlocal affine
            if len(cols)==a:
                for offset in range(R):
                    g=[]
                    for j in range(R):
                        x=offset
                        for i,v in enumerate(cols):
                            if j>>i&1:x^=v
                        g.append(f(x))
                    assert sum(g)==R//2-(1<<(m-1))
                    assert sum(g[j]!=g[j-1] for j in range(1,R,2))==R//4
                    count=len(events(g));assert count>=R//4
                    mins[a]=min(mins.get(a,R),count);affine+=1
                return
            for v in range(1,R):
                if v not in span:rec(cols+[v],span|{x^v for x in span})
        rec([],{0})
    print(dict(ternary_sequences=seq,weighted_slot_bit_pairs=slot_bits,canonical_later_layer_sequences=multi,sorting_controls=sort_checks,affine_orders=affine,min_events=mins,unique_supports=canonical.cache_info().misses,discrepancies=0))


if __name__=='__main__':run()
