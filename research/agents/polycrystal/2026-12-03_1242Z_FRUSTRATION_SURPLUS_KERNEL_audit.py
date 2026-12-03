"""Independent NetworkX audit; usage: python audit.py linear_cnf_81_seed1.cnf."""
import networkx as nx, hashlib, collections, itertools, sys
from pathlib import Path
p=Path(sys.argv[1])
F=[tuple(map(int,l.split()[:-1])) for l in p.read_text().splitlines() if l and l[0] not in 'pc']
triples=[set(map(abs,C)) for C in F]
d=collections.Counter(x for C in triples for x in C)
pair=collections.Counter(tuple(sorted(t)) for C in triples for t in itertools.combinations(C,2))
assert len(F)==1080 and len(d)==81 and set(d.values())=={40} and max(pair.values())==1
B=nx.Graph(); L=[('c',i) for i in range(len(F))]
B.add_nodes_from(L)
B.add_edges_from((('c',i),('v',v)) for i,C in enumerate(triples) for v in C)
M=nx.algorithms.bipartite.maximum_matching(B,top_nodes=L)
Q=collections.deque(c for c in L if c not in M); R=set(Q); S=set()
while Q:
    c=Q.popleft()
    for v in B[c]:
        if v in S: continue
        S.add(v); assert v in M
        if M[v] not in R: R.add(M[v]); Q.append(M[v])
assert len(R)==1080 and len(S)==81
print('source SHA256',hashlib.sha256(p.read_bytes()).hexdigest(),'bytes',len(p.read_bytes()),'matching',len(M)//2,'core',len(R),len(S),'linear pair count',len(pair),'genus floor',(4*len(F)-3*len(d)+3+5)//6)
for m in [2,4,16,64,256,1024,4096]:
    G=nx.Graph()
    for i in range(m):
        a,b,c=1,2*i+2,2*i+3; u=('u',i); g='g'
        G.add_edges_from([(a,b),(a,u),(b,u),(u,c),(u,g),(c,g)])
    ok,_=nx.check_planarity(G); assert ok
    print('star',m,'vertices',len(G),'edges',G.number_of_edges(),'planar',ok)
