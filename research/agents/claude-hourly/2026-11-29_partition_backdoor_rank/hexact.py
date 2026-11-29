# Exact minimum partition-backdoor rank h (T1-22 PROVED 3 certificate) on the contracted chart, via MaxSAT.
import sys, json, itertools, collections as C, importlib.util, time
from pathlib import Path
spec=importlib.util.spec_from_file_location('cc',sys.argv[1]); cc=importlib.util.module_from_spec(spec); spec.loader.exec_module(cc)
from pysat.examples.rc2 import RC2
from pysat.formula import WCNF
raw=Path(sys.argv[2]).read_bytes(); F,n,free,h,ops=cc.chart(raw); G=cc.eliminate(F,C.Counter())
X=G if sys.argv[3]=='contracted' else F
V=sorted({a for f in X.values() for a,s in f}); r=len(V); ix={v:i for i,v in enumerate(V)}
y={}; w=WCNF(); top=[0]
def var():
    top[0]+=1; return top[0]
for i,j in itertools.combinations(range(r),2): y[i,j]=var()
Y=lambda i,j:y[min(i,j),max(i,j)]
for i,j,k in itertools.combinations(range(r),3):
    for a,b,c in ((i,j,k),(j,k,i),(i,k,j)): w.append([-Y(a,b),-Y(b,c),Y(a,c)])
trip=set()
for f in X.values():
    vs=sorted({ix[a] for a,s in f})
    for t in itertools.combinations(vs,3): trip.add(t)
for a,b,c in trip: w.append([Y(a,b),Y(a,c),Y(b,c)])
nl=[None]+[var() for v in range(1,r)]
for v in range(1,r):
    w.append([-nl[v]]+[Y(u,v) for u in range(v)])   # nonleader needs an earlier classmate
    for u in range(v): w.append([nl[v],-Y(u,v)])     # classmate earlier => nonleader
    w.append([-nl[v]],weight=1)
t0=time.time(); s=RC2(w); m=s.compute(); hmin=s.cost
M=set(l for l in m if l>0)
# decode & check partition independently
p=list(range(r))
def fd(a):
    while p[a]!=a: a=p[a]
    return a
for (i,j),v in y.items():
    if v in M: p[fd(j)]=fd(i)
for (i,j),v in y.items(): assert (fd(i)==fd(j))==(v in M)
classes=len({fd(i) for i in range(r)})
assert r-classes==hmin
for f in X.values(): assert len({fd(ix[a]) for a,s in f})<=2
print(json.dumps({'chart':sys.argv[3],'active':r,'factors':len(X),'h_min_exact':hmin,'classes':classes,'seconds':round(time.time()-t0,2)}))
