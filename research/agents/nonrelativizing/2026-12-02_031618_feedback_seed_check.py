from itertools import product
from random import Random
from math import comb

# Each local rule is (first address, next address if 0/1, XOR output bit).
# A negative address means return the XOR output bit immediately.
def local(rule, partial):
    a,b0,b1,z=rule
    if a<0: return z, ()
    if a not in partial: return None,(a,)
    b=(b0,b1)[partial[a]]
    if b<0: return partial[a]^z,(a,)
    if b not in partial: return None,(a,b)
    return partial[b]^z,(a,b)

def replay(rules, seeds, stream=None):
    n=len(rules); partial=dict(seeds); used=[]
    while len(partial)<n:
        moved=False; blocked={}
        for i,rule in enumerate(rules):
            if i in partial: continue
            value,trace=local(rule,partial)
            if value is not None: partial[i]=value; moved=True
            else: blocked[i]=trace[-1]
        if moved: continue
        if stream is None or len(used)==len(stream): break
        # At a stall every unresolved vertex has one blocked dependency.
        cycles=set()
        for i in blocked:
            path=[]; j=i
            while j not in path:
                path.append(j); j=blocked[j]
            cycles.update(path[path.index(j):])
        j=min(cycles); partial[j]=stream[len(used)]; used.append(j)
    return partial,used

def acyclic_after(deps,seeds):
    pending=set(range(len(deps)))-set(seeds)
    while pending:
        ready={i for i in pending if not (set(deps[i])&pending)}
        if not ready: return False
        pending-=ready
    return True

rng=Random(328); tests=dag=stream_checks=prob_checks=0
for _ in range(400):
    n=rng.randrange(2,8); target=tuple(rng.randrange(2) for _ in range(n)); full=dict(enumerate(target))
    rules=[]
    for i in range(n):
        rule=(rng.randrange(-1,n),rng.randrange(-1,n),rng.randrange(-1,n),0)
        val,_=local(rule,full); rules.append(rule[:3]+(val^target[i],))
    deps=[local(r,full)[1] for r in rules]
    for mask in range(1<<n):
        seeds={i:target[i] for i in range(n) if mask>>i&1}
        result,_=replay(rules,seeds)
        assert all(target[i]==v for i,v in result.items()); tests+=1
        if acyclic_after(deps,seeds):
            assert result==full; dag+=1
    # Recover target via a deterministic scheduler with true seed replies.
    stream=[]
    while True:
        result,used=replay(rules,{},stream)
        assert all(target[i]==v for i,v in result.items())
        if result==full: break
        # Determine next seed location with a dummy bit (location independent of bit).
        _,more=replay(rules,{},stream+[0]); assert len(more)==len(used)+1
        stream.append(target[more[-1]])
    assert len(stream)==len(used); stream_checks+=1
# For fixed decoder inputs, exact success probability equals 2^-t for t assigned positions.
for _ in range(400):
    n=rng.randrange(2,8); rules=[(rng.randrange(-1,n),rng.randrange(-1,n),rng.randrange(-1,n),rng.randrange(2)) for i in range(n)]
    s=rng.randrange(n+1); seeds={i:rng.randrange(2) for i in rng.sample(range(n),s)}
    for partial,_ in (replay(rules,seeds),replay(rules,{},[rng.randrange(2) for _ in range(s)])):
        count=sum(all(x[i]==v for i,v in partial.items()) for x in product(range(2),repeat=n))
        assert count==1<<(n-len(partial)); prob_checks+=1
print(f'partial replay={tests}, DAG sufficiency={dag}, adaptive streams={stream_checks}, cylinder counts={prob_checks}, errors=0')
