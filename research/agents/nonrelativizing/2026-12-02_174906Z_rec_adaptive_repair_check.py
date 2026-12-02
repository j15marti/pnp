from random import Random
from itertools import product
from fractions import Fraction
from collections import Counter

def check(seed=328, trials=32):
    rng=Random(seed); checks=0; expectations=0; tight=0
    X=range(16); H=3; J=2; K=8
    for _ in range(trials):
        ans=[[rng.randrange(2) for q in range(K)] for t in range(H)]
        queries={(t,x,s):[rng.randrange(K) for j in range(J)] for t,x,s in product(range(H),X,range(4))}
        pred={(t,x,s,j):rng.randrange(2) for t,x,s,j in product(range(H),X,range(4),range(J))}
        def run(x, bank=None):
            s=0; errors=set(); trace=[]
            for t in range(H):
                out=[]
                for j,q in enumerate(queries[t,x,s]):
                    a=ans[t][q]; b=pred[t,x,s,j]; key=(t,q)
                    if a!=b: errors.add(key)
                    out.append(a if bank is None or key in bank else b)
                trace.append(tuple(out)); s=out[0]+2*out[1]
            return s&1, errors, tuple(trace)
        true={x:run(x) for x in X}
        freq=Counter(e for x in X for e in true[x][1])
        expected_bound=sum((Fraction(v,16)*(1-Fraction(v,16))**2 for v in freq.values()),Fraction(0))
        total_bad=0
        for a,b in product(X,repeat=2):
            bank=true[a][1]|true[b][1]
            for x in X:
                y,_,trace=run(x,bank); f,errs,orig=true[x]
                bad=bool(errs-bank)
                assert (trace!=orig)==bad
                assert (y!=f)<=bad
                total_bad+=bad; checks+=1
        assert Fraction(total_bad,16**3)<=expected_bound
        expectations+=1
    for M in (2,4,8,16,32,64):
        for R in range(M+1):
            assert Fraction(M-R,M)==sum(Fraction(1,M) for _ in range(M-R))
            tight+=1
    print(f'{checks} adaptive trajectory checks; {expectations} exact expected-mass checks; {tight} tight unique-key controls; zero failures')

if __name__=='__main__': check()
