from itertools import combinations
from random import Random

def greedy_matching(edges, A):
    adj = {v: set() for e in edges for v in e}
    for u, v in edges:
        adj[u].add(v); adj[v].add(u)
    remaining = [(u,v) for u,v in edges if (u in A) != (v in A)]
    chosen = []
    while remaining:
        u,v=remaining[0]; chosen.append((u,v))
        banned={u,v}|adj[u]|adj[v]
        remaining=[(x,y) for x,y in remaining if x not in banned and y not in banned]
    return chosen

def rank(rows):
    basis={}
    for x in rows:
        while x:
            p=x.bit_length()-1
            if p in basis: x ^= basis[p]
            else: basis[p]=x; break
    return len(basis)

def subs(vs):
    out=[0]
    for v in vs: out += [s|(1<<v) for s in out]
    return out

def test(n, edges, A):
    B=set(range(n))-A
    e_masks=[(1<<u)|(1<<v) for u,v in edges]
    def f(x): return all(x&e != e for e in e_masks)
    rows=[]
    for u in subs(sorted(A)):
        row=0
        for j,v in enumerate(subs(sorted(B))): row |= int(f(u|v)) << j
        rows.append(row)
    matching=greedy_matching(edges,A)
    endpoints=set(v for e in matching for v in e)
    assert len(endpoints)==2*len(matching)
    assert set(e for e in edges if set(e)<=endpoints)==set(matching)
    assert all((u in A)!=(v in A) for u,v in matching)
    d=max((sum(v in e for e in edges) for v in range(n)),default=0)
    crossing=sum((u in A)!=(v in A) for u,v in edges)
    assert crossing <= 2*d*(d+1)*len(matching)
    r=rank(rows)
    assert r >= 2**len(matching)
    left=sorted(endpoints&A); right=sorted(endpoints&B)
    subrows=[sum(int(f(u|v))<<j for j,v in enumerate(subs(right))) for u in subs(left)]
    assert rank(subrows)==2**len(matching)
    return r,len(matching)

def mgg(t):
    edges=set()
    for x in range(t):
        for y in range(t):
            u=x*t+y
            for c in (0,1):
                for v in (((x+2*y+c)%t)*t+y, x*t+(y+2*x+c)%t):
                    if u!=v: edges.add(tuple(sorted((u,v))))
    return sorted(edges)

if __name__=='__main__':
    count=0
    for n in range(2,6):
        possible=list(combinations(range(n),2))
        for mask in range(1<<len(possible)):
            edges=[e for j,e in enumerate(possible) if mask>>j&1]
            for a in combinations(range(n),n//2):
                test(n,edges,set(a));count+=1
    print('exhaustive graph/cut cases:',count)
    rng=Random(20261202); count=0
    for n in (6,8,10):
        for _ in range(100):
            edges=[e for e in combinations(range(n),2) if rng.random()<.35]
            test(n,edges,set(rng.sample(range(n),n//2)));count+=1
    print('random graph/cut cases:',count)
    edges=mgg(4); vals=[test(16,edges,set(rng.sample(range(16),8))) for _ in range(40)]
    print('MGG(4) sampled cuts:',len(vals),'rank range:',min(r for r,k in vals),max(r for r,k in vals),'matching range:',min(k for r,k in vals),max(k for r,k in vals))
    print('discrepancies: 0')
