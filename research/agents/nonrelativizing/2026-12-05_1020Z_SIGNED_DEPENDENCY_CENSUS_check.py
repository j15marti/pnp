#!/usr/bin/env python3
"""Exact finite controls for signed-dependency weighted census (SDC)."""
import random
from itertools import product


def influences(fs):
    q=len(fs); pos=[set() for _ in fs]; neg=[set() for _ in fs]
    for i,f in enumerate(fs):
        for j in range(i):
            for x in range(1<<i):
                if x>>j&1: continue
                a,b=f[x],f[x|(1<<j)]
                if a<b: pos[j].add(i)
                if a>b: neg[j].add(i)
    return pos,neg


def weights(pos,neg):
    q=len(pos); depth=[0]*q; closure=[set() for _ in pos]; w=[0]*q
    for j in reversed(range(q)):
        depth[j]=max([0]+[depth[i] for i in pos[j]]+[1+depth[i] for i in neg[j]])
        closure[j]=set(pos[j])
        for i in pos[j]: closure[j].update(closure[i])
    for j in reversed(range(q)):
        harmful=set(neg[j])
        for i in neg[j]: harmful.update(closure[i])
        w[j]=1+sum(w[i] for i in harmful)
        assert w[j]<=(q+1)**depth[j]
    return w,[(q+1)**d for d in depth],max(depth,default=0)


def actual(fs):
    x=0
    for i,f in enumerate(fs): x|=f[x]<<i
    return x


def feasible(fs,x):
    return all(not (x>>i&1) or f[x&((1<<i)-1)] for i,f in enumerate(fs))


def score(w,x): return sum(v for i,v in enumerate(w) if x>>i&1)


def check(fs):
    pos,neg=influences(fs); w,layer,d=weights(pos,neg); a=actual(fs); count=0
    for x in range(1<<len(fs)):
        if not feasible(fs,x): continue
        count+=1
        for v in [w,layer]: assert score(v,x)<=score(v,a) and (x==a or score(v,x)<score(v,a))
    return count


def main():
    rng=random.Random(20261205); programs=traces=0
    for tables in product(*[list(product([0,1],repeat=1<<i)) for i in range(3)]):
        traces+=check(tables); programs+=1
    for _ in range(1000):
        q=rng.randint(1,9); fs=[[rng.randrange(2) for _ in range(1<<i)] for i in range(q)]
        traces+=check(fs); programs+=1
    # Independent negation pairs: all ordinary pooled counts ambiguous, weights (2,1).
    pair_controls=0
    for k in range(1,7):
        fs=[]
        for j in range(k):
            fs.append([1]*(1<<(2*j)))
            fs.append([1-((x>>(2*j))&1) for x in range(1<<(2*j+1))])
        pos,neg=influences(fs); w,_,d=weights(pos,neg)
        assert w==[2,1]*k and d==1
        a=actual(fs); z=sum(1<<(2*j+1) for j in range(k))
        assert feasible(fs,z) and a.bit_count()==z.bit_count() and score(w,a)>score(w,z)
        traces+=check(fs); pair_controls+=1
    # Complete negative graph: each one-pivot controller forces a distinct strict inequality.
    dense_controls=0
    for q in range(1,10):
        pos=[set() for _ in range(q)]; neg=[set(range(j+1,q)) for j in range(q)]
        w,_,_=weights(pos,neg); assert w==[1<<(q-j-1) for j in range(q)]
        for j in range(q):
            fs=[[0]*(1<<i) if i<j else [1]*(1<<i) if i==j else [1-(x>>j&1) for x in range(1<<i)] for i in range(q)]
            a=actual(fs); z=((1<<q)-1)^((1<<(j+1))-1)
            assert a==1<<j and feasible(fs,z) and score(w,a)-score(w,z)==1
            dense_controls+=1
    # Two-query reduction: alternative equal count iff F has some satisfying assignment.
    pooling_controls=0
    for table in product([0,1],repeat=8):
        fs=[[1],[int(any(table)),0]]; a=actual(fs)
        assert a==1
        ambiguity=any(x!=a and feasible(fs,x) and x.bit_count()==a.bit_count() for x in range(4))
        assert ambiguity==bool(any(table)); pooling_controls+=1
    print(dict(programs=programs, feasible_traces=traces, independent_pair_controls=pair_controls, dense_graph_controls=dense_controls, pooling_controls=pooling_controls, failures=0))


if __name__=='__main__': main()
