#!/usr/bin/env python3
"""Exact small-instance reference for cycle-Fourier gluing, with rational planar Pfaffians.
Requires networkx. All partition arithmetic is exact. Run without arguments for tests.
"""
from collections import defaultdict
from fractions import Fraction as Q
from itertools import combinations, product
from math import prod
import random
import networkx as nx


def pfaffian(A):
    A = [[Q(a) for a in row] for row in A]
    n=len(A); p=Q(1)
    assert n%2==0
    for k in range(0,n,2):
        j=next((j for j in range(k+1,n) if A[k][j]),None)
        if j is None:return Q(0)
        if j!=k+1:
            A[j],A[k+1]=A[k+1],A[j]
            for row in A: row[j],row[k+1]=row[k+1],row[j]
            p=-p
        a=A[k][k+1]; p*=a
        for i in range(k+2,n):
            for j in range(i+1,n):
                A[i][j]-=(A[k][i]*A[k+1][j]-A[k][j]*A[k+1][i])/a
                A[j][i]=-A[i][j]
    return p


def gf2_solve(rows):
    """Solve mask dot x = bit; free coordinates zero."""
    piv={}
    for mask,b in rows:
        while mask:
            k=mask.bit_length()-1
            if k not in piv: piv[k]=(mask,b); break
            m,c=piv[k];mask^=m;b^=c
        else:
            if b:raise ValueError('inconsistent orientation')
    x=0
    for k,(m,b) in sorted(piv.items()):
        if ((m&x).bit_count()&1)!=b:x|=1<<k
    return x


def even_pfaffian(weights):
    """Even-subgraph generating polynomial at nonzero rational edge weights.
    Degree-reduce via planar tree, then convert each degree<=3 vertex to a port clique.
    The reference matching consists of all long edges. Calibrate Pfaffian sign to it.
    """
    w={tuple(sorted(e)):Q(t) for e,t in weights.items() if t}
    G=nx.Graph();G.add_edges_from(w)
    if not w:return Q(1)
    ok,emb=nx.check_planarity(G);assert ok
    # Split high-degree vertex into a path, preserving cyclic order of ports.
    port={}; edges=[]; nextnode=0
    for v in G:
        nbr=list(emb.neighbors_cw_order(v));d=len(nbr);h=max(1,d-2)
        nodes=list(range(nextnode,nextnode+h));nextnode+=h
        edges.extend((a,b,Q(1)) for a,b in zip(nodes,nodes[1:]))
        for i,u in enumerate(nbr):
            j=0 if h==1 else max(0,min(h-1,i-1))
            port[v,u]=nodes[j]
    for (u,v),t in w.items():edges.append((port[u,v],port[v,u],t))
    D=nx.Graph(); incidence=defaultdict(list);long=[]
    for i,(u,v,t) in enumerate(edges):
        a,b=2*i,2*i+1
        D.add_edge(a,b,weight=1/t);long.append((a,b))
        incidence[u].append(a);incidence[v].append(b)
    for ports in incidence.values():
        assert len(ports)<=3
        for a,b in combinations(ports,2):D.add_edge(a,b,weight=Q(1))
    E=sorted(tuple(sorted(e)) for e in D.edges());idx={e:i for i,e in enumerate(E)}
    equations=[]
    for comp in nx.connected_components(D):
        ok,emb=nx.check_planarity(D.subgraph(comp));assert ok
        faces=[];seen=set()
        for a in emb:
            for b in emb.neighbors_cw_order(a):
                if (a,b) not in seen:faces.append(emb.traverse_face(a,b,seen))
        # Any face can be chosen outer on the sphere; all other faces clockwise odd.
        for face in faces[1:]:
            mask=0;rhs=1
            for a,b in zip(face,face[1:]+face[:1]):
                mask^=1<<idx[tuple(sorted((a,b)))];rhs^=int(a>b)
            equations.append((mask,rhs))
    orient=gf2_solve(equations)
    A=[[Q(0) for _ in D] for _ in D]
    for a,b in E:
        sign=1 if (orient>>idx[a,b])&1 else -1
        A[a][b]=sign*D[a][b]['weight'];A[b][a]=-A[a][b]
    # Long weights may be negative: use orientation, not numerical edge sign.
    refsign=prod(1 if (orient>>idx[a,b])&1 else -1 for a,b in long)
    return pfaffian(A)*refsign*prod(t for _,_,t in edges)


