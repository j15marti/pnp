#!/usr/bin/env python3
"""Independent truth-table identities and exact ordering-width checks."""
import itertools,json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
for x,y,z in itertools.product((0,1),repeat=3):
    p=(1^x^y)&(1^y^z)
    qx=(x^y)&(x^z)
    qy=(y^x)&(y^z)
    qz=(z^x)&(z^y)
    assert p^qx == 1^y^z
    assert qx^qy^qz == 1^p
    assert qx^qy == x^y
    assert sum((qx,qy,qz)) == (0 if x==y==z else 1)


def optimum_width(n,masks):
    full=(1<<n)-1
    dp=[n*4]*(1<<n);dp[0]=0
    for subset in range(1,1<<n):
        boundary=sum(0<(subset&c)<c for c in masks)
        previous_best=n*4
        bits=subset
        while bits:
            bit=bits&-bits;bits^=bit
            previous_best=min(previous_best,dp[subset^bit])
        dp[subset]=max(boundary,previous_best)
    return dp[full]

out=[]
for name in ['unsat_example.json','matching_counterexample.json','exchange_counterexample.json']:
    j=json.loads((ROOT/'four_layer'/name).read_text())
    n=j['n'];masks=[sum(1<<v for v in c) for layer in j['layers'] for c in layer]
    full=optimum_width(n,masks)
    widths=[optimum_width(n,masks[:i]+masks[i+1:]) for i in range(len(masks))]
    assert all(full-1<=w<=full for w in widths)
    out.append({'name':name,'optimal_width':full,'optimal_widths_after_deletion':widths})
Path(__file__).with_name('identity_width_results.json').write_text(json.dumps({'truth_table_checked':8,'width_checks':out},indent=2))
print(json.dumps(out,indent=2))
