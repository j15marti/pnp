# Falsifier check: middle-layer mask selection is in P.
# exists S, |S|=k, prod_{i in S} x_i = 1  <=>  popcount(x) >= k ; greedy returns a witness.
import itertools
def brute(x,k): return any(all(x[i] for i in S) for S in itertools.combinations(range(len(x)),k))
def greedy(x,k):
    S=[i for i,b in enumerate(x) if b][:k]; return S if len(S)==k else None
bad=0;tot=0
for n in range(2,15,2):
    k=n//2
    for v in range(1<<n):
        x=[(v>>i)&1 for i in range(n)]; tot+=1
        g=greedy(x,k); b=brute(x,k)
        if (g is not None)!=b or (g and not all(x[i] for i in g)): bad+=1
print("instances",tot,"discrepancies",bad)
