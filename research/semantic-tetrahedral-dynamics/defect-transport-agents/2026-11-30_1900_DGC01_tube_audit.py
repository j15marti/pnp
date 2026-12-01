import networkx as nx
import json,hashlib

def tube(m):
    L=2*m+1
    G=nx.Graph()
    X=[('x',j,i) for j in range(L) for i in range(3)]
    C=[('c',j,i) for j in range(L) for i in range(3)]
    G.add_nodes_from(X+C)
    top=('top',); C.append(top)
    for j in range(L):
        for i in range(3):
            c=('c',j,i)
            G.add_edge(c,('x',j,i)); G.add_edge(c,('x',j,(i+1)%3))
            if j+1<L: G.add_edge(c,('x',j+1,i))
            else: G.add_edge(c,('p',(0,2,7)[i]))
            if j==0: G.add_edge(top,('x',j,i))
    cap=nx.circular_ladder_graph(6); cap.remove_node(1)
    cv=(0,2,4,7,9,11)
    X.extend(('p',i) for i in cv)
    C.extend(('p',i) for i in (3,5,6,8,10))
    G.add_edges_from((('p',a),('p',b)) for a,b in cap.edges)
    capcovers=[(0,9),(2,11),(4,7)]
    def capcover(i): return {('p',k) for k in capcovers[i]}
    def q(t): return {('x',j,(j+t)%3) for j in range(L)}|capcover((L+t)%3)
    P={('x',j,j%3) for j in range(m)}|{('x',j,(j+1)%3) for j in range(m+1,L)}|capcover((L+1)%3)
    return G,X,C,P,[q(t) for t in range(3)]

def exact_solutions(G,X,C):
    A={v:set(G[v]) for v in X}; rev={c:set(G[c]) for c in C}
    nodes=0; sols=[]
    def visit(U,V,S):
        nonlocal nodes
        nodes+=1
        if not U: sols.append(frozenset(S)); return
        c=min(U,key=lambda c:(len(rev[c]&V),repr(c)))
        for v in sorted(rev[c]&V,key=repr):
            bad=set().union(*(rev[k] for k in A[v]))
            visit(U-A[v],V-bad,S+[v])
    visit(set(C),set(X),[])
    return sols,nodes

def rank(rows):
    b={}
    for r in rows:
        while r:
            j=r.bit_length()-1
            if j in b:r^=b[j]
            else:b[j]=r;break
    return len(b)

def audit(m):
    G,X,C,P,qs=tube(m)
    assert set(X).isdisjoint(C) and set(X)|set(C)==set(G)
    assert nx.is_connected(G) and nx.check_planarity(G)[0] and all(d==3 for _,d in G.degree)
    assert all((a in X)!=(b in X) for a,b in G.edges)
    A={v:set(G[v]) for v in X}; C=set(C); X=set(X)
    def coverage(S): return {c:sum(v in S for v in G[c]) for c in C}
    pc=coverage(P); H={c for c,k in pc.items() if not k}; assert max(pc.values())==1 and len(H)==3
    assert all(not A[v]<=H for v in X-P)
    assert all(all(k==1 for k in coverage(Q).values()) for Q in qs)
    sol,nodes=exact_solutions(G,X,C)
    assert len(sol)==3 and all(all(sum(('x',j,i) in Q for i in range(3))==1 for j in range(2*m+1)) for Q in sol)
    vals=[]
    for Q in sol:
        R=P-Q; add=Q-P
        owns={p for p in R if any(len(A[p]&A[v])==2 for v in add)}
        assert not any(len(A[p]&A[v])==3 for p in P for v in X-P)
        o=len(R-owns); q=sum(not any(len(A[p]&A[v])==2 for p in P) for v in add)
        assert q-o==1 and o>=m-1
        E=nx.MultiGraph(); E.add_nodes_from(R|add)
        for c in C:
            p=next((v for v in G[c] if v in R),None)
            v=next((v for v in G[c] if v in add),None)
            if p is not None: assert v is not None; E.add_edge(p,v)
            elif c in H: assert v is not None; E.add_edge(v,('H',c))
        for B in nx.connected_components(E):
            db=sum(v[0]=='H' for v in B); rb=len(R&B); ab=len(add&B)
            ob=len((R-owns)&B)
            beta=E.subgraph(B).number_of_edges()-len(B)+1
            assert db%3==0 and ab-rb==db//3 and beta-(rb-ob)==ob-db//3+1
        vals.append((len(R),o,q))
    RR=sorted(v for v in X-P if all(len(A[p]&A[v])<2 for p in P))
    UU=sorted(X-set(RR))
    rk=lambda V:rank([sum(1<<i for i,v in enumerate(V) if v in G[c]) for c in C])
    nullity=len(X)-rk(sorted(X)); eff=len(RR)+rk(UU)-rk(sorted(X))
    assert nullity==eff==2
    payload=json.dumps(sorted([repr(v) for v in G])+sorted([repr(sorted([a,b],key=repr)) for a,b in G.edges]),separators=(',',':')).encode()
    return dict(m=m,n=len(X),D=len(H),solutions=len(sol),reference_nodes=nodes,min_removed=min(x[0] for x in vals),min_orphans=min(x[1] for x in vals),min_rainbows=min(x[2] for x in vals),r=len(RR),nullity=nullity,r_eff=eff,N=8*len(payload),sha256=hashlib.sha256(payload).hexdigest())

if __name__=='__main__':
    for m in [1,2,3,4,5,8,16,32,64]: print(json.dumps(audit(m)))
