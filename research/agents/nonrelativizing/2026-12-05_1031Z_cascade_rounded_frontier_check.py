from random import Random
from math import ceil
rng=Random(20261205)

def exact(H, modes, K=None):
    # modes are (constant positive cost, monotone farthest-endpoint array)
    inf=10**40
    a=[0]+[inf]*H
    best=inf
    for _ in range(H if K is None else K):
        b=a[:]
        for i in range(H):
            if a[i]==inf: continue
            for cost,R in modes:
                for j in range(i+1,R[i]+1): b[j]=min(b[j],a[i]+cost)
        a=b;best=min(best,a[H])
    return best

def rounded(H,modes,K,r,B):
    Q=K*(r+1)
    weighted=[((cost*K*r+B-1)//B,R,cost) for cost,R in modes]
    end=[0]*(Q+1); paid=[0]*(Q+1)
    for b in range(1,Q+1):
        end[b],paid[b]=end[b-1],paid[b-1]
        for c,R,actual in weighted:
            if c<=b and R[end[b-c]]>end[b]:
                end[b],paid[b]=R[end[b-c]],paid[b-c]+actual
    return end[Q]==H,paid[Q]

def segmentation_count(seq):
    change=[a!=b for a,b in zip(seq,seq[1:])]
    return sum(change)+sum(not a and (i==0 or change[i-1]) for i,a in enumerate(change))

checks=0; instances=0
for _ in range(900):
    H=rng.randint(1,10);K=rng.randint(1,H);r=rng.randint(1,5)
    modes=[(1,[min(i+1,H) for i in range(H+1)])]
    for _ in range(rng.randint(1,5)):
        R=[]
        for i in range(H+1):R.append(rng.randint(max(i,R[-1] if R else 0),H))
        modes.append((rng.choice([1,2,3,5,10,10**8]),R))
    opt=exact(H,modes);cap=exact(H,modes,K)
    old=False
    for B in range(1,H+1):
        ok,paid=rounded(H,modes,K,r,B)
        assert not old or ok;checks+=1;old=ok
        assert cap>B or ok;checks+=1
        assert not ok or (opt<=paid and paid*r<=B*(r+1));checks+=1
    if cap==opt:
        first=next(B for B in range(1,H+1) if rounded(H,modes,K,r,B)[0])
        ok,paid=rounded(H,modes,K,r,first)
        assert ok and opt<=paid and paid*r<=opt*(r+1);checks+=1
    instances+=1
# Gap gadget: arbitrary prefix states then zero or accepted flag, then toggles or quiet, reset.
for T in range(1,8):
    for pat in range(1<<T):
        prefix=[0]+[(pat>>i)&1 for i in range(T)]
        D=8*(T+3)
        for accept in (0,1):
            seq=[(x,0,0) for x in prefix]+[(0,accept,0)]
            seq += [(0,accept,((j+1)&1) if accept else 0) for j in range(D)]
            seq += [(0,0,0),(0,0,0)]
            k=segmentation_count(seq)
            assert seq[-1]==(0,0,0);checks+=1
            assert (k>=D if accept else k<=T+3);checks+=1
print(f'{instances} rounded-frontier instances; {checks} assertions; zero failures')
