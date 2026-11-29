#!/usr/bin/env python3
"""Extra exact checks for GROK_WORK 2026-11-29 17:49 KST."""
from itertools import combinations, permutations
from grok1749_frame_obstruction import rank, cols, phi, monotone_min
import json
out={}
# (a) hidden example: verify A and B0 have the same row space and Phi(B0)=0
A=[[1,-1,1,-1,1,1],[0,1,1,0,0,0],[1,-1,-1,1,1,-1],[0,0,1,-2,0,1]]
B0=[[0,0,1,0,0,1],[0,1,1,0,0,0],[1,0,0,1,1,-1],[1,-1,0,-1,1,0]]
out['hidden_example']=dict(rankA=rank(A),rankB0=rank(B0),rank_stacked=rank(A+B0),phiA=phi(A),phiB0=phi(B0),
    monotone=monotone_min(A))
# (b) non-Fano chart over Q: is its matroid a restriction of the rank-3 signed Dowling geometry Q3(Z2)?
def bases(C,r):
    return {frozenset(S) for S in combinations(range(len(C)),r) if rank([C[i] for i in S])==r}
NF=cols([[1,0,0,1,1,1,0],[0,1,0,1,0,1,1],[0,0,1,0,1,1,1]])
D=[(1,0,0),(0,1,0),(0,0,1),(1,1,0),(1,-1,0),(1,0,1),(1,0,-1),(0,1,1),(0,1,-1)]
BNF=bases(NF,3); found=None
# compare by number of dependent triples first (cheap invariant), then full iso
ndep=lambda C:sum(1 for S in combinations(range(len(C)),3) if rank([C[i] for i in S])<3)
target=ndep(NF)
for sub in combinations(range(9),7):
    C=[D[i] for i in sub]
    if rank(C)<3 or ndep(C)!=target: continue
    BC=bases(C,3)
    for p in permutations(range(7)):
        if all((frozenset(p[i] for i in b) in BC) for b in BNF):
            found=(sub,p);break
    if found: break
out['nonFano']=dict(dependent_triples=target,iso_to_Q3Z2_subset=found is not None,
   witness=str(found))
# rank-3 signed graphs other than 3-vertex unbalanced have <=6 elements (K4 graphic: 6; disconnected: <=5)
json.dump(out,open('grok1749_extra_checks_results.json','w'),indent=1,default=str)
print(json.dumps(out,indent=1,default=str))
