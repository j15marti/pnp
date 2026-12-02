from itertools import product
from functools import lru_cache
from random import Random

# T maps feasible full answer strings to terminal labels. Missing strings are infeasible.
def check(T, J):
    pref = {z[:i] for z in T for i in range(J+1)}
    labels = {u: {T[z] for z in T if z.startswith(u)} for u in pref}
    @lru_cache(None)
    def rank(u):
        if u not in pref: return -1
        if len(labels[u]) == 1: return 0
        a,b=rank(u+'0'),rank(u+'1')
        return a+1 if a==b else max(a,b)
    @lru_cache(None)
    def witness(u,t):
        if t==0: return u in pref
        return any(v.startswith(u) and len(labels[v])>1 and witness(v+'0',t-1) and witness(v+'1',t-1) for v in pref if len(v)<J)
    wc=0
    for u in pref:
        for t in range(J+2):
            assert witness(u,t)==(rank(u)>=t), (T,u,t)
            wc+=1
    @lru_cache(None)
    def paths(u):
        if len(labels[u])==1: return (u,)
        best=max(rank(u+'0'),rank(u+'1'))
        return tuple(v for b in '01' if rank(u+b)==best for v in paths(u+b))
    rc=0
    for actual in T:
        @lru_cache(None)
        def run(u):
            nonlocal rc
            if len(labels[u])==1:
                assert labels[u]=={T[actual]}
                return 0
            ans=0
            for path in paths(u):
                rc+=1
                i=next((i for i in range(len(u),len(path)) if path[i]!=actual[i]),None)
                if i is None:
                    assert labels[path]=={T[actual]}
                    cost=1
                else:
                    v=actual[:i+1]
                    assert rank(v)<rank(u)
                    cost=1+run(v)
                ans=max(ans,cost)
            return ans
        assert run('')<=rank('')
    return wc,rc,len(T)

w=r=a=c=0
# All partial Boolean-labelled depth-three transcript relations, including absent leaves.
strings=[''.join(z) for z in product('01',repeat=3)]
for values in product((-1,0,1),repeat=len(strings)):
    T={z:b for z,b in zip(strings,values) if b>=0}
    if not T: continue
    x,y,z=check(T,3); w+=x;r+=y;a+=z;c+=1
print('exhaustive relations',c,'rank witness comparisons',w,'routing choices',r,'actual transcript cases',a)
rng=Random(20261202)
w=r=a=c=0
for _ in range(500):
    M=rng.randrange(1,7); J=rng.randrange(1,7)
    addr={''.join(z):rng.randrange(M) for i in range(J) for z in product('01',repeat=i)}
    out={''.join(z):rng.randrange(3) for z in product('01',repeat=J)}
    T={}
    for B in product('01',repeat=M):
        z=''
        for i in range(J):z+=B[addr[z]]
        T[z]=out[z]
    # sound restriction for any retained actual transcript
    T={z:b for z,b in T.items() if rng.randrange(3)!=0} or T
    x,y,z=check(T,J);w+=x;r+=y;a+=z;c+=1
print('random controllers',c,'rank witness comparisons',w,'routing choices',r,'actual transcript cases',a)
for J in range(1,13):
    for t in range(1,J+1):
        @lru_cache(None)
        def threshold(n,a):
            if a<=0 or a>n:return 0
            u,v=threshold(n-1,a),threshold(n-1,a-1)
            return u+1 if u==v else max(u,v)
        assert threshold(J,t)==min(t,J-t+1)
print('threshold controls',sum(range(1,13)))
print('zero discrepancies')
