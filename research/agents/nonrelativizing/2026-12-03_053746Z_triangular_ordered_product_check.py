"""TOP-1 finite verifier: independent explicit product, compressed path expansion,
parity-of-universal reset construction and repeated transvection obstruction."""
from itertools import product, combinations
from random import Random

def mul(a,b):
    d=len(a)
    return tuple(tuple(sum(a[i][k]*b[k][j] for k in range(d))%2 for j in range(d)) for i in range(d))
def identity(d): return tuple(tuple(int(i==j) for j in range(d)) for i in range(d))
def mat(d,bits):
    it=iter(bits)
    return tuple(tuple(next(it) if j<=i else 0 for j in range(d)) for i in range(d))
def full(seq,d):
    out=identity(d)
    for a in seq: out=mul(a,out)
    return out

def path_count(seq,i,j):
    if i<j: return 0
    count=0
    for k in range(i-j+1):
        for mids in combinations(range(j+1,i),k-1) if k else [()]:
            if k==0 and i!=j: continue
            if k>0 and i==j: continue
            nodes=(j,)+mids+(i,) if k else (j,)
            for ts in combinations(range(len(seq)),k):
                q=0; ok=True
                for t,a in enumerate(seq):
                    nxt=q+int(q<k and ts[q]==t)
                    if not a[nodes[nxt]][nodes[q]]: ok=False; break
                    q=nxt
                count+=ok
    return count

def test_product(seq,d):
    p=full(seq,d)
    for i in range(d):
        for j in range(d): assert p[i][j]==path_count(seq,i,j)%2
    return d*d

def reset_word(table,m,n):
    ident=identity(3); reset=((1,0,0),(1,0,0),(0,0,1)); add=((1,0,0),(0,1,0),(0,1,1))
    H=1<<(m+n+2); mask=(1<<(n+2))-1
    out=[]
    for t in range(H):
        x=t>>(n+2); s=t&mask
        if s==0: a=reset
        elif 1<=s<=1<<n: a=((1,0,0),(0,table[x*(1<<n)+s-1],0),(0,0,1))
        elif s==(1<<n)+1: a=add
        else: a=ident
        out.append(a)
    return out

def main():
    checks=seqs=0
    for d,h in [(2,0),(2,1),(2,2),(2,3),(2,4),(3,1),(3,2)]:
        mats=[mat(d,b) for b in product(range(2),repeat=d*(d+1)//2)]
        for s in product(mats,repeat=h): checks+=test_product(s,d); seqs+=1
    rng=Random(12030537)
    for _ in range(400):
        d=rng.randint(2,6); h=rng.randint(0,10)
        s=[mat(d,[rng.randrange(2) for _ in range(d*(d+1)//2)]) for _ in range(h)]
        checks+=test_product(s,d); seqs+=1
    tables=0
    for m,n in [(0,0),(0,3),(1,1),(2,1),(1,2),(2,2)]:
        for bits in product(range(2),repeat=1<<(m+n)):
            seq=reset_word(bits,m,n)
            # independent universal rows, then parity
            ans=sum(all(bits[x*(1<<n)+y] for y in range(1<<n)) for x in range(1<<m))%2
            v=[1,0,0]
            for a in seq: v=[(a[i][0]*v[0]+a[i][1]*v[1]+a[i][2]*v[2])%2 for i in range(3)]
            assert v[2]==ans
            tables+=1
    for m in range(1,13):
        s=[((1,0),(1,1))]*(1<<m)
        assert sum(a[1][0] for a in s)==1<<m and full(s,2)==identity(2)
        if m<=7: assert path_count(s,1,0)==1<<m
    print(f'{seqs=} {checks=} {tables=} transvection_controls=12 discrepancies=0')
if __name__=='__main__': main()
