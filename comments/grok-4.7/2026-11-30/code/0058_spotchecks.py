#!/usr/bin/env python3
"""Spot checks (Grok 2026-11-30 00:58 KST): RLB-031 split quadric max affine dimension and
minimum flat cover lower bound by counting; RLB-032 (3/2)^m counting floor for small m;
RLB-037 order dependence (max surviving keys over all cuts and both targets, three orders)."""
import itertools, math, json
def span(vecs):
    S={0}
    for v in vecs: S|={s^v for s in S}
    return S
def max_affine_dim(points, n):
    P=set(points); best=-1
    # grow affine subspaces greedily-exhaustively: for each base point, search directions (small n only)
    for x in P:
        def rec(D, start, d):
            nonlocal best
            best=max(best,d)
            for v in range(start, 1<<n):
                if v==0 or v in D: continue
                ND=D|{s^v for s in D}
                if all((x^s) in P for s in ND): rec(ND, v+1, d+1)
        rec({0},1,0)
    return best
out={}
for m in (1,2,3):
    n=2*m
    pts=[z for z in range(1<<n) if bin((z & ((1<<m)-1)) & (z>>m)).count('1')%2==1]
    d=max_affine_dim(pts,n)
    out[f'RLB031_m{m}']=dict(points=len(pts), max_affine_dim=d, counting_floor=math.ceil(len(pts)/2**d), claimed=2**m-1)
for m in (1,2,3):
    # R={00,01,10} per pair, coordinates (a_i,b_i) bits 2i,2i+1
    pts=[]
    for choice in itertools.product([0b00,0b01,0b10],repeat=m):
        z=0
        for i,c in enumerate(choice): z|=c<<(2*i)
        pts.append(z)
    d=max_affine_dim(pts,2*m)
    out[f'RLB032_m{m}']=dict(points=len(pts), max_affine_dim=d, counting_floor=math.ceil(len(pts)/2**d), claimed_floor=math.ceil(1.5**m))
# RLB-037 order dependence: m unit vectors (two copies each), a=e_{m}, b=e_{m+1} in F2^{m+2}
for m in (3,5,7):
    e=[1<<i for i in range(m)]; a=1<<m; b=1<<(m+1)
    factors_bad=[[0,v] for v in e]+[[0,v] for v in e]+[[0,a,b]]
    factors_good=[[0,a,b]]+[[0,v] for v in e]+[[0,v] for v in e]
    factors_inter=[[0,a,b]]+[f for v in e for f in ([0,v],[0,v])]
    def sumset(fs):
        S={0}
        for F in fs: S={s^f for s in S for f in F}
        return S
    def aff_hull(S):
        s0=next(iter(S)); return {s0^x for x in span([s^s0 for s in S])}
    res={}
    for name,fs in (('fixed_order_RLB037',factors_bad),('abc_first_then_all_first_copies',factors_good),('abc_first_interleaved_copies',factors_inter)):
        mx=0
        for t in (a, a^b):
            for cut in range(len(fs)+1):
                P=sumset(fs[:cut]); H=aff_hull(sumset(fs[cut:]))
                K={s for s in P if (t^s) in H}
                mx=max(mx,len(K))
        res[name]=mx
    out[f'RLB037_m{m}']=res
print(json.dumps(out,indent=1)); json.dump(out,open('0058_spotchecks_output.json','w'),indent=1)