def even_brute(w):
    result=Q(0);items=list(w.items())
    for bits in product((0,1),repeat=len(items)):
        odd=set();a=Q(1)
        for bit,((u,v),t) in zip(bits,items):
            if bit:odd.symmetric_difference_update((u,v));a*=t
        if not odd:result+=a
    return result


def signed_correlation(vertices, weights, U):
    """Unnormalized spin product under pair weights (w(+),w(-))."""
    ts={};pref=Q(2)**len(vertices)
    for e,(p,m) in weights.items():
        pref*=Q(p+m,2);t=Q(p-m,p+m)
        if t:ts[e]=t
    G=nx.Graph();G.add_nodes_from(vertices);G.add_edges_from(ts)
    J=set()
    for comp in nx.connected_components(G):
        marked=sorted(set(U)&comp)
        if len(marked)%2:return Q(0)
        for a,b in zip(marked[::2],marked[1::2]):
            path=nx.shortest_path(G,a,b)
            for u,v in zip(path,path[1:]):J.symmetric_difference_update([tuple(sorted((u,v)))])
    mult=prod(ts[e] for e in J)
    tprime={e:1/t if e in J else t for e,t in ts.items()}
    return pref*mult*even_pfaffian(tprime)


def compile_grain(tris, B, restrictions=()):
    """Retain original ports; contract only chosen local graph edges with signed equality."""
    V=sorted({abs(x) for tri in tris for x in tri}); parent={v:v for v in V};phase={v:1 for v in V}
    def root(v):
        sign=1
        while parent[v]!=v:sign*=phase[v];v=parent[v]
        return v,sign
    for u,v,s in restrictions:
        a,sa=root(u);b,sb=root(v)
        if a==b:
            if sa*sb!=s:return None
        else:parent[b]=a;phase[b]=s*sa*sb
    ports={v:root(v) for v in V};exps=defaultdict(lambda:[0,0]);constant=0
    for tri in tris:
        for u,v in combinations(tri,2):
            a,sa=ports[abs(u)];b,sb=ports[abs(v)]
            desired=-(1 if u*v>0 else -1)*sa*sb
            if a==b:constant+=int(desired==1)
            else:exps[tuple(sorted((a,b)))][int(desired==-1)]+=1
    w={e:(B**p,B**m) for e,(p,m) in exps.items()}
    return ports, sorted({r for r,_ in ports.values()}),w,B**constant


def cycle_basis_masks(grains,active=None):
    G=nx.Graph();inc=[];allvars=set()
    for i,triangles in enumerate(grains):
        G.add_node(('g',i))
        for v in sorted({abs(x) for t in triangles for x in t}):
            allvars.add(v);G.add_node(('v',v))
            if active is None or (i,v) in active:
                G.add_edge(('g',i),('v',v));inc.append((i,v))
    idx={e:i for i,e in enumerate(inc)};basis=[]
    for cyc in nx.cycle_basis(G):
        mask=0
        for a,b in zip(cyc,cyc[1:]+cyc[:1]):
            if a[0]!='g':a,b=b,a
            mask^=1<<idx[a[1],b[1]]
        basis.append(mask)
    assert len(basis)==len(inc)-len(G)+nx.number_connected_components(G)
    return inc,basis,len(allvars)


def partition(grains,B,restrictions=None,active=None,cache=True):
    if restrictions is None:restrictions=[[] for _ in grains]
    inc,basis,n=cycle_basis_masks(grains,active)
    local=[compile_grain(g,B,r) for g,r in zip(grains,restrictions)]
    if any(g is None for g in local):return 0,len(basis)
    # Cache only within this evaluation: every local restriction may alter all correlations.
    tables=[{} for _ in grains];total=Q(0)
    for bits in product((0,1),repeat=len(basis)):
        mask=0
        for bit,b in zip(bits,basis):
            if bit:mask^=b
        U=[set() for _ in grains]
        for i,(g,v) in enumerate(inc):
            if (mask>>i)&1:U[g].add(v)
        val=Q(1)
        for g,selected in enumerate(U):
            key=frozenset(selected)
            if not cache or key not in tables[g]:
                ports,verts,w,c=local[g];marked=set();phase=1
                for v in selected:
                    a,s=ports[v];phase*=s;marked.symmetric_difference_update([a])
                localval=phase*c*signed_correlation(verts,w,marked)
                if cache:tables[g][key]=localval
            else:localval=tables[g][key]
            val*=localval
            if not val:break
        total+=val
    total*=Q(2)**(n-len(inc))
    assert total.denominator==1 and total>=0
    return int(total),len(basis)


