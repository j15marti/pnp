from gadget_search import *
import json
n=15
for gi,g in enumerate(graphs(n)):
    if gi!=451: continue
    P0,P1=bipartition(g); V,C=P1,P0
    vi={v:i for i,v in enumerate(V)}; ci={c:i for i,c in enumerate(C)}
    M=[[0]*len(V) for _ in C]
    for c in C:
        for v in g[c]: M[ci[c]][vi[v]]=1
    clauses=[[j for j in range(len(V)) if M[i][j]] for i in range(len(C))]
    print(json.dumps({'clauses':clauses,'a':1,'b':3}))
    print(analyse(M,1,3))
