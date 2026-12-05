from itertools import combinations
from math import comb

def rank(rows):
    basis={}
    for x in rows:
        while x:
            p=x.bit_length()-1
            if p in basis: x ^= basis[p]
            else: basis[p]=x; break
    return len(basis)

def capacity(k,g):
    a=max(j for j in range(1,k+1) if comb(j,2)<=g)
    if a==k: return 1<<k
    b=g-comb(a,2)
    return (1<<a)+(1<<b)+k-a-1

def test(k):
    pairs=list(combinations(range(k),2)); D=len(pairs)
    A=[]; Q=[]; support=[]
    for x in range(1<<k):
        A.append(1|(x<<1))
        mask=sum(1<<j for j,(i,l) in enumerate(pairs) if x>>i&1 and x>>l&1)
        Q.append(A[-1]|(mask<<(k+1))); support.append(mask)
    best=[0]*(D+1)
    for s in range(1<<(1<<k)):
        xs=[x for x in range(1<<k) if s>>x&1]
        g=rank(Q[x] for x in xs)-rank(A[x] for x in xs)
        assert len(xs)<=capacity(k,g),(k,g,xs)
        best[g]=max(best[g],len(xs))
    for g in range(D+1):
        assert max(best[:g+1])==capacity(k,g),(k,g,best)
    for retained in range(1<<D):
        g=retained.bit_count()
        good=sum((s&~retained)==0 for s in support)
        assert good<=capacity(k,g)
    return 1<<(1<<k),1<<D,D+1

if __name__=='__main__':
    totals=[0,0,0]
    for k in range(2,5):
        result=test(k)
        print(f'k={k}: agreement subsets, retained graphs, exact budgets = {result}')
        totals=[x+y for x,y in zip(totals,result)]
    print('Totals:',totals,'; zero assertion failures')
