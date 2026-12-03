#!/usr/bin/env python3
"""Finite checks for K4-CRF-1. No asymptotic hardness claim is tested."""
from itertools import product
from functools import lru_cache
from random import Random

counts = dict(games=0, suffix_values=0, forced_projection=0,
              partitions=0, cut_inequalities=0, dag_banks=0,
              dag_outputs=0, cone_checks=0)

def bank_value(a, m, table):
    D = 1 << m
    if len(a) <= m:
        return True
    x = sum(bit << i for i, bit in enumerate(a[:m]))
    if a[m] != ((table >> x) & 1):
        return False
    z = a[m+1:m+1+D]
    w = a[m+1+D:]
    return w == z[:len(w)]

def exact_game(m, table):
    D = 1 << m
    n = m+1+2*D
    @lru_cache(None)
    def W(a):
        if len(a) == n:
            return bank_value(a,m,table)
        vals = (W(a+(0,)), W(a+(1,)))
        return any(vals) if len(a)==m or len(a)>=m+1+D else all(vals)
    assert W(())
    for t in range(n+1):
        for a in product((0,1), repeat=t):
            assert W(a) == bank_value(a,m,table)
            counts['suffix_values'] += 1
    for t in range(m+1,m+2+D):
        for x in product((0,1),repeat=m):
            for z in product((0,1),repeat=t-m-1):
                for y in (0,1):
                    assert W(x+(y,)+z)==(y==((table>>sum(b<<i for i,b in enumerate(x)))&1))
                    counts['forced_projection'] += 1
    counts['games'] += 1

def partitions(m):
    D=1<<m; n=m+1+2*D
    for mask in range(1<<(n-1)):
        cuts=[0]+[i for i in range(1,n) if mask>>(i-1)&1]+[n]
        r=max(b-a for a,b in zip(cuts,cuts[1:]))
        q=sum(m+1<=t<=m+1+D for t in cuts)
        assert (q+1)*r>=D
        if r<=D//2:
            assert 2*q*r>=D
        counts['partitions']+=1
        counts['cut_inequalities']+=1

class DAG:
    def __init__(self,n): self.n=n; self.gates=[]
    def add(self, op, *args):
        self.gates.append((op,args)); return self.n+len(self.gates)-1
    def evaluate(self,x):
        vals=list(x)
        for op,a in self.gates:
            v=[vals[i] for i in a]
            vals.append(int(op=='one' or (op=='eq' and v[0]==v[1]) or (op=='and' and all(v)) or (op=='mux' and v[1+v[0]])))
        return vals
    def cone(self,o):
        seen=set(); todo=[o]
        while todo:
            p=todo.pop()
            if p<self.n or p in seen: continue
            seen.add(p); todo.extend(self.gates[p-self.n][1])
        return seen

def build(m,table,cuts,R):
    D=1<<m; n=m+1+2*D; dag=DAG(n); ports=[]
    for start in range(0,len(cuts),R):
        group=cuts[start:start+R]
        one=dag.add('one'); zero=dag.add('zero')
        def f(i,base):
            if i==m: return one if table>>base&1 else zero
            return dag.add('mux',i,f(i+1,base),f(i+1,base+(1<<i)))
        v=dag.add('eq',m,f(0,0)); prefix=[v]
        max_w=max(0,group[-1]-(m+1+D))
        for i in range(max_w):
            eq=dag.add('eq',m+1+i,m+1+D+i)
            prefix.append(dag.add('and',prefix[-1],eq))
        for t in group:
            ports.append(one if t<=m else prefix[max(0,t-(m+1+D))])
    use={}
    for t,o in zip(cuts,ports):
        for gate in dag.cone(o):
            use[gate]=use.get(gate,0)+1
            assert use[gate]<=R
            counts['cone_checks']+=1
            assert all(a<t or a>=n for a in dag.gates[gate-n][1])
    assert len(dag.gates)<=((len(cuts)+R-1)//R)*(3*D+3)
    counts['dag_banks']+=1
    return dag,ports

rng=Random(20261203)
for m in (1,2):
    D=1<<m; n=m+1+2*D
    partitions(m)
    for table in range(1<<D):
        exact_game(m,table)
        for r in range(1,n+1):
            cuts=list(range(0,n,r))+[n]
            for R in sorted({1,2,3,len(cuts)}):
                dag,ports=build(m,table,cuts,R)
                for _ in range(12):
                    x=tuple(rng.randrange(2) for _ in range(n))
                    vals=dag.evaluate(x)
                    for t,o in zip(cuts,ports):
                        assert bool(vals[o])==bank_value(x[:t],m,table)
                        counts['dag_outputs']+=1
print(counts)
print('All assertions passed.')

# The indexed miter uses one bank evaluator per leaf, not per cut.
# Compare the common padded-r tree against independently sized local trees,
# including invalid banks (random causal checkpoint truth tables).
indexed = dict(random_banks=0, local_tree_checks=0, violation_flags=0)

def reduce_tree(leaves, owners):
    v=list(leaves)
    for existential in reversed(owners):
        v=[int(any(v[i:i+2]) if existential else all(v[i:i+2]))
           for i in range(0,len(v),2)]
    return v[0]

for _ in range(200):
    n=rng.randrange(1,9)
    owners=[bool(rng.randrange(2)) for _ in range(n)]
    r=rng.randrange(1,min(n,4)+1)
    cuts=[0]
    while cuts[-1]<n:
        cuts.append(min(n,cuts[-1]+rng.randrange(1,r+1)))
    tables={t:rng.getrandbits(1<<t) for t in cuts}
    def val(t,bits):
        key=sum(b<<i for i,b in enumerate(bits[:t]))
        return (tables[t]>>key)&1
    def direct(t,end,a):
        if t==end: return val(end,a)
        v=(direct(t+1,end,a+(0,)),direct(t+1,end,a+(1,)))
        return int(any(v) if owners[t] else all(v))
    for j,(start,end) in enumerate(zip(cuts,cuts[1:])):
        for a in product((0,1),repeat=start):
            # Owners outside the selected interval are irrelevant dummy moves.
            q=owners[start:end]+[False]*(r-(end-start))
            leaf=[]
            for u in product((0,1),repeat=r):
                zz=a+u[:end-start]+(0,)*(n-end)
                leaf.append(val(cuts[j+1],zz))
            got=reduce_tree(leaf,q)
            want=direct(start,end,a)
            assert got==want
            assert (val(start,a) and not got)==(val(start,a) and not want)
            indexed['local_tree_checks']+=1
            indexed['violation_flags']+=1
    indexed['random_banks']+=1
print(indexed)
print('Indexed-miter assertions passed.')
