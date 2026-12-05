#!/usr/bin/env python3
"""Grok 4.7 2026-12-06 0456 KST: exact t-probe all-mask parity sketch (M49-MSP-1) vs covering codes.
s_lin(r,t) = r - max{m : ell(m,t) <= r}  (MSP-1 linear criterion: covering radius of C <= t).
Lower bound (MSP-1 dimension bound, valid for NONLINEAR snapshots): s >= r - floor(log2 D_t(r)).
MSP-1 t-block construction: s_blk = r - t*floor(log2(floor(r/t)+1)).
ell(m,t) and column sets come from 2026-12-06_0456_cover_len.c (exhaustive, outputs pasted below)."""
from math import comb, floor, log2
from itertools import product
ELL = {2:{2:[1,2],3:[1,2,4,3],4:[1,2,4,8,15],5:[1,2,4,8,16,3,5,6,31],
          6:[1,2,4,8,16,32,3,5,6,24,40,48,63]},
       3:{3:[1,2,4],4:[1,2,4,8,3],5:[1,2,4,8,16,15],6:[1,2,4,8,16,32,63]}}
def D(r,t): return sum(comb(r,i) for i in range(t+1))
def flog2(x): return x.bit_length()-1
def covers(cols,m,t):
    reach={0}
    for _ in range(t): reach|={a^c for a in reach for c in cols}
    return len(reach)==1<<m
def eval_syn(cols,x):
    s=0
    for i,c in enumerate(cols):
        if x>>i&1: s^=c
    return s
def pc(x): return bin(x).count('1')&1
fails=0
print("== ell(m,t) column sets re-verified (sums of <=t cover F2^m) ==")
for t in ELL:
    for m,cols in ELL[t].items():
        ok=covers(cols,m,t); fails+= (not ok)
        print(f"t={t} m={m} ell={len(cols)} cover_ok={ok}")
print("\n== table: r, D_t(r), LB(nonlinear), s_lin (exact linear), s_blk (MSP-1 blocks) ==")
rows=[]
for t,rmax in ((2,15),(3,8)):
    for r in range(t,rmax+1):
        LB=r-flog2(D(r,t))
        mmax=max([m for m,c in ELL[t].items() if len(c)<=r]+[0])
        # sphere bound must certify no larger m (needs 2^(m+1) > D) for exactness of s_lin
        sphere_ok = (1<<(mmax+1))>D(r,t) or (mmax+1) in ELL[t]
        assert (1<<(mmax+1))>D(r,t) or (mmax+1) in ELL[t]
        slin=r-mmax
        sblk=r-t*flog2(r//t+1)
        status="EXACT(all snapshots)" if slin==LB else "linear exact; nonlinear OPEN in ["+str(LB)+","+str(slin)+"]"
        rows.append((t,r,D(r,t),LB,slin,sblk,status))
        print(f"t={t} r={r:2d} D={D(r,t):4d} LB={LB:2d} s_lin={slin:2d} s_blk={sblk:2d} gain_vs_blk={sblk-slin} {status}")
print("\n== brute-force covering radius of C=ker H (H = ell columns zero-padded), r<=10 ==")
for t,rmax in ((2,10),(3,8)):
    for r in range(t,rmax+1):
        mmax=max([m for m,c in ELL[t].items() if len(c)<=r]+[0])
        cols=(ELL[t][mmax] if mmax else [])+[0]*(r-(len(ELL[t][mmax]) if mmax else 0))
        C=[x for x in range(1<<r) if eval_syn(cols,x)==0]
        rad=max(min(bin(u^c).count('1') for c in C) for u in range(1<<r))
        ok = rad<=t and len(C)==1<<(r-mmax); fails+=(not ok)
        print(f"t={t} r={r} dimC={r-mmax} covering_radius={rad} ok={ok}")
print("\n== full semantic decoder check (snapshot = dimC inner products, <=t probes), all x,u ==")
for t,r in ((2,5),(2,6),(2,7),(2,8),(3,6),(3,7)):
    mmax=max(m for m,c in ELL[t].items() if len(c)<=r)
    cols=ELL[t][mmax]+[0]*(r-len(ELL[t][mmax]))
    C=[x for x in range(1<<r) if eval_syn(cols,x)==0]
    # basis of C by greedy elimination
    basis=[]; piv=[]
    for c in C:
        v=c
        for b in basis:
            if v^b < v: v^=b
        if v: basis.append(v); basis.sort(reverse=True)
    assert len(basis)==r-mmax
    # for each u: representation u = c + e with wt(e)<=t, c expressed in basis coords
    plan={}
    for u in range(1<<r):
        best=min(C,key=lambda c: bin(u^c).count('1'))
        e=u^best; assert bin(e).count('1')<=t
        # coords of best in basis: solve by brute force over subsets
        for mask in range(1<<len(basis)):
            s=0
            for i,b in enumerate(basis):
                if mask>>i&1: s^=b
            if s==best: plan[u]=(mask,e); break
    bad=0; probesmax=0
    for x in range(1<<r):
        snap=[pc(b&x) for b in basis]
        for u in range(1<<r):
            mask,e=plan[u]; out=0
            for i in range(len(basis)):
                if mask>>i&1: out^=snap[i]
            out^=pc(e&x); probesmax=max(probesmax,bin(e).count('1'))
            bad+= out!=pc(u&x)
    fails+=bad
    print(f"t={t} r={r} snapshot_bits={len(basis)} max_probes={probesmax} wrong_answers={bad} over {1<<(2*r)} (x,u) pairs")
print("\nTOTAL FAILURES:",fails)
