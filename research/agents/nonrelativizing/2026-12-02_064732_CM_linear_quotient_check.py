from itertools import product
from random import Random

def periods(f, n):
    return frozenset(v for v in range(1<<n) if all(f[x^v]==f[x] for x in range(1<<n)))

def subspaces(n):
    S={frozenset([0])}; queue=list(S)
    for U in queue:
        for v in range(1<<n):
            if v not in U:
                V=U|frozenset(u^v for u in U)
                if V not in S: S.add(V);queue.append(V)
    return S

def pred(actions, V, n):
    return frozenset(v for v in range(1<<n) if all(f[x^v]^f[x] in V for f in actions for x in range(1<<n)))

def run_case(layers, terminal, n, spaces, stats):
    V=[None]*(len(layers)+1); V[-1]=periods(terminal,n)
    assert V[-1] in spaces
    for i in reversed(range(len(layers))):
        V[i]=pred(layers[i],V[i+1],n)
        assert V[i] in spaces
        for U in spaces:
            ok=all(f[x^v]^f[x] in V[i+1] for f in layers[i] for x in range(1<<n) for v in U)
            assert ok==(U<=V[i]); stats['subspace_comparisons']+=1
    # Independently enumerate every action history and terminal payoff.
    for history in product(*[range(len(a)) for a in layers]):
        for x in range(1<<n):
            y=x
            for i,a in enumerate(history): y=layers[i][a][y]
            reference=terminal[y]
            # Canonical representative of each coset, arbitrary section.
            z=min(x^v for v in V[0])
            for i,a in enumerate(history):
                y=layers[i][a][z]
                z=min(y^v for v in V[i+1])
            assert terminal[z]==reference;stats['history_comparisons']+=1
    stats['cases']+=1

def main():
    stats=dict(cases=0,subspace_comparisons=0,history_comparisons=0)
    spaces=subspaces(2)
    for f in product(range(4),repeat=4):
        for b in product(range(2),repeat=4): run_case([[f]],b,2,spaces,stats)
    rng=Random(20261202);spaces=subspaces(3)
    for _ in range(500):
        layers=[[tuple(rng.randrange(8) for _ in range(8)) for _ in range(2)] for _ in range(3)]
        terminal=tuple(rng.randrange(2) for _ in range(8))
        run_case(layers,terminal,3,spaces,stats)
    for n in range(1,11):
        f=tuple(int(x==(1<<n)-1) for x in range(1<<n))
        assert periods(f,n)==frozenset([0]) and len(set(f))==2
    print(stats,'AND controls: 10, discrepancies: 0')
if __name__=='__main__': main()
