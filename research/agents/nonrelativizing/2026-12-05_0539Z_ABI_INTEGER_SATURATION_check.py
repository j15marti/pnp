"""Finite checks for integer-saturated parity (requires sympy, networkx)."""
import itertools, random
import networkx as nx
from sympy import Matrix, ZZ, ones, zeros
from sympy.polys.matrices import DomainMatrix
from sympy.polys.matrices.normalforms import smith_normal_decomp

def bits(x):
    return tuple(int(v)%2 for v in x)

def saturated(M,b):
    D,U,V=[a.to_Matrix() for a in smith_normal_decomp(DomainMatrix.from_Matrix(M).convert_to(ZZ))]
    assert U*M*V==D and abs(U.det())==abs(V.det())==1
    n=M.cols; m=M.rows; r=sum(D[i,i]!=0 for i in range(min(m,n)))
    c=U*b
    if any(c[i]%D[i,i] for i in range(r)) or any(c[i] for i in range(r,m)):
        return None,r
    y=zeros(n,1)
    for i in range(r): y[i]=c[i]//D[i,i]
    return {bits(V*(y+Matrix([0]*r+list(t)))) for t in itertools.product(range(2),repeat=n-r)},r

def check(clauses,n,exhaust=True):
    M=Matrix([[int(j in c) for j in range(n)] for c in clauses]); b=ones(len(clauses),1)
    P,r=saturated(M,b)
    # Enumerate parity space from binary row elimination, including large sparse examples.
    rows=[sum(1<<j for j in c)|(1<<n) for c in clauses]; piv={}
    for row in rows:
        while row&((1<<n)-1):
            k=(row&((1<<n)-1)).bit_length()-1
            if k in piv: row^=piv[k]
            else:piv[k]=row;break
        else:
            if row>>n: return (0,0,0,r,len(piv))
    free=[j for j in range(n) if j not in piv]; parity=set()
    for t in itertools.product(range(2),repeat=len(free)):
        x=sum(v<<j for j,v in zip(free,t))
        for j,row in sorted(piv.items()):
            if ((row&x).bit_count()&1)!=(row>>n): x|=1<<j
        parity.add(tuple((x>>j)&1 for j in range(n)))
    def sat(x):return all(sum(x[j] for j in c)==1 for c in clauses)
    actual={x for x in parity if sat(x)}
    if exhaust: assert actual=={x for x in itertools.product(range(2),repeat=n) if sat(x)}
    assert P is None or P<=parity
    assert actual=={x for x in (P or set()) if sat(x)}
    if P is not None: assert len(P)==2**(n-r)
    return len(parity),len(P or set()),len(actual),r,len(piv)

examples=[[(0,1,3),(2,4,7),(0,3,5),(2,4,13),(4,5,10),(0,6,7),(7,8,10),(8,9,19),(6,9,11),(5,6,11),(9,11,20),(1,12,14),(12,13,15),(3,12,13),(14,15,16),(1,14,16),(2,15,16),(17,20,21),(17,18,22),(18,19,23),(17,21,22),(18,22,23),(8,19,23),(10,20,21)],[(0,1,10),(1,2,6),(2,3,4),(0,3,5),(2,4,7),(3,4,5),(7,9,15),(1,6,8),(8,9,19),(7,9,12),(10,11,22),(0,11,13),(10,12,26),(5,12,13),(14,17,18),(14,15,19),(6,15,16),(16,17,20),(14,18,19),(8,16,20),(17,18,20),(11,21,22),(22,23,26),(23,24,27),(24,25,28),(21,25,29),(13,21,29),(23,26,27),(24,27,28),(25,28,29)]]
for c in examples:
    n=len(c);G=nx.Graph();G.add_edges_from((i,n+j) for i,row in enumerate(c) for j in row)
    assert len(G)==2*n and set(dict(G.degree()).values())=={3} and nx.is_connected(G) and nx.check_planarity(G)[0]
    print('native',n,check(c,n,False))
rng=random.Random(1821);strict=0;integer_empty=0
for i in range(400):
    n=rng.randint(3,9);c=[tuple(sorted(rng.sample(range(n),3))) for _ in range(rng.randint(1,12))]
    p,s,a,r,r2=check(c,n);strict+=s<p;integer_empty+=s==0
print('random systems',400,'strict shrink',strict,'integer infeasible',integer_empty,'discrepancies',0)