def exponent(Z,B):
    if not Z:return -1
    assert B&(B-1)==0
    return (Z.bit_length()-1)//(B.bit_length()-1)


def brute(grains,B,restrictions=None):
    V=sorted({abs(x) for g in grains for t in g for x in t});Z=0;best=None;emin=10**10
    for bits in product((-1,1),repeat=len(V)):
        a=dict(zip(V,bits))
        if restrictions and any(a[u]*a[v]!=s for R in restrictions for u,v,s in R):continue
        E=sum(len({a[abs(x)]*(1 if x>0 else -1) for x in t})==1 for g in grains for t in g)
        Z+=B**(2*(sum(map(len,grains))-E))
        if E<emin:emin=E;best=a
    return Z,emin,best


def recover(grains,B):
    R=[[] for _ in grains];Z,r=partition(grains,B,R);target=exponent(Z,B)
    assert Z>0
    for i,g in enumerate(grains):
        while True:
            local=compile_grain(g,B,R[i]);weights=local[2]
            edge=next((e for e,(p,m) in sorted(weights.items()) if p!=m),None)
            if edge is None:break
            u,v=edge # Current representatives: a genuine effective planar edge.
            R[i].append((u,v,1));z,_=partition(grains,B,R)
            if exponent(z,B)!=target:R[i][-1]=(u,v,-1)
    G=nx.Graph();V={abs(x) for g in grains for t in g for x in t};G.add_nodes_from(V)
    for rs in R:
        for u,v,s in rs:
            if G.has_edge(u,v):assert G[u][v]['s']==s
            G.add_edge(u,v,s=s)
    a={}
    for v in V:
        if v in a:continue
        a[v]=1;stack=[v]
        while stack:
            u=stack.pop()
            for w in G[u]:
                z=a[u]*G[u][w]['s']
                if w in a:assert a[w]==z
                else:a[w]=z;stack.append(w)
    E=sum(len({a[abs(x)]*(1 if x>0 else -1) for x in t})==1 for g in grains for t in g)
    assert 2*(sum(map(len,grains))-E)==target
    return E,a,r


def signed(t,rng):return tuple(v*rng.choice((-1,1)) for v in t)


