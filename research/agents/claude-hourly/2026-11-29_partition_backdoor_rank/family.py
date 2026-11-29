import json, random, sys, math
from pysat.solvers import Cadical153
out={'format':'PNP-SHARED-UNSAT-v1','instances':[]}
for n in (20,40,60,80,120,160):
    m=math.ceil(4.6*n)
    for kind in ('rand','planted'):
        for trial in range(2):
            R=random.Random(f'claude8-{kind}-{n}-{trial}')
            plant=[R.random()<.5 for _ in range(n+1)]
            C=[]
            while len(C)<m:
                vs=R.sample(range(1,n+1),3); cl=[v if R.random()<.5 else -v for v in vs]
                if kind=='planted' and not any((l>0)==plant[abs(l)] for l in cl): continue
                C.append(cl)
            with Cadical153(bootstrap_with=C) as s: sat=s.solve()
            d='p cnf %d %d\n'%(n,m)+''.join(' '.join(map(str,c))+' 0\n' for c in C)
            out['instances'].append({'id':f'{kind}-{n}-{trial}','nvars':n,'nclauses':m,'dimacs':d,'label':'SAT' if sat else 'UNSAT'})
json.dump(out,open(sys.argv[1],'w'))
print([(i['id'],i['label']) for i in out['instances']])
