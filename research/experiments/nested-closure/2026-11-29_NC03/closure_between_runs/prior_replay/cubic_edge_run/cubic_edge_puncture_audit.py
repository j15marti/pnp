#!/usr/bin/env python3
"""Finite audit: exact cubic one-incidence-edge puncture, two-clause
relaxation, matching-deletion tracks and cycle parity/affine closure.
Exhaustive references are used for validation, not as an all-size solver.
Requires networkx. Python 3.10+.
"""
import itertools as it
import random, json
from collections import Counter
from pathlib import Path
import networkx as nx


def rref(rows, n, order=None):
    a=[u | (b<<n) for u,b in rows]; i=0
    for c in (range(n) if order is None else order):
        j=next((j for j in range(i,len(a)) if a[j]>>c&1),None)
        if j is None: continue
        a[i],a[j]=a[j],a[i]
        for j in range(len(a)):
            if j!=i and a[j]>>c&1:a[j]^=a[i]
        i+=1
    if (1<<n) in a:return None
    return [(v&((1<<n)-1),v>>n) for v in a if v&((1<<n)-1)]


def kernel(rows,n):
    a=rref([(r,0) for r in rows],n);piv=[(r&-r).bit_length()-1 for r,b in a]
    return [(1<<i)|sum(1<<p for p,(r,_) in zip(piv,a) if r>>i&1) for i in range(n) if i not in piv]


def project(rows, C, n):
    order=[v for v in range(n) if v not in C]+list(C)
    a=rref(rows,n,order); assert a is not None
    cm=sum(1<<v for v in C)
    return [(sum(((r>>v)&1)<<j for j,v in enumerate(C)),b) for r,b in a if not(r&~cm)]


def expand_rows(rows,C):
    return [(sum(((r>>i)&1)<<v for i,v in enumerate(C)),b) for r,b in rows]


def dp_cycle(L, rows, stats):
    """Independent set in a cyclic order satisfying explicit XOR equations."""
    a=rref(rows,L)
    if a is None:return None
    # Audit also small enough to check exact result exhaustively; a real solver
    # may decline when rank exceeds a fixed logarithmic cap.
    s=sum(b<<j for j,(_,b) in enumerate(a));col=[sum(((r>>i)&1)<<j for j,(r,b) in enumerate(a)) for i in range(L)]
    ans=None
    for f in (0,1):
        D={(f*col[0],f):f}
        for i in range(1,L):
            E={}
            for (h,last),w in D.items():
                for v in (0,1):
                    if last and v:continue
                    E[(h^(col[i] if v else 0),v)]=w|(v<<i)
            D=E;stats['dp_states']+=len(D)
        for last in (0,1):
            if not(f and last) and (s,last) in D:ans=D[s,last];break
        if ans is not None:break
    ref=next((x for x in range(1<<L) if all(not(x>>i&1 and x>>((i+1)%L)&1) for i in range(L)) and all((x&r).bit_count()%2==b for r,b in rows)),None)
    assert (ans is None)==(ref is None)
    if ans is not None:assert all(not(ans>>i&1 and ans>>((i+1)%L)&1) for i in range(L)) and all((ans&r).bit_count()%2==b for r,b in rows)
    stats['dp_calls']+=1
    return ans


def local_hull(L,rows,stats):
    w=dp_cycle(L,rows,stats)
    if w is None:return None
    D=[]
    while True:
        K=kernel(D,L)
        for h in K:
            b=(w&h).bit_count()%2
            w1=dp_cycle(L,rows+[(h,1-b)],stats)
            if w1 is not None:
                D.append(w^w1);break
        else:
            return [(h,(w&h).bit_count()%2) for h in K]


def get_matchings(H,n):
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+j) for j,C in enumerate(H) for v in C)
    seen=set(); out=[]
    for j,C in enumerate(H):
        for v in C:
            Q=G.copy();Q.remove_nodes_from([v,n+j]);m=nx.algorithms.bipartite.maximum_matching(Q,top_nodes=set(range(n))-{v})
            assert len(m)==2*(n-1)
            M=tuple(v if j==k else m[n+k] for k in range(n))
            if M not in seen:seen.add(M);out.append(M)
    return out


