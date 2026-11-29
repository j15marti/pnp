import sys, json, itertools, collections as C, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('cc',sys.argv[1]); cc=importlib.util.module_from_spec(spec); spec.loader.exec_module(cc)
from pysat.examples.rc2 import RC2
from pysat.formula import WCNF
raw=Path(sys.argv[2]).read_bytes(); F,n,free,h,ops=cc.chart(raw); G=cc.eliminate(F,C.Counter())
V=sorted({a for f in G.values() for a,s in f}); ix={v:i+1 for i,v in enumerate(V)}; w=WCNF(); T=set()
for f in G.values():
    for t in itertools.combinations(sorted({ix[a] for a,s in f}),3): T.add(t)
for t in T: w.append([-x for x in t])
for v in ix.values(): w.append([v],weight=1)
s=RC2(w); m=s.compute(); a=len(V)-s.cost
sel={l for l in m if l>0}; assert all(not set(t)<=sel for t in T) and len(sel)==a
print(json.dumps({'active':len(V),'alpha_C':a,'h_lb_alphaC':len(V)-a}))
