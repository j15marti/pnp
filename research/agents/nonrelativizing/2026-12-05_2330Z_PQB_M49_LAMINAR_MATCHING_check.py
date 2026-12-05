#!/usr/bin/env python3
"""Finite controls for PQB-LMP49. No SAT solver or physical CM benchmark."""
from itertools import product
from random import Random
from math import log2


def parity_table(active, width):
    h = {(width, x): int(x in active) for x in range(1 << width)}
    for d in range(width - 1, -1, -1):
        for p in range(1 << d):
            h[d, p] = h[d + 1, 2*p] ^ h[d + 1, 2*p+1]
    return h


def pairing_from_h(h, width, x):
    if not h[width, x]:
        return x
    for d in range(width, 0, -1):
        p = x >> (width-d)
        sibling = p ^ 1
        if h[d, sibling]:
            for level in range(d+1, width+1):
                sibling = 2*sibling if h[level, 2*sibling] else 2*sibling+1
            return sibling
    return x  # only possible for unique root survivor in odd set


def verify_pairing(active, width, B):
    n = 1 << width
    assert all((B[x] != x) == (x in active) and B[B[x]] == x for x in range(n))
    count = 0
    for d in range(width+1):
        for p in range(1 << d):
            left, right = p << (width-d), (p+1) << (width-d)
            crosses = sum(not left <= B[x] < right for x in range(left,right))
            size = sum(x in active for x in range(left,right))
            assert crosses == (size & 1)
            count += 1
    return count


def dense_b(m, half, x, loc=None):
    if loc is not None and x == 2*loc:
        return half, x  # removed vertex, fixed
    if loc is not None and x == 2*loc+1:
        return half ^ 1, x  # one cross edge
    return half, x ^ 1


def h2(x):
    if x == 0 or x == 1:
        return 0.0
    return -x*log2(x)-(1-x)*log2(1-x)


def main():
    counts = dict(truth_tables=0, laminar_cuts=0, dense_pairers=0,
                  disjoint_support_checks=0, cache_source_runs=0,
                  cache_policy_tests=0, explicit_crossing_decodes=0)
    for m in range(1,4):
        M=1<<m; width=m+1
        for mask in range(1<<M):
            active={b*M+x for b in range(2) for x in range(M) if mask>>x&1}
            h=parity_table(active,width)
            B=[pairing_from_h(h,width,x) for x in range(2*M)]
            counts['truth_tables']+=1
            counts['laminar_cuts']+=verify_pairing(active,width,B)
            assert any(B[x]>=M for x in range(M)) == bool(mask.bit_count()&1)
            counts['explicit_crossing_decodes']+=1
    for m in range(1,8):
        M=1<<m; width=m+1
        base=[b*M+y for h in range(2) for x in range(M) for b,y in [dense_b(m,h,x)]]
        counts['laminar_cuts']+=verify_pairing(set(range(2*M)),width,base)
        counts['dense_pairers']+=1
        supports=[]
        for j in range(M//2):
            active=set(range(2*M))-{2*j,M+2*j}
            B=[b*M+y for h in range(2) for x in range(M) for b,y in [dense_b(m,h,x,j)]]
            counts['laminar_cuts']+=verify_pairing(active,width,B)
            diff={x for x in range(2*M) if B[x]!=base[x]}
            assert len(diff)==4 and all(diff.isdisjoint(s) for s in supports)
            counts['disjoint_support_checks']+=len(supports)
            supports.append(diff)
            counts['dense_pairers']+=1
    # Arbitrary sampled nonlinear cache and side message; adaptive policies
    # have a deterministic null path for each fixed message pair and challenge.
    # Exhaustively average over independent parity bits and defect locations.
    rng=Random(490123)
    k=2
    for m in range(4,7):
        M=1<<m; D=M//2
        sources=list(product(range(1<<k),product(range(D),repeat=k)))
        for s,b,q in [(0,0,1),(1,0,1),(0,1,2),(1,1,1)]:
            eta=min(1, (1<<s)*(1<<b)*q/D)
            for _ in range(8):
                # state and side-message functions need not be linear.
                enc=[(rng.randrange(1<<s),tuple(rng.randrange(1<<b) for _ in range(k))) for _ in sources]
                # Shared seed specifies an arbitrary adaptive map from replies to next queries.
                seed=rng.randrange(1<<30)
                def run(z,t,i,H,locs):
                    state=(seed+z*7919+t*104729+i*17) & 0xffffffff
                    hit=False
                    for _ in range(q):
                        state=(1664525*state+1013904223)&0xffffffff
                        j=(state>>16)%k; half=(state>>12)&1; x=state%M
                        a=dense_b(m,half,x,locs[j] if H>>j&1 else None)
                        hit |= a!=dense_b(m,half,x)
                        state=(state*31+a[0]*M+a[1])&0xffffffff
                    return (state>>16)&1, hit
                hits=errs=pred_err=0
                for (H,locs),(z,t) in zip(sources,enc):
                    for i in range(k):
                        val,hit=run(z,t[i],i,H,locs)
                        null,_=run(z,t[i],i,0,locs)
                        assert hit or val==null
                        hits+=hit; errs+=val!=((H>>i)&1); pred_err+=null!=((H>>i)&1)
                        counts['cache_source_runs']+=1
                denom=len(sources)*k
                assert hits/denom <= eta+1e-12
                assert pred_err<=errs+hits
                # fixed-length messages: s + k*b is the charged information cap.
                assert s+k*b >= k*(1-h2(min(.5,errs/denom+eta)))-1e-12
                counts['cache_policy_tests']+=1
    print(counts)
    print('PASS: all finite assertions; no asymptotic or physical resource claim tested.')


if __name__=='__main__':
    main()
