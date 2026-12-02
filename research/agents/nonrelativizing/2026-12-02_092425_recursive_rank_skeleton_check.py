from itertools import product
from random import Random

def rank(rows):
    basis={}
    for z in rows:
        while z:
            k=z.bit_length()-1
            if k in basis: z ^= basis[k]
            else: basis[k]=z; break
    return len(basis)

def dot(x,y):
    return sum(a*b for a,b in zip(x,y))%2

def mv(B,x): return [dot(row,x) for row in B]
def vm(x,B): return [dot(x,col) for col in zip(*B)] if B else []

def check(A):
    n,m=len(A),len(A[0]); I=[]; J=[]; K=[]; tests=0
    def residual(i,j):
        return A[i][j]^dot(vm([A[i][v] for v in J],K),[A[u][j] for u in I])
    while True:
        R=[[residual(i,j) for j in range(m)] for i in range(n)]
        t=len(I)
        assert all(R[i][j]==0 for i in I for j in range(m))
        assert all(R[i][j]==0 for j in J for i in range(n))
        assert all(dot([A[i][j] for j in J],col)==(a==b) for a,i in enumerate(I) for b,col in enumerate(zip(*K)))
        tests+=n*m
        pivot=next(((i,j) for i in range(n) for j in range(m) if R[i][j]),None)
        if pivot is None: break
        i,j=pivot
        c=mv(K,[A[u][j] for u in I]); d=vm([A[i][v] for v in J],K)
        K=[[K[a][b]^(c[a]&d[b]) for b in range(t)]+[c[a]] for a in range(t)]+[d+[1]]
        I.append(i); J.append(j)
    assert len(I)==rank([sum(v<<j for j,v in enumerate(row)) for row in A])
    return tests

if __name__=='__main__':
    matrices=checks=0
    for n,m in [(1,1),(2,3),(3,2),(3,3),(3,4),(4,3),(4,4)]:
        for bits in range(1<<(n*m)):
            A=[[(bits>>(i*m+j))&1 for j in range(m)] for i in range(n)]
            checks+=check(A); matrices+=1
    rng=Random(20261202)
    for _ in range(200):
        n,m=rng.randint(1,12),rng.randint(1,12)
        A=[[rng.randrange(2) for j in range(m)] for i in range(n)]
        checks+=check(A); matrices+=1
    print(f'{matrices=} {checks=} discrepancies=0')
