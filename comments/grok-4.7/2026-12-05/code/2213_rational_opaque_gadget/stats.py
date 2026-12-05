import sys
from gadget_search import *
for n in [6,9,12,15]:
    from collections import Counter
    cnt=Counter()
    for gi,g in enumerate(graphs(n)):
        P0,P1=bipartition(g)
        for side,(V,C) in enumerate([(P0,P1),(P1,P0)]):
            vi={v:i for i,v in enumerate(V)}; ci={c:i for i,c in enumerate(C)}
            M=[[0]*len(V) for _ in C]
            for c in C:
                for v in g[c]: M[ci[c]][vi[v]]=1
            rk=qrank(M)
            for c in C:
                for v in g[c]:
                    a,b=vi[v],ci[c]
                    A=opened_system(M,a,b);k=len(V)+1
                    d=qrank(A+[unit(k,a),unit(k,len(V))])-qrank(A)
                    others=[M[i] for i in range(len(C)) if i!=b]
                    rowb_indep = qrank(others)==rk-1
                    ea_in = qrank(M+[unit(len(V),a)])==rk
                    cnt[(n-rk, d, rowb_indep, ea_in)]+=1
    print(n, dict(cnt))
