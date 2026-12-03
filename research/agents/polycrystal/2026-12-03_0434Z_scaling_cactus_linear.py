"""Linear read-thrice adversaries and exact cyclic-strip repair."""
import itertools as I, random, json, hashlib
import networkx as nx
from polycrystal_cactus import solve, report, measure, energy, dpll, brute
BITS=(0,1)
def build(n,seed,kind):
    rng=random.Random(seed)
    if kind=='strip':F=[(i+1,(i+1)%n+1,(i+3)%n+1) for i in range(n)]
    else:
        for attempt in range(10000):
            G=nx.random_regular_graph(3,n,seed=rng.randrange(2**31));F=[tuple(j+1 for j in sorted(G[i])) for i in range(n)]
            pairs=[tuple(sorted(p)) for c in F for p in I.combinations(c,2)]
            if len(pairs)==len(set(pairs)):break
        else:raise RuntimeError('failed linear generation')
    F=[tuple(x*rng.choice((-1,1)) for x in c) for c in F];w=[rng.randint(1,5) for c in F]
    assert all(sum(x in map(abs,c) for c in F)==3 for x in range(1,n+1))
    pairs=[tuple(sorted(p)) for c in F for p in I.combinations(map(abs,c),2)];assert len(pairs)==len(set(pairs))
    return F,w,{}
def strip(F,w):
    n=len(F);best=None
    def cost(i,a):return w[i]*(len({a[abs(x)]^(x<0) for x in F[i]})==1)
    for init in I.product(BITS,repeat=3):
        d={init:(0,init)}
        for j in range(3,n):
            e={}
            for t,(v,a) in d.items():
                for b in BITS:
                    s=t[1:]+(b,);vv=v+cost(j-3,{j-2:t[0],j-1:t[1],j+1:b})
                    if s not in e or vv<e[s][0]:e[s]=(vv,a+(b,))
            d=e
        for v,a in d.values():
            A=dict(enumerate(a,1));v+=sum(cost(i,A) for i in range(n-3,n))
            if best is None or v<best[0]:best=(v,A)
    assert energy(F,w,best[1])==best[0];return best
if __name__=='__main__':
    for seed in range(32):
        F,w,p=build(9,seed,'strip');assert strip(F,w)[0]==brute(F,w,p)
    print(json.dumps({'strip_exhaustive':32}),flush=True)
    for kind in ('strip','random_regular'):
        for n in (12,24,48,96):
            seed=20261203+n+(kind!='strip');F,w,p=build(n,seed,kind)
            sat=report(F,w,p,kind,n,seed)
            if kind=='strip':
                (v,a),t,s=measure(lambda:strip(F,w));assert (v==0)==sat
                print(json.dumps(dict(kind='strip_escape',size=n,seed=seed,opt=v,seconds=t,peak=s)),flush=True)
