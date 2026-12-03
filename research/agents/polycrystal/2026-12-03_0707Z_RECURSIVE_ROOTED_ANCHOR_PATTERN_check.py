"""Exact integer matching and exhaustive checks of boundary-universal rooted patterns.
Python 3 + NetworkX. No SAT oracle. Seed 20261203.
"""
import itertools as it
import random
from collections import defaultdict
import networkx as nx

def key(u,v): return tuple(sorted((u,v)))
def val(J,s): return sum(w*s[u]*s[v] for (u,v),w in J.items())
def assignments(vertices):
    vertices=tuple(vertices)
    for bits in it.product((-1,1),repeat=len(vertices)):
        yield dict(zip(vertices,bits))

def planar_min(vertices,J):
    G=nx.Graph(); G.add_nodes_from(vertices)
    G.add_edges_from(e for e,w in J.items() if w)
    answer=0; spins={}
    for comp in nx.connected_components(G):
        H=G.subgraph(comp); root=min(comp)
        if len(comp)==1:
            spins[root]=1; continue
        ok,P=nx.check_planarity(H); assert ok
        marks=set(); face_id={}; seen=set(); i=0
        for u,v in P.edges():
            if (u,v) in seen: continue
            walk=P.traverse_face(u,v,seen)
            edges=list(zip(walk,walk[1:]+walk[:1]))
            for edge in edges: face_id[edge]=i
            if sum(J[key(*edge)]>0 for edge in edges)%2: marks.add(i)
            i+=1
        D=nx.Graph(); D.add_nodes_from(range(i))
        for u,v in H.edges():
            a,b=face_id[u,v],face_id[v,u]; e=key(u,v); w=2*abs(J[e])
            if a!=b and (not D.has_edge(a,b) or w<D[a][b]['weight']):
                D.add_edge(a,b,weight=w,primal=e)
        K=nx.Graph(); K.add_nodes_from(marks); paths={}
        for a,b in it.combinations(sorted(marks),2):
            p=nx.shortest_path(D,a,b,weight='weight'); paths[a,b]=p
            K.add_edge(a,b,weight=nx.path_weight(D,p,'weight'))
        mat=nx.min_weight_matching(K); assert 2*len(mat)==len(marks)
        bad=set()
        for a,b in mat:
            p=paths[key(a,b)]
            for i,j in zip(p,p[1:]): bad.symmetric_difference_update([D[i][j]['primal']])
        cost=-sum(abs(J[key(u,v)]) for u,v in H.edges())+sum(2*abs(J[e]) for e in bad)
        stack=[root]; spins[root]=1
        while stack:
            u=stack.pop()
            for v in H[u]:
                e=key(u,v); s=spins[u]*(-1 if J[e]>0 else 1)*(-1 if e in bad else 1)
                if v in spins: assert spins[v]==s
                else: spins[v]=s; stack.append(v)
        answer+=cost
    assert val(J,spins)==answer
    return answer,spins

def map_contract(I,B,a,J):
    I=set(I); B=set(B); assert set(a)==I and set(a.values())<=B and not I&B
    p={}
    for r in B:
        group={i for i in I if a[i]==r}
        core={e:w for e,w in J.items() if set(e)<=group|{r}}
        _,z=planar_min(group|{r},core)
        p.update({i:z[i]*z[r] for i in group})
    C=0; target=defaultdict(int)
    for (u,v),w in J.items():
        i,j=a.get(u,u),a.get(v,v); w*=p.get(u,1)*p.get(v,1)
        if i==j: C+=w
        else: target[key(i,j)]+=w
    gap=defaultdict(int,J)
    for e,w in target.items(): gap[e]-=w
    G=nx.Graph();G.add_nodes_from(I|B);G.add_edges_from(e for e,w in gap.items() if w)
    if not nx.check_planarity(G)[0]: return None
    gmin,_=planar_min(I|B,gap)
    return p,C,dict(target),gmin-C

def check_map(I,B,a,J):
    result=map_contract(I,B,a,J)
    if result is None:return None,0
    p,C,target,gap=result
    exact_gap=0; common=None; comparisons=0; r=B[0]
    for x in assignments(sorted(set(B)-{r})):
        x[r]=1
        energies={tuple(y[i]*x[a[i]] for i in I):val(J,x|y) for y in assignments(I)}
        m=min(energies.values()); opts={y for y,e in energies.items() if e==m}
        common=opts if common is None else common&opts
        lifted=C+val(target,x); assert lifted==energies[tuple(p[i] for i in I)]
        exact_gap=min(exact_gap,m-lifted); comparisons+=1
    assert gap==exact_gap and (gap==0)==bool(common)
    return gap==0,comparisons

def check(I,B,r,J):
    result=check_map(I,B,{i:r for i in I},J);assert result[0] is not None
    return result

def main():
    rng=random.Random(20261203); admitted=0; checks=0; trials=0; planted=0; multi_attempts=0; multi_planar=0; multi_admitted=0; multi_checks=0; strip_admitted=0
    for j in range(240):
        b=rng.randint(3,6); n=b+1; faces=[(i,(i+1)%b,b) for i in range(b)]
        for _ in range(rng.randint(1,4)):
            a,c,d=faces.pop(rng.randrange(len(faces)))
            faces.extend([(a,c,n),(c,d,n),(d,a,n)]);n+=1
        B=list(range(b)); I=list(range(b,n)); r=rng.choice(B)
        es={key(u,v) for f in faces for u,v in zip(f,f[1:]+f[:1])}
        J={e:rng.randint(-4,4) for e in es}
        if j%3==0:
            # Plant one rigid pattern using a dominant connected tree.
            H=nx.Graph();H.add_nodes_from(I+[r]);H.add_edges_from(e for e in es if set(e)<=set(I+[r]))
            assert nx.is_connected(H)
            p={i:rng.choice((-1,1)) for i in I}|{r:1}; M=1+sum(map(abs,J.values()))
            for u,v in nx.minimum_spanning_tree(H).edges(): J[key(u,v)]=-M*p[u]*p[v]
        ok,c=check(I,B,r,J); admitted+=ok; checks+=c;trials+=1
        if j%3==0: assert ok; planted+=1
        a={i:rng.choice(B) for i in I}
        ok,c=check_map(I,B,a,J);multi_attempts+=1
        if ok is not None:multi_planar+=1;multi_admitted+=ok;multi_checks+=c
    # Connected planar strip: each interior y_i follows its independent port x_i.
    # Any anchor fails; all interior patterns vary relative to that anchor.
    counter=0
    for m in range(2,8):
        I=list(range(m,2*m));B=list(range(m)); J={(i,i+m):-10 for i in B}
        J.update({(i,i+1):1 for i in I[:-1]})
        for r in B:
            ok,c=check(I,B,r,J);assert not ok;counter+=1;checks+=c
        ok,c=check_map(I,B,{i+m:i for i in B},J);assert ok;strip_admitted+=1;multi_checks+=c
    # Faithful two-NAE identity, independently evaluated over signed literals.
    def nae(a,b,c):return int(a==b==c)
    for a,b,c in it.product((0,1),repeat=3):
        assert min(nae(a,b,u)+nae(1-u,c,0) for u in (0,1))==int(not(a or b or c))
    print(f'random_disks={trials} admitted={admitted} planted_admitted={planted} counter_anchors={counter} boundary_comparisons={checks} multi_attempts={multi_attempts} multi_planar={multi_planar} multi_admitted={multi_admitted} strip_admitted={strip_admitted} multi_boundary_comparisons={multi_checks} faithful_clause_cases=8 discrepancies=0')
if __name__=='__main__':main()
