import itertools as it
import random
from collections import defaultdict
import networkx as nx


def actions(F, w, p, prices=None):
    prices = prices or {}
    occ = defaultdict(list)
    for i, C in enumerate(F):
        for l in C:
            if abs(l) not in p or p[abs(l)] == (l > 0):
                occ[l].append(i)
    G = nx.Graph()
    G.add_nodes_from(('c', i) for i in range(len(F)))
    def edge(a, b, l, ids):
        z = sum(w[i] for i in ids) - prices.get(abs(l),0)
        if not G.has_edge(a, b) or z > G[a][b]['weight']:
            G.add_edge(a, b, weight=z, lit=l, ids=ids)
    for l, ids in sorted(occ.items()):
        assert len(ids) <= 2
        for i in ids:
            edge(('v', abs(l)), ('c', i), l, (i,))
        if len(ids) == 2:
            i, j = ids
            edge(('c', i), ('c', j), l, (i, j))
    return G


def energy(F, w, a):
    return sum(z for C, z in zip(F,w) if not any(a.get(abs(l), False)==(l>0) for l in C))


def bound(F,w,p):
    G=actions(F,w,p)
    M=nx.max_weight_matching(G,weight='weight')
    signs=defaultdict(set); val=0
    for a,b in M:
        e=G[a][b]; l=e['lit']; signs[abs(l)].add(l>0); val+=e['weight']
    conflicts=sorted(v for v,S in signs.items() if len(S)>1)
    a=dict(p)
    a.update({v:next(iter(S)) for v,S in signs.items() if len(S)==1})
    return sum(w)-val,conflicts,a


def price_bound(F,w,p,prices):
    assert all(v>=0 for v in prices.values())
    G=actions(F,w,p,prices)
    M=nx.max_weight_matching(G,weight='weight')
    return sum(w)-sum(prices.values())-sum(G[a][b]['weight'] for a,b in M)


def unsat_cover(F,w):
    # Complete binary branch cover; no incumbent required.
    def visit(p):
        lo,conf,a=bound(F,w,p)
        if lo>0: return ('leaf',lo)
        if not conf: raise ValueError('zero-energy witness, not UNSAT')
        v=conf[0]; assert v not in p
        return ('split',v,visit({**p,v:False}),visit({**p,v:True}))
    return visit({})


def replay_cover(F,w,tree,p=None):
    p={} if p is None else p
    if tree[0]=='leaf':
        lo,_,_=bound(F,w,p); assert lo==tree[1] and lo>0
        return 1,1,len(p),lo
    _,v,L,R=tree; assert v not in p
    a=replay_cover(F,w,L,{**p,v:False});b=replay_cover(F,w,R,{**p,v:True})
    return 1+a[0]+b[0],a[1]+b[1],max(a[2],b[2]),min(a[3],b[3])

def solve(F,w,decision=False):
    best=sum(w); witness={}; nodes=0; leaves=0; depth=0
    def visit(p):
        nonlocal best,witness,nodes,leaves,depth
        nodes+=1; depth=max(depth,len(p))
        lo,conf,a=bound(F,w,p)
        hi=energy(F,w,a)
        assert lo<=hi
        if hi<best: best,witness=hi,a
        if decision and best==0: leaves+=1; return
        if lo>=best or (decision and lo>0): leaves+=1; return
        assert conf and conf[0] not in p
        v=conf[0]
        visit({**p,v:False})
        if not(decision and best==0): visit({**p,v:True})
    visit({})
    return best,witness,nodes,leaves,depth


def brute(F,w,n):
    return min(energy(F,w,dict(enumerate(a,1))) for a in it.product((False,True),repeat=n))


def bks():
    F=[]; n=3
    for l in [(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]:
        a,b,c=n+1,n+2,n+3;n+=3
        F.extend([(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)])
    return F,n


def balanced(n,rng):
    # Uniformly shuffle signed ports, reject repeated variables in any clause.
    while True:
        a=[l for v in range(1,n+1) for l in (v,v,-v,-v)]
        rng.shuffle(a); F=[tuple(a[i:i+3]) for i in range(0,len(a),3)]
        if all(len(set(map(abs,C)))==3 for C in F): return F


def audit_fractional(F,n):
    # Keep parallel edge labels; weights are numerator 1 of 1/6.
    m=len(F); occ=defaultdict(list); E=[]
    for i,C in enumerate(F):
        for l in C: occ[l].append(i); E.append((i,m+abs(l)-1))
    assert len(occ)==2*n and all(len(a)==2 for a in occ.values())
    E.extend(tuple(a) for a in occ.values())
    deg=[0]*(m+n)
    for a,b in E: deg[a]+=1;deg[b]+=1
    assert deg==[6]*m+[4]*n
    count=0
    # Exhaust all potentially nonautomatic odd cuts: v<=2, c<=3.
    # For larger c, |3c-4v|+2v>=6; for v>=3 automatic.
    for v in range(3):
        for V in it.combinations(range(m,m+n),v):
            for c in range(4):
                if (c+v)%2==0: continue
                for C in it.combinations(range(m),c):
                    S=set(V+C);cut=sum((a in S)!=(b in S) for a,b in E)
                    assert cut+2*v>=6
                    count+=1
    return count


def main():
    rng=random.Random(20261203); F,n=bks(); w=[1]*len(F)
    r=solve(F,w); b=brute(F,w,n); assert r[0]==b==1
    print('BKS:',len(F),n,'root',bound(F,w,{})[0],'opt/nodes/leaves/depth',r[0],*r[2:],'decision',solve(F,w,True)[2:])
    print('replayed cover nodes/leaves/depth/bound',replay_cover(F,w,unsat_cover(F,w)))
    Q=[(1,), (1,2), (-1,), (-2,)];qw=[1]*4
    assert bound(Q,qw,{})[0]==0 and price_bound(Q,qw,{}, {1:1})==brute(Q,qw,2)==1
    print('price control: unpriced 0, priced 1, exact 1')
    cuts=audit_fractional(F,n); cases=0; nodes=0; unsat=0
    for n in (3,6,9):
        for _ in range(30):
            F=balanced(n,rng); w=[rng.randrange(1,12) for _ in F]
            cuts+=audit_fractional(F,n); assert bound(F,w,{})[0]==0
            r=solve(F,w); b=brute(F,w,n);assert r[0]==b and energy(F,w,r[1])==b
            cases+=1;nodes+=r[2];unsat+=b>0
    for _ in range(100):
        n=6; F=balanced(n,rng); F=[tuple(l for l in C if rng.random()<.7) for C in F if rng.random()<.9]
        w=[rng.randrange(1,12) for _ in F]; r=solve(F,w); b=brute(F,w,n)
        assert r[0]==b and energy(F,w,r[1])==b
        cases+=1;nodes+=r[2];unsat+=b>0
    print('controls',cases,'positive',unsat,'nodes',nodes,'exact odd cuts',cuts)
    # Exact weighted two-triangle adapter truth table.
    for a,b,c in it.product((0,1),repeat=3):
        def nae(*x):return int(len(set(x))==1)
        assert min(nae(a,b,u)+nae(1-u,c,0) for u in (0,1))==int(not(a or b or c))
    print('adapter checks',8)
if __name__=='__main__': main()