def main():
    rng=random.Random(20261203)
    even_checks=0;partition_checks=0;witness_checks=0;max_rank=0
    graphs=[nx.path_graph(5),nx.cycle_graph(5),nx.complete_graph(4),nx.wheel_graph(6),nx.star_graph(6),nx.grid_2d_graph(2,3),nx.complete_bipartite_graph(2,4)]
    graphs=[nx.convert_node_labels_to_integers(g) for g in graphs]
    for g in graphs:
        for _ in range(12):
            w={tuple(sorted(e)):rng.choice([Q(-2),Q(-1,3),Q(0),Q(1),Q(3,2)]) for e in g.edges()}
            assert even_pfaffian(w)==even_brute(w);even_checks+=1
    for i in range(36):
        # Two triangles per grain share one or two vertices; planar locally, globally unrestricted.
        grains=[]
        for _ in range(rng.randint(1,3)):
            t=tuple(rng.sample(range(1,7),3));u=(t[0],*rng.sample([v for v in range(1,7) if v!=t[0]],2))
            grains.append([signed(t,rng),signed(u,rng)])
        n=len({abs(x) for g in grains for t in g for x in t});B=1<<(n+1)
        Z,r=partition(grains,B);z,e,_=brute(grains,B);assert Z==z
        assert exponent(Z,B)==2*(sum(map(len,grains))-e)
        partition_checks+=1;max_rank=max(max_rank,r)
        if i<10:
            E,a,_=recover(grains,B);assert E==e;witness_checks+=1
    # Explicit two-grain signed NAE contradiction: each grain owns two tetrahedron faces.
    grains=[[(1,2,3),(1,-2,4)],[(1,-3,-4),(2,-3,4)]]
    B=1<<5;Z,r=partition(grains,B);z,e,_=brute(grains,B);assert Z==z and e==1
    E,a,_=recover(grains,B);assert E==1;partition_checks+=1;witness_checks+=1;max_rank=max(max_rank,r);tetra_rank=r;tetra_energy=e
    # All eight source clauses on one triple: a faithful, explicit UNSAT control.
    clauses=[tuple(v*s for v,s in zip((1,2,3),signs)) for signs in product((-1,1),repeat=3)]
    grains=[]
    for j in range(0,8,2):
        g=[]
        for i in range(j,j+2):
            a,b,c=clauses[i];u=i+5;g.extend([(a,b,u),(-u,c,4)])
        grains.append(g)
    inc,basis,n=cycle_basis_masks(grains)
    H=nx.Graph();H.add_edges_from((('g',i),('v',v)) for i,v in inc)
    forest=nx.minimum_spanning_tree(H)
    active={(a[1],b[1]) if a[0]=='g' else (b[1],a[1]) for a,b in forest.edges()}
    chords=sorted(set(inc)-active);bounds=[];B=1<<(n+len(inc)+1)
    for i in range(len(chords)+1):
        z,r=partition(grains,B,active=active|set(chords[:i]))
        assert r==i and z>0
        bounds.append(sum(map(len,grains))-exponent(z,B)//2)
    assert bounds==sorted(bounds) and bounds[0]==0 and bounds[-1]==1
    B=1<<(n+1);z,r=partition(grains,B);zb,e,_=brute(grains,B);assert z==zb and e==1
    partition_checks+=1;max_rank=max(max_rank,r)
    # Universal cycle-LP metric: all distances scaled by four.
    def metric_check(clauses):
        n=max(abs(x) for c in clauses for x in c);g=n+1;V=list(range(1,n+len(clauses)+2));D={e:2 for e in combinations(V,2)}
        triangles=[]
        for i,(a,b,c) in enumerate(clauses):
            u=n+2+i;triangles.extend([(a,b,u),(-u,c,g)])
            for x,target in [(a,3),(b,3),(c,1),(g,1)]:D[tuple(sorted((abs(x),u)))]=target if x>0 else 4-target
        for a,b,c in combinations(V,3):
            p,q,r=(D[a,b],D[a,c],D[b,c]);assert p+q>=r and p+r>=q and q+r>=p and p+q+r<=8
        for t in triangles:
            ds=[D[tuple(sorted((abs(a),abs(b))))] if a*b>0 else 4-D[tuple(sorted((abs(a),abs(b))))] for a,b in combinations(t,2)]
            assert sum(ds)==8
        return len(list(combinations(V,3)))
    metric_triples=metric_check(clauses)
    for i in range(40):metric_triples+=metric_check([signed(tuple(rng.sample(range(1,7),3)),rng) for _ in range(8)])
    print('eight-clause bounds by retained chord count:',bounds)
    print('metric triples checked:',metric_triples)
    # Check the private-u bipartite Euler lower bound on the pinned FLS-1 source if available.
    from pathlib import Path
    f=Path(__file__).with_name('linear_cnf_81_seed1.cnf')
    if f.exists():
        cnf=[tuple(map(int,line.split()[:-1])) for line in f.read_text().splitlines() if line and line[0] not in 'cp']
        n=len({abs(x) for c in cnf for x in c});m=len(cnf)
        assert all(len(c)==len(set(map(abs,c)))==3 for c in cnf)
        print('FLS-1 private-spoke genus floor:',max(0,(m-n+2)//2))
    print(dict(even_pfaffian_checks=even_checks,partition_checks=partition_checks,witness_checks=witness_checks,max_rank=max_rank,tetrahedron_rank=tetra_rank,tetrahedron_energy=tetra_energy,failures=0))

if __name__=='__main__':main()
