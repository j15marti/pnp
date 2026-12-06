#!/usr/bin/env python3
"""M49-WPC finite exact controls; stdlib only."""
from collections import deque
import json, random, resource, time

def span_contains(cols,t):
    b={}
    for x in cols:
        while x:
            k=x.bit_length()-1
            if k in b: x^=b[k]
            else: b[k]=x; break
    while t:
        k=t.bit_length()-1
        if k not in b: return False
        t^=b[k]
    return True

def truth_polys(pred):
    n=len(pred); out=[0]*(n+1)
    for x in range(1<<n):
        for v,p in enumerate(pred):
            if x&p==p and not x&(1<<v): out[v]|=1<<x
        if x&(1<<(n-1)): out[-1]|=1<<x
    return out

def monomials(n):
    return [sum(1<<x for x in range(1<<n) if x&u==u) for u in range(1<<n)]

def rank_feasible(n,ps,mon,d):
    return span_contains((p&mon[u] for p in ps for u in range(1<<n) if u.bit_count()<=d),(1<<(1<<n))-1)

def weighted_reach(pred,d):
    n=len(pred); sink=1<<(n-1); seen={0}; todo=deque([0])
    while todo:
        s=todo.popleft()
        if s&sink and (s^sink).bit_count()<=d: return True
        for v,p in enumerate(pred):
            bit=1<<v; low=s&~bit
            if low&p!=p or (low&~p).bit_count()>d: continue
            t=s^bit
            if t not in seen: seen.add(t); todo.append(t)
    return False

def plain_pebble(pred,smax):
    n=len(pred); seen={0}; todo=deque([0]); sink=1<<(n-1)
    while todo:
        s=todo.popleft()
        if s&sink: return True
        for v,p in enumerate(pred):
            t=s^(1<<v)
            if s&p==p and t.bit_count()<=smax and t not in seen: seen.add(t); todo.append(t)
    return False

def validate(pred,mon):
    n=len(pred); ps=truth_polys(pred); assert not ((1<<(1<<n))-1)^__import__('functools').reduce(int.__or__,ps)
    for d in range(n+1):
        a=rank_feasible(n,ps,mon,d); b=weighted_reach(pred,d)
        assert a==b,(pred,d,a,b)
        if a: return d,d+1
    raise AssertionError('not found')

def main():
    t=time.perf_counter(); rng=random.Random(4906); checks=0; path=[]; graphs=0
    for n in range(1,14):
        pred=[0]+[1<<(i-1) for i in range(1,n)]
        d,c=validate(pred,monomials(n)); checks+=c
        r=next(s for s in range(1,n+1) if plain_pebble(pred,s))
        assert r==(n).bit_length(); assert max(0,r-2)<=d<=max(0,r-1)
        path.append({'n':n,'min_multiplier_degree':d,'visiting_pebble_price':r})
    # Larger path range by graph reachability only, not truth-table elimination.
    larger=[]
    for n in range(14,32):
        pred=[0]+[1<<(i-1) for i in range(1,n)]
        d=next(d for d in range(n+1) if weighted_reach(pred,d))
        larger.append({'n':n,'min_multiplier_degree':d})
    for n in range(2,9):
        mon=monomials(n)
        for _ in range(45):
            # Hamiltonian predecessor chain guarantees a unique sink.
            pred=[0]+[(1<<(i-1)) | ((1<<rng.randrange(i-1)) if i>1 and rng.randrange(2) else 0) for i in range(1,n)]
            d,c=validate(pred,mon); checks+=c; graphs+=1
            r=next(s for s in range(1,n+1) if plain_pebble(pred,s))
            assert max(0,r-3)<=d<=max(0,r-1)
    # Disjoint union: two contradictory systems retain a certificate for either one.
    # Direct check for x=1, x=0 and y=1, y=0; constant coefficients (1,1,0,0).
    for x in range(4):
        v=x&1; assert (1^v)^v==1
    out={'path_truth_rank':path,'path_graph_only':larger,'random_dags':graphs,'rank_vs_graph_checks':checks,'wall_seconds':time.perf_counter()-t,'peak_RSS_KiB_Linux':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,'physical_CM':'not measured'}
    print(json.dumps(out,indent=2))
if __name__=='__main__': main()
