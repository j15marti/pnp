"""ABI-PBT: finite verification of parity-blind planar cubic equality gadget.
Python 3.10+, networkx, sympy. All indices are zero-based.
"""
import itertools
from functools import reduce
import networkx as nx
import sympy as sp
C=[(0,1,6),(1,2,7),(2,3,8),(0,3,9),(4,5,10),(4,5,11),
   (6,7,11),(1,6,7),(2,8,11),(3,8,9),(4,9,10),(0,5,10)]
a,b=4,4

def rows(C): return [sum(1<<i for i in c) for c in C]
def kernel(R,n):
    p={}
    for v in R:
        while v:
            j=v.bit_length()-1
            if j in p: v^=p[j]
            else: p[j]=v; break
    K=[]
    for f in range(n):
        if f in p: continue
        x=1<<f
        for j,v in sorted(p.items()):
            if (v&x).bit_count()%2: x|=1<<j
        K.append(x)
    assert all((v&x).bit_count()%2==0 for v in R for x in K)
    return K

def graph(C,n):
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+j) for j,c in enumerate(C) for i in c)
    assert all(d==3 for _,d in G.degree()) and nx.check_planarity(G)[0]
    return G

def exact(C,x): return all(sum((x>>i)&1 for i in c)==1 for c in C)
def rounded(C):
    n=len(C); R=rows(C); bad=[0,0]
    for T in range(1<<n):
        deg=[sum((T>>j)&1 for j,r in enumerate(R) if (r>>i)&1) for i in range(n)]
        for idx,d in enumerate((2,3)):
            bad[idx]+=sum(v>=d for v in deg)>3*(T.bit_count()//d)
    return bad

def expand(F):
    n=len(F); out=[]; original=[[] for _ in F]
    for j,c in enumerate(F):
        for i in c:
            off=n+len(out); original[j].append(off+a)
            for k,row in enumerate(C):
                out.append(tuple(i if k==b and v==a else off+v for v in row))
    return [tuple(c) for c in original]+out

G=graph(C,12); assert nx.edge_connectivity(G)==3
G.remove_edge(a,12+b);assert nx.is_connected(G)
R=rows(C); K=kernel(R,12);assert len(K)==2 and reduce(int.__or__,K,0)==4095
assert all((v&1072).bit_count()%2==int(j==b) for j,v in enumerate(R))
models=[x for x in range(4096) if exact(C,x)];assert models==[401,612,3082]
assert reduce(int.__or__,models,0)==4095 and sum(models)==4095
sig={};par={}
for incoming in (0,1):
    for x in range(4096):
        vals=[sum((x>>v)&1 for v in row if not(j==b and v==a))+(incoming if j==b else 0) for j,row in enumerate(C)]
        key=(incoming,(x>>a)&1)
        sig[key]=sig.get(key,0)+int(all(v==1 for v in vals))
        par[key]=par.get(key,0)+int(all(v%2==1 for v in vals))
assert sig=={(0,0):2,(0,1):0,(1,0):0,(1,1):1}
assert set(par.values())=={2}
assert rounded(C)==[0,0]
M=sp.Matrix([[int(i in c) for i in range(12)] for c in C]);ell=sp.Matrix([0,0,1,-1,-2,1,0,0,-1,0,1,1]);assert (ell.T*M).is_zero_matrix and ell[b]!=0
print('gadget assignments 8192; exact signature',sig,'parity signature',par,'all rounded 2/3 cuts pass at 1/3')
# Truncated octahedron: permutations joined by adjacent swaps.
P=list(itertools.permutations(range(4)))
L=[p for p in P if sum(p[i]>p[j] for i in range(4) for j in range(i+1,4))%2==0];U=[p for p in P if p not in L]
def swap(p,i): q=list(p);q[i],q[i+1]=q[i+1],q[i];return tuple(q)
F=[tuple(sorted(L.index(swap(p,i)) for i in range(3))) for p in U]
G=graph(F,12);assert nx.edge_connectivity(G)==3
cuts=0
for cut in itertools.combinations(list(G.edges),3):
    H=G.copy();H.remove_edges_from(cut)
    if not nx.is_connected(H):
        assert sorted(map(len,nx.connected_components(H)))==[1,23];cuts+=1
assert cuts==24 and not any(exact(F,x) for x in range(4096))
assert rounded(F)==[12,0]
for name,Q in [('SAT gadget',C),('UNSAT truncated octahedron',F)]:
    E=expand(Q);n=len(E);H=graph(E,n);assert n==444 and nx.is_connected(H)
    K=kernel(rows(E),n);assert len(K)==72 and reduce(int.__or__,K,0)==(1<<n)-1
    print(name,'expanded variables',n,'parity nullity',len(K),'pins 0; planarity/cubic verified')
print('base 3-edge cut triples',cuts,'all trivial; 3-cut preservation on expanded graph is proved, not exhaustively enumerated')
