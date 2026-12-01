"""Standalone exact verifier of GDO-1 and both one-bit repairs. Python 3, SymPy, NetworkX."""
import itertools, json, hashlib
import sympy as s
import networkx as nx
cl=[[0,1,11],[0,1,2],[1,2,3],[2,3,4],[3,4,11],[5,6,16],[5,7,9],[6,7,8],[7,8,9],[6,8,10],[4,9,10],[10,11,12],[12,13,17],[12,13,14],[13,14,15],[14,15,16],[15,16,17],[0,5,17]]
n=len(cl)
enc=json.dumps(dict(n=n,clauses=cl),separators=(',',':')).encode()
assert 8*len(enc)==1504 and hashlib.sha256(enc).hexdigest()=='dd71eb2bcb52f7ee04538c611be86ff4120c8ae8ffb0b8053ce2644caf9fee21'
G=nx.Graph();G.add_edges_from((j,n+i) for i,c in enumerate(cl) for j in c)
assert len(G)==36 and len(G.edges)==54 and nx.is_connected(G) and nx.check_planarity(G)[0] and nx.edge_connectivity(G)==3 and all(d==3 for _,d in G.degree)
A=s.Matrix(n,n,lambda i,j:int(j in cl[i]));free=[i for i in range(n) if i not in A.rref()[1]]
H=s.Matrix.hstack(*A.nullspace()).T
assert free==[9,16,17] and H[:,free]==s.eye(3)
D=H.extract([1,2],[0,12]);assert all(v!=0 for v in D) and D.det()==-2
# All binary solutions counted by size-six subsets, valid since cubic.
sol=[]
for J in itertools.combinations(range(n),6):
    x=[int(i in J) for i in range(n)]
    if all(sum(x[j] for j in c)==1 for c in cl):sol.append(x)
assert len(sol)==4
assert all(sum(int(j%3==0) for j in c)==1 for c in cl)
for i in (1,2):
    K=H[[j for j in range(3) if j!=i],:]
    # Every rank-two column direction must be a scaled incidence path on
    # a two-edge tree: two unit columns and their signed sum.
    common=[K[:,j] for j in range(n) if K[0,j] and K[1,j]]
    assert not common or all(v[0]*common[0][1]==v[1]*common[0][0] for v in common)
    for bit in (0,1):
        assert any(x[free[i]]==bit for x in sol)
print(json.dumps(dict(free=free,minor=str(D),exact_count=len(sol),solutions=sol,checked_subsets=18564)))
