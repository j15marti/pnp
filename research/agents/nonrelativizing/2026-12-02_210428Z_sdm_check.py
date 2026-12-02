"""SDM-1 finite checker: exact signed margins and layered lazy memoization.
No SAT solver, external data, or asymptotic extrapolation required.
"""
from itertools import product
from random import Random
from math import ceil, log2


def margin_checks():
    checks = 0
    for n,t in [(1,1),(1,2),(2,1)]:
        M,Y=1<<n,1<<(n+t)
        for C in product(range(Y),repeat=M):
            image=sorted(set(C))
            for vals in product((-1,1),repeat=len(image)):
                d=[1]*Y
                for y,v in zip(image,vals): d[y]=v
                numerator=sum(d)-sum(d[y] for y in C)
                assert numerator >= Y-M
                checks+=1
    return checks


def make_dag(rng,J,width):
    # A good state (0..width-1) sends every valid reply to a good
    # child; arbitrary transitions on invalid replies and bad states.
    dag={}
    beta=rng.choice((-1,1))
    for layer in range(J):
        for v in range(2*width):
            C=tuple(rng.randrange(4) for _ in range(2))
            image=set(C)
            nxt=tuple(rng.randrange(width if v<width and y not in image else 2*width) for y in range(4))
            dag[layer,v]=(C,nxt)
    leaves={v:beta if v<width else rng.choice((-1,1)) for v in range(2*width)}
    return dag,leaves,beta


def trials(C,nxt,rng,r):
    out=[]
    for _ in range(r):
        if rng.randrange(2)==0:
            y=rng.randrange(4); sign=1
        else:
            y=C[rng.randrange(2)]; sign=-1 if rng.randrange(2)==0 else 0
        out.append((nxt[y],sign))
    return out


def decide(edges,vals):
    return 1 if sum(sign*vals[v] for v,sign in edges)>=0 else -1


def dag_checks():
    rng=Random(20261202)
    comparisons=sampled_nodes=0
    for _ in range(200):
        J,width=rng.randrange(2,15),rng.randrange(1,12)
        dag,leaves,beta=make_dag(rng,J,width)
        K=(J+1)*2*width
        r=32*ceil(log2(2*K/1e-6))
        # Conceptual independent randomness per state, for an exact
        # coupling comparison. A real lazy evaluator generates only
        # the tapes of states it reaches.
        seeds={s:rng.getrandbits(64) for s in dag}
        all_edges={s:trials(*dag[s],Random(seed),r) for s,seed in seeds.items()}
        full=[{} for _ in range(J+1)]; full[J]=leaves.copy()
        for j in range(J-1,-1,-1):
            full[j]={v:decide(all_edges[j,v],full[j+1]) for v in range(2*width)}
        # Lazy forward closure with deduplication, including zero-sign edges.
        layers=[{0}]; saved=[]
        for j in range(J):
            ed={v:trials(*dag[j,v],Random(seeds[j,v]),r) for v in sorted(layers[-1])}
            saved.append(ed); layers.append({u for edges in ed.values() for u,_ in edges})
        values={v:leaves[v] for v in layers[-1]}
        for j in range(J-1,-1,-1):
            values={v:decide(edges,values) for v,edges in saved[j].items()}
            assert all(val==full[j][v] for v,val in values.items())
            comparisons+=len(values)
        assert values[0]==beta  # finite seeded regression, not proof of probability
        sampled_nodes+=sum(map(len,layers))
    return comparisons,sampled_nodes


def quotient_checks():
    pairs=0
    for m in range(1,10):
        # First valid answer contains arbitrary payload u. Second valid
        # answer always gives +1; invalid answer indexes a payload bit.
        q=1<<ceil(log2(m)) if m>1 else 1
        rows=[]
        for u in range(1<<m):
            invalid=tuple((u>>i)&1 if i<m else 1 for i in range(q))
            rows.append(invalid+(1,)*q)
        assert len(set(rows))==1<<m
        assert all(all(v==1 for v in row[q:]) for row in rows)
        # Signed pushforward cancels every invalid reply exactly.
        # Numerators use denominator 2Y=4q.
        for row in rows:
            signed=tuple(sum(v==b for v in row)-sum(v==b for v in row[:q]) for b in (0,1))
            assert signed==(0,q)
        pairs+=len(rows)
    return pairs


if __name__=='__main__':
    print('exact local signed-margin cases:',margin_checks())
    a,b=dag_checks();print('lazy/full state comparisons:',a);print('sampled states:',b)
    print('distinct continuation rows checked (one signed row per m):',quotient_checks())
    # Good row and mixed representative at stretch one; L1=1/4,
    # zero decision margin. Integer numerators over denominator 8.
    good=(2,0); representative=(1,1)
    assert sum(abs(a-b) for a,b in zip(good,representative))==2
    assert representative[0]-representative[1]==0
    print('DAGs: 200; discrepancies: 0')
