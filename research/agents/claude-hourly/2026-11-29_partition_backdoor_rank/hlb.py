# Lower bound on T1-22 partition-backdoor rank h via min vertex cover of the width>=3 primal graph.
import sys, json, itertools, collections as C, hashlib, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('cc',sys.argv[1]); cc=importlib.util.module_from_spec(spec); spec.loader.exec_module(cc)
from pysat.examples.rc2 import RC2
from pysat.formula import WCNF
def primal(F):
    E=set(); V=set()
    for f in F.values():
        vs=sorted({a for a,s in f})
        if len(vs)>=3:
            V.update(vs)
            for a,b in itertools.combinations(vs,2): E.add((a,b))
    return V,E
def tau(V,E):
    idx={v:i+1 for i,v in enumerate(sorted(V))}; w=WCNF()
    for a,b in E: w.append([idx[a],idx[b]])
    for v in V: w.append([-idx[v]],weight=1)
    r=RC2(w); m=r.compute(); return r.cost, sorted(v for v in V if m[idx[v]-1]>0)
def packing(V,E):
    # greedy vertex-disjoint packing of cliques; clique K_k contributes k-1 to a vertex-cover lower bound
    adj=C.defaultdict(set)
    for a,b in E: adj[a].add(b); adj[b].add(a)
    free=set(V); lb=0; parts=[]
    while True:
        best=None
        for v in sorted(free, key=lambda v:len(adj[v]&free)):
            cl=[v]
            for u in sorted(adj[v]&free, key=lambda u:-len(adj[u]&free)):
                if all(u in adj[x] for x in cl): cl.append(u)
            if len(cl)>=2 and (best is None or len(cl)>len(best)): best=cl
            if best and len(best)>=4: break
        if not best: break
        parts.append(best); lb+=len(best)-1; free-=set(best)
    return lb, parts
def check_packing(E,parts):
    seen=set(); lb=0
    for p in parts:
        assert not (set(p)&seen); seen|=set(p)
        for a,b in itertools.combinations(sorted(p),2): assert (a,b) in E
        lb+=len(p)-1
    return lb
raw=Path(sys.argv[2]).read_bytes(); F,n,free,h,ops=cc.chart(raw); m=C.Counter(); G=cc.eliminate(F,m)
out={'instance_sha256':hashlib.sha256(raw).hexdigest(),'chart_hash':h,'nullity':n}
for name,X in (('direct',F),('contracted',G)):
    active=sorted({a for f in X.values() for a,s in f})
    V,E=primal(X); t,cover=tau(V,E); lb,parts=packing(V,E); assert check_packing(E,parts)==lb
    # verify cover
    cs=set(cover); assert all(a in cs or b in cs for a,b in E) and len(cover)==t
    out[name]={'factors':len(X),'active':len(active),'wide_factors':sum(1 for f in X.values() if len({a for a,s in f})>=3),
               'G3_vertices':len(V),'G3_edges':len(E),'tau_exact_maxsat':t,'h_lb_exact_tau':(t+1)//2,
               'clique_packing_tau_lb':lb,'h_lb_certified':(lb+1)//2,'packing_parts':len(parts)}
print(json.dumps(out))
