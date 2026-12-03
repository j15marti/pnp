"""Positive frustration on large balanced stars; requires previous checker."""
import json
import networkx as nx
from itertools import product
# Load companion checker, whose repository filename begins with a date.
import importlib.util
from pathlib import Path
p=Path(__file__).with_name("2026-12-03_1637Z_FRUSTRATION_LITERAL_COVER_check.py")
if p.exists():
    spec=importlib.util.spec_from_file_location("cover",p)
    cover=importlib.util.module_from_spec(spec);spec.loader.exec_module(cover)
    bks,solve=cover.bks,cover.solve
else:
    from frustration_literal_edge_cover import bks, solve


def star_unsat(k):
    G=nx.circular_ladder_graph(k);F=[[] for _ in G];n=0
    for u,v in G.edges():
        n+=1;x=n;F[u].append(x);F[v].append(x)
        # BKS first half: port 1 must be true, other seven variables private.
        H=bks()[:10];mapping={1:-x}
        for z in sorted({abs(l) for C in H for l in C}-{1}):
            n+=1;mapping[z]=n
        F.extend([[mapping[abs(l)]*(1 if l>0 else -1) for l in C] for C in H])
    return F,n


def main():
    H=bks()[:10];variables=sorted({abs(l) for C in H for l in C}-{1});vals=[]
    for pin in (0,1):
        vals.append(min(sum(not any(bool(a[abs(l)])==(l>0) for l in C) for C in H) for bits in product((0,1),repeat=len(variables)) for a in [{1:pin,**dict(zip(variables,bits))}]))
    assert vals==[1,0]
    out=[]
    for k in (3,8,32,128):
        F,n=star_unsat(k);val,S,meta=solve(F,[1]*len(F));assert (n,len(F),val,meta[1],meta[2])==(24*k,32*k,k,0,7)
        out.append(dict(k=k,n=n,m=len(F),minimum=val,components=meta[0],extra=meta[1],internal_max=meta[2],matching_calls=meta[3]))
    print(json.dumps({'leaf_pin_energy':vals,'stars':out}))

if __name__=='__main__':main()
