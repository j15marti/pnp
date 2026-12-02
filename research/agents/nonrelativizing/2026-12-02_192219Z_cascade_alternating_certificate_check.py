"""Finite checks for clocked alternating safety certificates and local tableau games."""
from itertools import product
import random

def valid_certificate(I, start, terminals, moves, existential):
    if start not in I:
        return False
    for z in I:
        if z in terminals:
            if not terminals[z]: return False
        elif existential[z]:
            if not any(y in I for y in moves[z]): return False
        elif not all(y in I for y in moves[z]):
            return False
    return True

def check_dags():
    games=checks=0
    # vertices 0,1 absorbing losing/winning; 2..4 have two lower successors
    for pairs in product(*[list(product(range(i), repeat=2)) for i in range(2,5)]):
        moves=dict(zip(range(2,5),pairs))
        for modes in product((False,True),repeat=3):
            E=dict(zip(range(2,5),modes)); W={0:False,1:True}
            for z in range(2,5):
                W[z]=(any if E[z] else all)(W[y] for y in moves[z])
            games+=1
            for z in range(5):
                found=False
                for mask in range(32):
                    I={i for i in range(5) if (mask>>i)&1}
                    v=valid_certificate(I,z,{0:False,1:True},moves,E)
                    assert not v or (W[z] and all(W[i] for i in I))
                    found |= v; checks+=1
                assert found==W[z]
    return games,checks

def check_tableau():
    rng=random.Random(20261202); claims=0; games=0
    for _ in range(500):
        length=rng.randrange(3,10); H=rng.randrange(1,9)
        rule=[rng.randrange(2) for _ in range(8)]
        table=[[rng.randrange(2) for _ in range(length)]]
        triples=list(product((0,1),repeat=3))
        def delta(t): return rule[4*t[0]+2*t[1]+t[2]]
        for t in range(H):
            row=table[-1]; table.append([delta((row[(i-1)%length],row[i],row[(i+1)%length])) for i in range(length)])
        # Backward cell game: existentially guess predecessor triple; universally challenge one entry.
        W={(0,i,b):b==table[0][i] for i in range(length) for b in (0,1)}
        for t in range(1,H+1):
            for i in range(length):
                for b in (0,1):
                    W[t,i,b]=any(delta(v)==b and all(W[t-1,(i+j-1)%length,v[j]] for j in range(3)) for v in triples)
        for (t,i,b),val in W.items():
            assert val==(b==table[t][i]); claims+=1
        games+=1
    return games,claims

if __name__=='__main__':
    print('DAG games, certificate checks:',*check_dags())
    print('Cellular automata, tableau claims:',*check_tableau())
    print('All assertions passed.')
