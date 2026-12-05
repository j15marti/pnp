#!/usr/bin/env python3
# WCB gadget minimizer (Grok 4.7, 2026-12-05 1149 KST): starts from the first nv=6 LLL C* found by
# 2026-12-05_1149_wcb_gadget_search.py (0=v,1..3=ports,4=w,5=z; d=+1 ">" / d=-1 "<") and finds a
# minimum-size sub-gadget that still forbids all three "port<v" requests while allowing every pair.
import itertools, networkx as nx
C0=[(3,1,2,4),(4,-1,1,3),(5,1,0,1),(5,1,0,2),(5,1,0,3),(5,1,0,4),(5,1,1,2),(5,1,1,3),(5,1,2,3),(5,1,2,4),(5,-1,2,4)]
nv=6; P=[1,2,3]
A=list(itertools.product(range(nv),repeat=nv))
def ok(C,s): return all((d>0 and (s[p]>s[a] or s[p]>s[b])) or (d<0 and (s[p]<s[a] or s[p]<s[b])) for p,d,a,b in C)
def good(C):
    sat=[s for s in A if ok(C,s)]
    low=lambda s,S: all(s[i]<s[0] for i in S)
    return (not any(low(s,P) for s in sat)) and all(any(low(s,S) for s in sat) for S in itertools.combinations(P,2))
assert good(C0)
best=None
for k in range(1,len(C0)+1):
    for C in itertools.combinations(C0,k):
        if good(C): best=C; break
    if best: break
print('minimal size',k, best)
