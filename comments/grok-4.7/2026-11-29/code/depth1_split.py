"""Depth-1 split on the FIXED variable g=1 (instance independent): empirical
P(W != empty) and P(E != 0) vs the Markov bound 9 alpha^2/(n-1) of Lemma 2."""
import random, json
from affine_frontier_support import gen3cnf, frontier, union_equations
res=[]
for alpha in (4.26,):
    for n in (100,200,400,800,1600):
        T=300; wne=0; ene=0; pairs=0; cyc=0
        for s in range(T):
            rng=random.Random(7*10**6+n*1000+s); F=gen3cnf(n,int(alpha*n),rng)
            leaves,closed=frontier(n,F,1,[1])
            assert len(leaves)==2 and closed==0
            W=leaves[0]['V2'] & leaves[1]['V2']
            pos=[c for c in F if 1 in c]; ng=[c for c in F if -1 in c]
            pairs+=sum(1 for c in pos for e in ng if ({abs(l) for l in c}-{1}) & ({abs(l) for l in e}-{1}))
            wne+= bool(W); cyc+= bool(leaves[0]['U'] or leaves[1]['U'])
            E=union_equations(n,leaves); ene+= bool(E)
        r=dict(alpha=alpha,n=n,trials=T,frac_W_nonempty=wne/T,frac_E_nonzero=ene/T,frac_some_leaf_cyclic=cyc/T,
               mean_sharing_pairs=pairs/T,markov_bound=round(9*alpha**2/(n-1),4))
        print(r,flush=True); res.append(r)
json.dump(res,open('depth1_split_results.json','w'),indent=1)
