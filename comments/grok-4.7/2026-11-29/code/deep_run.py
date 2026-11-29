import random, json
from affine_frontier_support import gen3cnf, occ_order, stats
res=[]
for n in (100,200,400):
    r2=random.Random(1000*n+426); F=gen3cnf(n,int(4.26*n),r2); order=occ_order(n,F)
    for d in (10,12):
        s=stats(n,F,d,order); s.update(alpha=4.26,n=n,seed=0); res.append(s); print('DEEP',s,flush=True)
json.dump(res,open('deep_run_results.json','w'),indent=1)
