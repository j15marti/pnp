from itertools import product, combinations
from fractions import Fraction as F
import random
import networkx as nx

S=list(product((-1,1),repeat=4))
RIM=[(0,1),(1,2),(2,3),(0,3)]
PAIRS=list(combinations(range(4),2))
def coeff(E,inds):
    return sum(E[s]*prod(s[i] for i in inds) for s in S)/16

def prod(xs):
    r=1
    for x in xs:r*=x
    return r

def wheel(E):
    A,B,K=coeff(E,(0,2)),coeff(E,(1,3)),coeff(E,(0,1,2,3))
    assert K==(abs(A+B)-abs(A-B))/2
    a,b=abs(A),abs(B); t=min(a,b)
    u,v=a+t,b+t
    weights=[u,v,u,v]
    if A>0: weights[0]*=-1
    if B>0: weights[1]*=-1
    star={s:-abs(sum(w*x for w,x in zip(weights,s))) for s in S}
    diff={s:E[s]-star[s] for s in S}
    c=coeff(diff,()); rim={ij:coeff(diff,ij) for ij in RIM}
    for s in S:
        assert E[s]==star[s]+c+sum(w*s[i]*s[j] for (i,j),w in rim.items())
    return weights,c,rim

def energy(G):
    n=len(G); E={s:None for s in S}
    for s in S:
        E[s]=min(sum(F(w['weight'])*z[i]*z[j] for i,j,w in G.edges(data=True)) for r in product((-1,1),repeat=n-4) for z in [s+r])
    return E

def main():
    rng=random.Random(11203); planar=0; tables=0; cuts=0
    # Disk triangulations by recursive insertion inside triangular faces, then random edge removal.
    for trial in range(300):
        G=nx.Graph();G.add_edges_from(RIM+[(0,2)])
        faces=[(0,1,2),(0,2,3)]
        for j in range(4,4+rng.randrange(7)):
            a,b,c=faces.pop(rng.randrange(len(faces)))
            G.add_edges_from([(j,a),(j,b),(j,c)])
            faces.extend([(j,a,b),(j,b,c),(j,c,a)])
        for i,j in list(G.edges):
            if rng.random()<.2: G.remove_edge(i,j)
            else:G[i][j]['weight']=rng.randint(-5,5)
        E=energy(G);wheel(E);planar+=1
    for A,B in product(range(-5,6),repeat=2):
        A,B=F(A,3),F(B,5);K=(abs(A+B)-abs(A-B))/2
        rim={ij:F(rng.randrange(-10,11),7) for ij in RIM}
        E={s:F(2,9)+A*s[0]*s[2]+B*s[1]*s[3]+K*prod(s)+sum(w*s[i]*s[j] for (i,j),w in rim.items()) for s in S}
        wheel(E);tables+=1
    # Faithful positive source: one clause per pair, third is midpoint modulo prime 11.
    p=11;g=p;G=nx.Graph();G.add_nodes_from(range(p+1));seen=set()
    for a,b in combinations(range(p),2):
        c=((a+b)*pow(2,-1,p))%p;tr=tuple(sorted([a,b,c]));assert tr not in seen;seen.add(tr)
        u=len(G);G.add_edges_from([(a,b),(a,u),(b,u),(u,c),(u,g),(c,g)])
    assert len(seen)==55
    # All <=4 vertex cuts, including auxiliaries. Avoid exhaustive O(67^4) scans:
    # it suffices to inspect cuts in core; removing auxiliaries cannot disconnect core or surviving aux.
    for k in range(5):
        for cut in combinations(range(p+1),k):
            H=G.copy();H.remove_nodes_from(cut);sizes=sorted(map(len,nx.connected_components(H)))
            assert len(sizes)<=2 and (len(sizes)==1 or sizes[0]==1)
            assert sizes[-1]>=p+1-k;cuts+=1
    print(dict(disk_graphs=planar,synthetic_rational_tables=tables,core_cut_checks=cuts,discrepancies=0))
if __name__=='__main__':main()
