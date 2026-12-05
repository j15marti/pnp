from collections import deque
from itertools import product
from random import Random

# State weight includes timestamp + serialization framing. The initial and final
# states are implicit. These controls test only the weighted grid optimization.
def optimum(w, B):
    T=len(w)+1
    f=[0]*(T+1); q=deque([0])
    for t in range(1,T+1):
        while q[0]<t-B: q.popleft()
        f[t]=f[q[0]]+(w[t-1] if t<T else 0)
        while q and f[q[-1]]>=f[t]: q.pop()
        q.append(t)
    return f[T]

def brute(w,B):
    T=len(w)+1; best=None
    for z in product((0,1),repeat=len(w)):
        grid=[0]+[i+1 for i,b in enumerate(z) if b]+[T]
        if max(y-x for x,y in zip(grid,grid[1:]))<=B:
            cost=sum(w[i-1] for i in grid[1:-1]); best=cost if best is None else min(cost,best)
    return best

def grid_check(w,B):
    T=len(w)+1
    costs=[sum(w[t-1] for t in range(r,T,B)) for r in range(1,B+1)]
    assert sum(costs)==sum(w)
    assert min(costs)*B<=sum(w)
    assert optimum(w,B)<=min(costs)
    if B>=T: assert optimum(w,B)==0

rng=Random(49); n=0; m=0; dual=0
for T in range(1,8):
    for w in product((1,2,4),repeat=T-1):
        for B in range(1,T+2):
            f=optimum(w,B)
            assert f==brute(w,B); grid_check(w,B); n+=1
            # Each outcome has a certificate iff coverage AND claimed bit equals truth.
            for cap in (0,max(0,f-1),f,f+1):
                for bit in (0,1):
                    pair=tuple(int(f<=cap and bit==b) for b in (0,1))
                    assert sum(pair)==int(f<=cap)
                    # A correct self-decider for rejection-admission cannot accept,
                    # and cannot reject if its rejecting execution is covered.
                    assert (bit==pair[0]) == (bit==0 and f>cap)
                    dual+=1
for _ in range(3000):
    T=rng.randrange(1,400); B=rng.randrange(1,T+10)
    w=[rng.randrange(1,1000) for _ in range(T-1)]
    grid_check(w,B); m+=1
print(f'exhaustive weighted-grid comparisons={n}; randomized averaging cases={m}; admission/self-diagonal truth-table controls={dual}; failures=0')
