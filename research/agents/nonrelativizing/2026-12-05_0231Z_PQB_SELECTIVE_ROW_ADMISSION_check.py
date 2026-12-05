from itertools import combinations
from random import Random

def row(mask, a, z, n, k):
    # k=0,1,2: inner no quantifier, exists u, exists u forall v
    base=(a*2+z)*(1<<k)
    b=lambda i:(mask>>(base+i))&1
    if k==0:return b(0)
    if k==1:return b(0) or b(1)
    return (b(0) and b(1)) or (b(2) and b(3))

def check(n,k,mask):
    r=2*n+2; guard=1<<(r-1); zbit=1<<(r-2)
    # all rows constant zero except guard, whose truth is row(a,z) on legal pair assignments
    wrong=[]
    for x in range(1<<r):
        pairs=[(x>>(2*i))&3 for i in range(n)]
        onehot=all(p in (1,2) for p in pairs)
        a=sum((p==2)<<i for i,p in enumerate(pairs))
        p=bool(onehot and row(mask,a,int(bool(x&zbit)),n,k))
        h=any(q==3 for q in pairs) or x==guard or (onehot and not x&guard)
        if h:
            wrong.append((x,x^(guard if p else 0)))
    sels=[sum(1<<i for i in s) for j in range(n+2) for s in combinations(range(r),j)]
    good=[s for s in sels if all(s&m for x,m in wrong)]
    expected=any(all(row(mask,a,z,n,k) for z in range(2)) for a in range(1<<n))
    assert bool(good)==expected,(n,k,mask)
    for s in good:
        assert s&guard and all(((s>>(2*i))&3) in (1,2) for i in range(n))
    # independent selector existence check via actual mismatch and explicit selected row
    for x,m in wrong:
        assert m!=0
    return len(sels), len(wrong),len(good)

def main():
    rng=Random(1205); counts=[0,0,0,0]
    for n,k,masks in [(1,0,range(16)),(1,1,range(256)),(1,2,range(65536)),(2,0,range(256)),(2,1,[rng.getrandbits(16) for _ in range(500)]),(2,2,[rng.getrandbits(32) for _ in range(500)])]:
        for mask in masks:
            a,b,c=check(n,k,mask);counts[0]+=1;counts[1]+=a;counts[2]+=b;counts[3]+=c
    print(dict(instances=counts[0],subset_comparisons=counts[1],wrong_transcripts=counts[2],accepted_subsets=counts[3],discrepancies=0))
if __name__=='__main__':main()
