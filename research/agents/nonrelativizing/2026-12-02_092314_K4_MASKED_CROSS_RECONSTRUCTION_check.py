"""Exact finite checks for K4-MCR-1. Python 3, standard library only.
Exhaustive search stands in for SAT witness discovery; not a timing claim.
"""
from itertools import product
from random import Random

def rank(rows):
    basis = {}
    for row in rows:
        while row:
            i = row.bit_length()-1
            if i not in basis:
                basis[i] = row
                break
            row ^= basis[i]
    return len(basis)

def inverse(a):
    n = len(a)
    v = [sum(b << j for j,b in enumerate(row)) | (1 << (n+i)) for i,row in enumerate(a)]
    for j in range(n):
        i = next(i for i in range(j,n) if (v[i] >> j)&1)
        v[i],v[j] = v[j],v[i]
        for i in range(n):
            if i != j and (v[i] >> j)&1: v[i] ^= v[j]
    assert all((v[i]&((1<<n)-1)) == 1<<i for i in range(n))
    return [[(v[i]>>(n+j))&1 for j in range(n)] for i in range(n)]

def dot(a,b): return sum(x*y for x,y in zip(a,b))%2

def cross(matrix, mask, cap):
    m,n = len(matrix),len(matrix[0])
    a = [[matrix[i][j] if i in mask else 0 for j in range(n)] for i in range(m)]
    I,J = [],[]
    residual_ranks=[]
    while True:
        W = [[a[i][j] for j in J] for i in I]
        Z = inverse(W)
        res = [[a[i][j]^dot([a[i][k] for k in J],[dot(row,[a[k][j] for k in I]) for row in Z]) for j in range(n)] for i in range(m)]
        rr=rank([sum(b<<j for j,b in enumerate(row)) for row in res]); residual_ranks.append(rr)
        pivot = next(((i,j) for i in range(m) for j in range(n) if res[i][j]),None)
        if pivot is None: return (I,J,Z),residual_ranks
        if len(I)==cap: return None,residual_ranks
        i,j=pivot; assert i not in I and j not in J
        I.append(i);J.append(j)

def predict(matrix,mask,cross_data,bank):
    I,J,Z=cross_data
    c=[dot(row,[bank[i] for i in I]) for row in Z]
    return tuple(dot([matrix[i][j] for j in J],c) if i in mask else 0 for i in range(len(matrix)))

def run(tree,bank):
    v=0; trace=[]
    while v<len(tree):
        q=tree[v]; trace.append(q); v=2*v+1+bank[q]
    return v&1,trace

def checked_run(tree,bank,model,mask):
    answer,trace=run(tree,model)
    if all(q in mask and bank[q]==model[q] for q in trace): return answer
    return None

def main():
    nm=nc=nr=nt=na=0
    for m,n in [(1,1),(2,2),(2,3),(3,2),(3,3),(3,4),(4,3)]:
        for bits in product(range(2),repeat=m*n):
            mat=[bits[i*n:(i+1)*n] for i in range(m)]
            mask=set(range(m)); r=rank([sum(b<<j for j,b in enumerate(row)) for row in mat])
            data,rr=cross(mat,mask,r); assert data is not None and len(data[0])==r
            assert rr==list(range(r,-1,-1)); nm+=1;nr+=len(rr)
            if r:
                bad,_=cross(mat,mask,r-1);assert bad is None
            for j in range(n):
                b=tuple(mat[i][j] for i in range(m));assert predict(mat,mask,data,b)==b;nc+=1
    rng=Random(20261202)
    for _ in range(600):
        m,n=rng.randrange(1,9),rng.randrange(1,8)
        mat=[[rng.randrange(2) for j in range(n)] for i in range(m)]
        mask={i for i in range(m) if rng.randrange(2)}
        data,_=cross(mat,mask,min(m,n)); assert data is not None
        I,J,Z=data
        tree=[rng.randrange(m) for _ in range(2**rng.randrange(1,5)-1)]
        span=set()
        for c in product(range(2),repeat=len(J)):
            span.add(tuple(dot([mat[i][j] for j in J],c) if i in mask else 0 for i in range(m)))
        for bank in product(range(2),repeat=m):
            model=predict(mat,mask,data,bank)
            ans=checked_run(tree,bank,model,mask);truth,path=run(tree,bank)
            if ans is not None: assert ans==truth;na+=1
            restricted=tuple(bank[i] if i in mask else 0 for i in range(m))
            if restricted in span and all(q in mask for q in path): assert ans==truth
            nt+=1
    for m in range(1,65):
        mat=[[int(i==j) for j in range(m)]+[0] for i in range(m)]
        assert rank([sum(b<<j for j,b in enumerate(row)) for row in mat])==m
    print(dict(exhaustive_matrices=nm,residual_rank_checks=nr,column_reconstructions=nc,masked_controller_cases=nt,sound_nonabstaining_cases=na,identity_controls=64,discrepancies=0))
if __name__=='__main__': main()