def cycles(H,M,n):
    G=nx.MultiGraph();G.add_nodes_from(range(n))
    for C,v in zip(H,M):
        a,b=[i for i in C if i!=v];G.add_edge(a,b)
    assert all(d==2 for _,d in G.degree())
    out=[]
    for comp in nx.connected_components(G):
        start=min(comp);order=[start];prev=None;cur=start
        while True:
            candidates=sorted(v for v in G[cur] if v!=prev and v not in order)
            if not candidates:break
            nxt=candidates[0];order.append(nxt);prev,cur=cur,nxt
        assert len(order)==len(comp) and G.has_edge(order[-1],order[0]);out.append(tuple(order))
    return out


def closure(H,MS,n,stats):
    rows=rref([(sum(1<<v for v in C),1) for C in H],n);assert rows is not None
    init=len(rows);passes=0
    CC=[C for M in MS for C in cycles(H,M,n)];CC=list(dict.fromkeys(CC))
    while True:
        old=len(rows);passes+=1
        for C in CC:
            h=local_hull(len(C),project(rows,C,n),stats)
            if h is None:return None,passes
            rows=rref(rows+expand_rows(h,C),n)
            if rows is None:return None,passes
        if len(rows)==old:return rows,passes


def basis3(H,order,n):
    piv={};I=[]
    for j in order:
        a=[int(i in H[j]) for i in range(n)]+[1]
        for i,b in sorted(piv.items()):
            t=a[i]
            if t:a=[(v-t*w)%3 for v,w in zip(a,b)]
        i=next((i for i,v in enumerate(a) if v),None)
        if i is not None:
            piv[i]=[(a[i]*v)%3 for v in a];I.append(j)
    return tuple(sorted(I))


def high_degree_matching(H,I,n,cap,stats):
    # All high-degree variables are branched on; degree <=2 residual is matching.
    degree=Counter(v for i in I for v in H[i]);high=[v for v in range(n) if degree[v]>2]
    if len(high)>cap:return 'decline',None
    for bits in range(1<<len(high)):
        selected={v for j,v in enumerate(high) if bits>>j&1}
        counts={i:len(selected.intersection(H[i])) for i in I}
        if any(v>1 for v in counts.values()):continue
        active={i for i in I if counts[i]==0}; forbidden=set(high)
        for i in I:
            if counts[i]:forbidden.update(H[i])
        avail=set(range(n))-forbidden
        G=nx.Graph();G.add_nodes_from(active);emap={}
        for v in avail:
            inc=[i for i in active if v in H[i]]
            if not inc:continue
            assert len(inc)<=2
            a=inc[0];b=inc[1] if len(inc)==2 else n+v
            G.add_edge(a,b,weight=len(inc));emap[frozenset([a,b])]=v
        M=nx.max_weight_matching(G,weight='weight');stats['matching_branch_calls']+=1
        if active<=set(it.chain.from_iterable(M)):
            x=sum(1<<v for v in selected.union(emap[frozenset(e)] for e in M))
            assert all(sum(x>>v&1 for v in H[i])==1 for i in I)
            return 'SAT',x
    return 'UNSAT',None


