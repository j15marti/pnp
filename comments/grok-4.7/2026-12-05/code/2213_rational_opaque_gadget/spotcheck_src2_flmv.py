# Spot checks: ABI-M49-SRC-2 prism family (h=0,1,2) and FLMV beta(6/5) arithmetic used in M49-BIR/ABI-PBT.
from fractions import Fraction as F
import networkx as nx
for h in range(3):
    n = 6*h + 4
    cl = [[(i-1) % n, i, (i+1) % n] for i in range(n)]
    g = nx.Graph([(('v', v), ('c', c)) for c, l in enumerate(cl) for v in l])
    planar = nx.check_planarity(g)[0]; cubic = set(d for _, d in g.degree()) == {3}
    ok_all = True
    for d in range(n):
        x = [1 if ((i - d) % n) % 3 == 2 else 0 for i in range(n)]
        ok_all &= all(sum(x[v] for v in cl[c]) == 1 for c in range(n) if c != d) and sum(x[v] for v in cl[d]) != 1
    print(f'SRC-2 n={n}: planar={planar} cubic={cubic} 3*sum=n impossible={n % 3 != 0} every C_d-deleted witness ok={ok_all}')
c = F(6, 5); beta = ((c + 2) / c**2 - c) / 2
print('FLMV beta(6/5) =', beta, ' slack vs 1/2 =', beta - F(1, 2))
