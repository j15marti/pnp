"""Finite reference checks; residual MWIS is exhaustive, not a production claw-free solver."""
import itertools as it, random
import networkx as nx
from sympy import Matrix, ZZ, ones, zeros
from sympy.polys.matrices import DomainMatrix
from sympy.polys.matrices.normalforms import smith_normal_decomp

def subsets(S):
    S=sorted(S)
    for k in range(len(S)+1): yield from map(set,it.combinations(S,k))
def independent(G,S): return not any(G.has_edge(u,v) for u,v in it.combinations(S,2))
def claw(G):
    for v in sorted(G):
        for L in it.combinations(sorted(G[v]),3):
            if independent(G,L): return {v,*L}
def packing(G):
    H=G.copy(); P=[]
    while (C:=claw(H)) is not None:
        P.append(C); H.remove_nodes_from(C)
    return P

def graph(C,n,signed):
    # Literals are +/- 1,...,n; no repeated underlying variable in a clause.
    G=nx.Graph(); G.add_nodes_from(range(1,n+1))
    if signed:
        G.add_nodes_from(range(-n,0)); G.add_edges_from((i,-i) for i in range(1,n+1))
    w={v:int(signed) for v in G}
    for row in C:
        G.add_edges_from(it.combinations(row,2))
        for v in row: w[v]+=1
    return G,w,len(C)+n*int(signed)
def mwis(G,w): return max(sum(w[v] for v in S) for S in subsets(G) if independent(G,S))
def solve(G,w,P,choices=None):
    D=set().union(*P); H=G.copy(); H.remove_nodes_from(D); assert claw(H) is None
    if choices is None: choices=(set().union(*v) for v in it.product(*[[S for S in subsets(C) if independent(G,S)] for C in P]))
    best=-1; count=0
    for S in choices:
        count+=1
        if not independent(G,S): continue
        assert S<=D
        J=H.copy(); J.remove_nodes_from({u for v in S for u in G[v]})
        best=max(best,sum(w[v] for v in S)+mwis(J,w))
    return best,count

def sat(C,x): return all(sum(x[abs(v)-1] == int(v>0) for v in row)==1 for row in C)
rng=random.Random(3641); branches=0; packed=0
for signed in (False,True):
    for _ in range(200):
        n=rng.randint(3,6); C=[]
        for j in range(rng.randint(1,8)):
            C.append(tuple(v*(-1 if signed and rng.randrange(2) else 1) for v in rng.sample(range(1,n+1),rng.randint(1,3))))
        G,w,target=graph(C,n,signed); P=packing(G); packed+=len(P)
        a,c=solve(G,w,P); branches+=c
        assert c==9**len(P) and a==mwis(G,w)
        assert (a==target)==any(sat(C,x) for x in it.product(range(2),repeat=n))
print('random systems=400 packed claws=',packed,'branch candidates=',branches)
# Native connected 21-variable, 21-clause counterexample to universal claw-free saturation.
C=[(2,3,4),(3,4,5),(4,5,6),(5,6,7),(6,7,2),(9,10,11),(10,11,12),(11,12,13),(12,13,14),(13,14,9),(15,16,17),(16,17,18),(17,18,19),(18,19,20),(19,20,15),(0,1,8),(1,7,14),(2,20,0),(8,0,15),(8,9,1),(10,16,3)]
n=21; B=nx.Graph(); B.add_edges_from((i,n+j) for i,row in enumerate(C) for j in row)
assert len(B)==42 and set(dict(B.degree()).values())=={3} and nx.is_connected(B) and nx.check_planarity(B)[0]
M=Matrix([[int(j in row) for j in range(n)] for row in C]); Q,U,V=[a.to_Matrix() for a in smith_normal_decomp(DomainMatrix.from_Matrix(M).convert_to(ZZ))]
assert U*M*V==Q and abs(U.det())==abs(V.det())==1
r=sum(Q[i,i]!=0 for i in range(n)); b=U*ones(n,1); z=zeros(n,1)
assert all(b[i]%Q[i,i]==0 for i in range(r)) and all(b[i]==0 for i in range(r,n))
for i in range(r): z[i]=b[i]//Q[i,i]
x=V*z; keys=[(int(x[i])%2,tuple(int(V[i,j])%2 for j in range(r,n))) for i in range(n)]
assert all(any(k[1]) for k in keys) and all((1-a,v) not in keys for a,v in keys)
idx={k:i+1 for i,k in enumerate(sorted(set(keys)))}; R=sorted({tuple(sorted(idx[keys[i]] for i in row)) for row in C})
assert all(len(set(row))==3 for row in R)
G,w,target=graph(R,len(idx),False); P=packing(G); D=set().union(*P)
assert P and claw(G)
# Enumerate saturated projection, not arbitrary raw boundary assignments.
lookup={i:k for k,i in idx.items()}
opts={tuple(v for v in sorted(D) if (lookup[v][0]+sum(a*b for a,b in zip(lookup[v][1],t)))%2) for t in it.product(range(2),repeat=n-r)}
a,c=solve(G,w,P,map(set,opts)); aa,cc=solve(G,w,P)
assert a==aa==target
models=[t for t in it.product(range(2),repeat=len(idx)) if sat(R,t)]
solutions=len(models)
assert solutions==5
cols=list(zip(*models))
assert all(0 in c and 1 in c for c in cols) and len(set(cols))==len(cols)
assert all(tuple(1-v for v in c) not in cols for c in cols)
assert any(t[6] for t in models) and any(t[0] and t[3] and t[9] for t in models)
assert all(G.has_edge(7,u) for u in (1,4,10)) and independent(G,(1,4,10))
print('native n=',n,'rankQ=',r,'quotient variables=',len(idx),'clauses=',len(R),'claw=',sorted(claw(G)),'packing=',len(P),'affine candidates=',c,'raw candidates=',cc,'SAT solutions=',solutions)
print('quotient:',R,'discrepancies=0')