def audit_graph(H,n,stats):
    ALL=(1<<(1<<n))-1
    T=[];P=[];B=[];XOR=[]
    for C in H:
        masks=[0,0,0];p=0;b=0;xor=0
        for x in range(1<<n):
            w=sum(x>>i&1 for i in C);v=1<<x
            if w==1:p|=v
            if w<=1:b|=v
            if w%2:xor|=v
            for j,u in enumerate(C):
                if w-(x>>u&1)<=1:masks[j]|=v
        T.append(p);B.append(b);P.append(masks);XOR.append(xor)
    def inter(rows):
        v=ALL
        for x in rows:v&=x
        return v
    ref=inter(T);stats['instances']+=1;stats['SAT']+=bool(ref)
    for i,C in enumerate(H):
        other=inter(T[:i]+T[i+1:]);assert other==ref;stats['whole_clause_punctures']+=1
        for p in P[i]:assert other&p==ref;stats['single_edge_tracks']+=1
    for i,j in it.combinations(range(n),2):
        other=inter(T[k] for k in range(n) if k not in (i,j))
        assert other&B[i]&B[j]==ref;stats['two_clause_weakening_tracks']+=1
        for p,q in it.product(P[i],P[j]):
            val=other&p&q
            assert ref&~val==0
            stats['two_edge_tracks']+=1
            if val!=ref:stats['two_edge_tracks_with_spurious_models']+=1
    bases={basis3(H,list(range(j,n))+list(range(j)),n) for j in range(n)}
    for I in bases:
        assert inter(T[i] for i in I)==ref
        stats['ternary_basis_tracks']+=1
    def high_count(I):
        d=Counter(v for i in I for v in H[i]);return sum(d[v]>2 for v in range(n))
    I=min(bases,key=lambda I:(high_count(I),I));h=high_count(I)
    status,x=high_degree_matching(H,I,n,4,stats)
    if status!='decline':
        assert (status=='SAT')==bool(ref)
        if x is not None:assert ref>>x&1
        stats['basis_matching_terminals']+=1
        stats['basis_matching_SAT']+=status=='SAT'
        stats['basis_matching_UNSAT']+=status=='UNSAT'
    stats['min_high_degree_variables_total']+=h
    stats['min_high_degree_variables_zero']+=h==0
    MS=get_matchings(H,n);stats['matching_tracks']+=len(MS)
    affine=inter(XOR)
    for M in MS:
        val=affine
        for i,v in enumerate(M):val&=P[i][H[i].index(v)]
        assert val==ref
    A,p=closure(H,MS[:1],n,stats);B0,q=closure(H,MS,n,stats)
    init=len(rref([(sum(1<<v for v in C),1) for C in H],n));ranka=n+1 if A is None else len(A);rankb=n+1 if B0 is None else len(B0)
    assert rankb>=ranka
    if rankb>ranka:stats['portfolio_improves_first_matching']+=1
    if B0 is None:assert ref==0;stats['closure_refutations']+=1
    else:
        for x in range(1<<n):
            if ref>>x&1:assert all((r&x).bit_count()%2==b for r,b in B0)
        stats['portfolio_rank_gain']+=rankb-init
        if rankb==n:
            stats['full_rank_terminals']+=1
            x=next(x for x in range(1<<n) if all((r&x).bit_count()%2==b for r,b in B0))
            if ref>>x&1:stats['full_rank_verified_SAT']+=1
    return dict(n=n,clauses=H,models=ref.bit_count(),matching_tracks=len(MS),ternary_basis_tracks=len(bases),ternary_basis_rank=len(I),min_high_degree_variables=h,basis_matching_status=status,initial_rank=init,single_matching_rank=ranka,portfolio_rank=rankb,rounds=q)


def main():
    rng=random.Random(20261125);stats=Counter();examples=[]
    for n in (6,12):
        G=nx.circular_ladder_graph(n);co=nx.bipartite.color(G);X=sorted(v for v in G if co[v]==0);C=sorted(v for v in G if co[v]==1);idx={v:i for i,v in enumerate(X)}
        for k in range(300):
            a,b=rng.sample(X,2);c=rng.choice(list(G[a]));d=rng.choice(list(G[b]))
            if c!=d and not G.has_edge(a,d) and not G.has_edge(b,c):
                G.remove_edges_from([(a,c),(b,d)]);G.add_edges_from([(a,d),(b,c)])
                if not nx.is_connected(G) or not nx.check_planarity(G)[0]:G.remove_edges_from([(a,d),(b,c)]);G.add_edges_from([(a,c),(b,d)])
            if k%15==0:
                H=[tuple(sorted(idx[v] for v in G[c])) for c in C]
                examples.append(audit_graph(H,n,stats))
    # Independently checked planar cubic UNSAT control with n divisible by 3.
    H=[[0,5,6],[7,10,11],[1,8,9],[2,7,9],[3,7,10],[0,6,10],[1,3,11],[1,2,8],[2,8,9],[3,4,11],[0,4,5],[4,5,6]]
    G=nx.Graph();G.add_edges_from((v,12+j) for j,C in enumerate(H) for v in C)
    assert nx.check_planarity(G)[0] and nx.is_connected(G) and all(d==3 for _,d in G.degree())
    case=audit_graph(H,12,stats);assert case['models']==0;examples.append(case)
    result=dict(checks=dict(stats),cases=examples)
    path=Path(__file__).with_name('cubic_edge_puncture_results.json');path.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(stats,indent=2))
if __name__=='__main__':main()
