#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 02:02 KST. Exploratory simulated annealing over vertex orders of Gamma(S_{k,L})
(insertion moves, objective = vertex separation). Imports build/colmajor_layout from 2026-12-13_0202_snake_pw_exact.py in the same folder.
Usage: k L iters seed."""
import random, sys, math
import importlib.util as _u, os as _o
_s=_u.spec_from_file_location("lib", _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "2026-12-13_0202_snake_pw_exact.py")); lib=_u.module_from_spec(_s); _s.loader.exec_module(lib)
build, colmajor_layout = lib.build, lib.colmajor_layout
def cuts(G, order, idx):
    pos = {v: i for i, v in enumerate(order)}
    n = len(order); diff = [0]*(n+1)
    for v in order:
        pv=pos[v]; last=pv
        for u in G[v]:
            if pos[u]>last: last=pos[u]
        if last>pv: diff[pv]+=1; diff[last]-=1
    out=[];cur=0
    for i in range(n): cur+=diff[i]; out.append(cur)
    return out
def score(c, T):
    return max(c)*100000 + sum(1 for x in c if x>=T)
k=int(sys.argv[1]); L=int(sys.argv[2]); iters=int(sys.argv[3]); seed=int(sys.argv[4])
random.seed(seed)
G=build(k,L); order=colmajor_layout(G,k,L)
c=cuts(G,order,None); best=max(c); T=best
s=score(c,T); temp=2.0
n=len(order)
for it in range(iters):
    i=random.randrange(n); j=min(n-1,max(0,i+random.randint(-12,12)))
    if i==j: continue
    o2=order[:]; v=o2.pop(i); o2.insert(j,v)
    c2=cuts(G,o2,None); s2=score(c2,T)
    if s2<=s or random.random()<math.exp((s-s2)/temp):
        order=o2; s=s2
        if max(c2)<best:
            best=max(c2); T=best; s=score(c2,T)
            print("it",it,"new best",best,flush=True)
    temp=max(0.05,temp*0.99995)
print("k",k,"L",L,"final best",best,"4k-2",4*k-2)
