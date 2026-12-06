from itertools import product
from random import Random

def quad(w,k):
    return sum((((w>>i)&1)*((w>>j)&1))<<r for r,(i,j) in enumerate(((i,j) for i in range(k) for j in range(i+1,k))))

def game(u,i,k,a,b):
    tag,x,w=a; v,y=b
    return (x==u and ((x>>i)&1)==1 and w==0) if tag==0 else not(v==u and y==quad(w,k))

def run():
    games=0; pairs=0; sentinels=0; patch_checks=0; quad_checks=0
    for n in range(1,4):
        for k in range(1,4):
            D=k*(k-1)//2
            A=list(product(range(2),range(1<<n),range(1<<k)))
            B=list(product(range(1<<n),range(1<<D)))
            for u in range(1<<n):
                for i in range(n):
                    winning=[]
                    for a in A:
                        vals=[game(u,i,k,a,b) for b in B]; pairs+=len(vals)
                        if all(vals): winning.append(a)
                        if a[0]==1:
                            assert [b for b,v in zip(B,vals) if not v]==[(u,quad(a[2],k))];sentinels+=1
                        if not (u>>i)&1:
                            assert not game(u,i,k,a,(u,quad(a[2],k)))
                    assert winning==([(0,u,0)] if (u>>i)&1 else [])
                    games+=1
    rng=Random(49)
    for m in range(1,9):
        for _ in range(40):
            n=rng.randrange(1,13)
            base=[rng.randrange(1<<n) for x in range(1<<m)]
            locations=rng.sample(range(1<<m),rng.randrange(1,min(20,1<<m)+1))
            edits={x:rng.randrange(1<<n) for x in locations}
            for x in range(1<<m):
                out=base[x]
                for a,b in edits.items():
                    delta=1
                    for i in range(m): delta &= int(((x>>i)&1)==((a>>i)&1))
                    if delta: out ^= base[a]^b
                assert out==edits.get(x,base[x]);patch_checks+=1
    for k in range(2,5):
        D=k*(k-1)//2
        for mask in range(1,1<<D):
            for a in range(1<<(k+1)):
                errors=sum((((mask&quad(w,k)).bit_count()^(a&w).bit_count()^(a>>k))&1) for w in range(1<<k))
                assert errors>=1<<(k-2);quad_checks+=1
    print(dict(games=games,game_pairs=pairs,sentinel_cases=sentinels,patch_points=patch_checks,quadratic_affine_comparisons=quad_checks))
if __name__=='__main__': run()
