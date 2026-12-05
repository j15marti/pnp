import random,itertools,networkx as nx
from collections import Counter,defaultdict
from hashlib import sha256

def bits(n): return itertools.product((0,1), repeat=n)
def valid(F,x): return all(sum(x[v] for v in c)==1 for c in F)
def rank(rows):
    B={}
    for x in rows:
        while x:
            i=x.bit_length()-1
            if i in B:x^=B[i]
            else:B[i]=x;break
    return len(B)
def components(F,n):
    occ=defaultdict(list)
    for i,c in enumerate(F):
        for v in c:occ[v].append(i)
    H={v for v in occ if len(occ[v])>=3}
    g=nx.Graph();g.add_nodes_from(range(len(F)))
    for v,ids in occ.items():
        if v not in H and len(ids)==2:g.add_edge(*ids)
    return H, [sorted(c) for c in nx.connected_components(g)]
def match(F,ids,H,h):
    occ=defaultdict(list);active=set();blocked=set()
    for i in ids:
        s=sum(h[v] for v in F[i] if v in H)
        if s>1:return False
        if s==0:active.add(i)
        for v in F[i]:
            if v not in H:
                occ[v].append(i)
                if s:blocked.add(v)
    g=nx.Graph();g.add_nodes_from(active);optional=[]
    for v,vs in occ.items():
        if v in blocked:continue
        if len(vs)==2:g.add_edge(*vs)
        elif len(vs)==1:
            u=('o',v);optional.append(u);g.add_edge(vs[0],u)
    if len(g)%2:optional.append(('dummy',0));g.add_node(optional[-1])
    g.add_edges_from(itertools.combinations(optional,2))
    return 2*len(nx.max_weight_matching(g,maxcardinality=True))==len(g)
def majority_closed(R):
    return all(tuple(int(a+b+c>=2) for a,b,c in zip(x,y,z)) in R for x,y,z in itertools.product(R,repeat=3))
def two_projection(R,l):
    if not R:return set()
    singles=[{x[i] for x in R} for i in range(l)]
    pairs={(i,j):{(x[i],x[j]) for x in R} for i in range(l) for j in range(i+1,l)}
    return {x for x in bits(l) if all(x[i] in singles[i] for i in range(l)) and all((x[i],x[j]) in P for (i,j),P in pairs.items())}
def check(F,n):
    H,cs=components(F,n);hs=sorted(H)
    allx=list(bits(n));par=[x for x in allx if all(sum(x[v] for v in c)%2==1 for c in F)]
    sat=any(valid(F,x) for x in allx)
    if not par:
        assert not sat;return (0,0,0,0,0,0,1)
    rel=[];checks=0;yes=0;non=0;compressed=0
    for ids in cs:
        hh=sorted({v for i in ids for v in F[i]} & H)
        L=sorted({v for i in ids for v in F[i]}-H)
        allowed={tuple(x[v] for v in hh) for x in par}
        assert len(allowed)==2**rank([sum((b^a)<<i for i,(a,b) in enumerate(zip(next(iter(allowed)),y))) for y in allowed])
        compressed+=len(allowed)<2**len(hh)
        R=set()
        for p in allowed:
            h=dict(zip(hh,p));got=match(F,ids,H,h)
            exp=any(all(sum((h|dict(zip(L,z)))[v] for v in F[i])==1 for i in ids) for z in bits(len(L)))
            assert got==exp,(F,ids,p)
            checks+=1
            if got:R.add(p)
        maj=majority_closed(R);assert maj==(two_projection(R,len(hh))==R)
        yes+=maj;non+=not maj;rel.append((hh,R))
    # No explicit global affine constraint in the join.
    got=any(all(tuple(dict(zip(hs,p))[v] for v in hh) in R for hh,R in rel) for p in bits(len(hs)))
    assert got==sat,(F,rel)
    return checks,len(cs),yes,non,compressed,int(sat),0

def main():
    r=random.Random(20261204);tot=[0]*7
    for i in range(650):
        n=r.randrange(3,10);F=[tuple(sorted(r.sample(range(n),r.randrange(1,min(3,n)+1)))) for _ in range(r.randrange(1,13))]
        # Some instances are planted, others arbitrary.
        if i%3==0:
            x=[r.randrange(2) for _ in range(n)];F=[c for c in F if sum(x[v] for v in c)==1]
        for j,v in enumerate(check(F,n)):tot[j]+=v
    print('random_instances=650 candidate_match_checks, components, majority_yes, majority_no, compressed_components, satisfiable, parity_inconsistent=',tot)
    # connected planar residual controls: hub variables on a cycle, one private leaf per clause,
    # add a third incidence via a second clause on every other edge (distinct private variable).
    # simpler cubic hub graphs: prism on even cycle, one leaf per edge.
    for n in [4,6,8,12]:
        G=nx.circular_ladder_graph(n);edges=list(G.edges());H=len(G)
        F=[(u,v,H+i) for i,(u,v) in enumerate(edges)]
        assert nx.check_planarity(G)[0] and nx.is_connected(G)
        assert all(d==3 for _,d in G.degree())
        HH,cs=components(F,H+len(edges));assert len(HH)==H and len(cs)==len(edges)
        for ids in cs:
            u,v,_=F[ids[0]]
            R={p for p in bits(2) if match(F,ids,HH,dict(zip((u,v),p)))}
            assert R=={(0,0),(1,0),(0,1)} and majority_closed(R)
        print('planar_residual_control',H,len(edges),'hub_rank',H,'local_rank',2)
    print('zero discrepancies')
if __name__=='__main__':main()
