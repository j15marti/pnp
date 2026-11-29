# Dense small paired controls (no girth restriction) with exhaustive NAE ground truth.
import json, random, itertools
from gen import gen
def nae_sat(n,T):
    for x in range(1<<n):
        if all(len({(x>>a&1)^sa,(x>>b&1)^sb,(x>>c&1)^sc})==2 for a,b,c,sa,sb,sc in T): return True
    return False
out=[]
for s in range(12):
    n=12; m=[24,30,36,42][s%4]; T=gen(n,m,'random',777+s)
    out.append({'n':n,'m':len(T),'mode':'dense-control','seed':777+s,'tables':T,'truth':'SAT' if nae_sat(n,T) else 'UNSAT'})
json.dump(out,open('controls.json','w')); print([o['truth'] for o in out])
