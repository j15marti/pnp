import itertools, random
import networkx as nx

def rank(rows):
    d={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j in d: x^=d[j]
            else: d[j]=x;break
    return len(d)

def base(l):
    G=nx.Graph(); dirs=[(-1,0),(0,1),(1,0),(0,-1)]
    for t,i,j in itertools.product(range(2),range(l),range(l)):
        for p,(di,dj) in enumerate(dirs):
            u=(t,i,j,p);G.add_edge(u,(t,i,j,(p+1)%4))
            ii,jj=i+di,j+dj
            if 0<=ii<l and 0<=jj<l:G.add_edge(u,(t,ii,jj,(p+2)%4))
            else:G.add_edge(u,(1-t,i,j,p))
    return G

def expand(G):
    colors=nx.bipartite.color(G); left=sorted(v for v in G if colors[v]==0); right=sorted(v for v in G if colors[v]==1)
    clauses=[]; ports={}; port_ids={}
    for a,v in enumerate(left):
        for i in range(1,6):clauses.append(tuple(6*a+(i+j)%6 for j in [-1,0,1]))
        for j,u in enumerate(sorted(G[v])):
            ports[v,u]=6*a+[5,0,1][j]
        for i in range(6):port_ids[6*a+i]=tuple(sorted((v,sorted(G[v])[[1,2,0][i%3]])))
    old=[]
    for u in right:
        old.append(len(clauses));clauses.append(tuple(ports[v,u] for v in sorted(G[u])))
    return left,right,clauses,ports,old

def qrank(rows,n,ids):
    return rank(rows+[1<<i for i in ids])-rank(rows)

def run():
    par=[]; exact=[]
    for x in itertools.product(range(2),repeat=6):
        counts=[sum(x[(i+j)%6] for j in [-1,0,1]) for i in range(1,6)]
        if all(c%2==1 for c in counts):par.append(x)
        if all(c==1 for c in counts):exact.append(x)
    assert len(par)==4 and len(exact)==3
    assert all(x[:3]==x[3:] for x in par)
    assert {tuple(x[i] for i in [5,0,1]) for x in par}=={(1,0,0),(0,1,0),(0,0,1),(1,1,1)}
    assert {tuple(x[i] for i in [5,0,1]) for x in exact}=={(1,0,0),(0,1,0),(0,0,1)}
    print('gadget: 64 assignments, parity 4, exact 3')
    rng=random.Random(42); checks=0
    for l in range(2,6):
        G=base(l); assert nx.is_bipartite(G) and nx.check_planarity(G)[0] and nx.edge_connectivity(G)==3
        assert all(d==3 for _,d in G.degree())
        left,right,cs,ports,old=expand(G); n=6*len(left)
        assert len(cs)==n
        H=nx.Graph(); H.add_nodes_from(('v',i) for i in range(n));H.add_edges_from((('c',j),('v',i)) for j,c in enumerate(cs) for i in c)
        assert nx.check_planarity(H)[0] and nx.is_connected(H) and all(d==3 for _,d in H.degree())
        rows=[sum(1<<i for i in c) for c in cs]; rk=rank(rows)
        es=sorted(tuple(sorted(e)) for e in G.edges()); eid={e:i for i,e in enumerate(es)}
        inc=[sum(1<<eid[tuple(sorted((u,v)))] for v in G[u]) for u in G]
        assert n-rk==len(es)-len(G)+1
        # quotient equality via row membership, all variables grouped into 2 copies
        # compute canonical reduction of unit vectors
        basis={}
        for row in rows:
            while row:
                p=row.bit_length()-1
                if p in basis:row^=basis[p]
                else:basis[p]=row;break
        def rem(x):
            for p in sorted(basis,reverse=True):
                if x>>p&1:x^=basis[p]
            return x
        ids=[rem(1<<i) for i in range(n)]
        assert len(set(ids))==len(es) and 0 not in ids
        dedup={tuple(sorted(ids[i] for i in c)) for c in cs}
        assert len(dedup)==len(G)
        assert all(sum(v in c for c in dedup)==2 for v in set(ids))
        matching=nx.algorithms.bipartite.maximum_matching(G,top_nodes=set(left)); assert len(matching)==len(G)
        x=[0]*n
        for a,v in enumerate(left):
            p=ports[v,matching[v]];x[p]=x[6*a+((p-6*a+3)%6)]=1
        assert all(sum(x[i] for i in c)==1 for c in cs)
        for z in range(20):
            a=set(rng.sample(right,rng.randrange(1,len(right))))
            e1={eid[tuple(sorted((u,v)))] for u in a for v in G[u]}; e2=set(range(len(es)))-e1
            p1={ports[v,u] for u in a for v in G[u]};p2=set(ports.values())-p1
            r1=qrank(rows,n,p1)+qrank(rows,n,p2)-qrank(rows,n,p1|p2)
            r2=qrank(inc,len(es),e1)+qrank(inc,len(es),e2)-qrank(inc,len(es),e1|e2)
            # graphic matroid connectivity via incidence column restriction
            mask=sum(1<<i for i in e1);allmask=(1<<len(es))-1
            r3=rank([r&mask for r in inc])+rank([r&(allmask^mask) for r in inc])-rank(inc)
            assert r1==r2==r3;checks+=1
        print(f'l={l}: base vertices={len(G)}, expanded variables={n}, parity nullity={n-rk}, distinct triples={len(dedup)}')
    print('cut rank comparisons:',checks,'discrepancies: 0')
if __name__=='__main__':run()
