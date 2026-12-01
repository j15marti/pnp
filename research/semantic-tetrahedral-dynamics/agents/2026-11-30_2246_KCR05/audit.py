"""KCR05: exact phase-defect rank and causal support audit. Python 3, numpy, networkx."""
import hashlib, json, random, itertools
import numpy as np
import networkx as nx
P_MOD=1009

def perms_matrix(p,q):
    n=len(p); A=np.eye(n,dtype=np.int64)
    for i in range(n): A[i,p[i]]+=1;A[i,q[i]]+=1
    return A

def phase_components(p,q):
    n=len(p); ip=np.argsort(p); iq=np.argsort(q); phase=[None]*n; good=0; comps=[]
    for root in range(n):
        if phase[root] is not None:continue
        phase[root]=0; stack=[root]; vertices=[]; ok=True
        while stack:
            i=stack.pop();vertices.append(i)
            for j,delta in [(p[i],1),(q[i],2),(ip[i],2),(iq[i],1)]:
                v=(phase[i]+delta)%3
                if phase[j] is None:phase[j]=v;stack.append(j)
                elif phase[j]!=v:ok=False
        good+=ok;comps.append((vertices,ok))
    return good,comps

def defect(p,q):
    n=len(p); P=np.eye(n,dtype=np.int64)[p];Q=np.eye(n,dtype=np.int64)[q]
    # Avoid dense matrix product: row permutation matrix composition.
    ip=np.argsort(p); a=ip[q]; b=q[ip]
    C=np.eye(n,dtype=np.int64)[a]-np.eye(n,dtype=np.int64)[b]
    perm=np.empty(n,dtype=int);perm[a]=b
    seen=set(); cycles=0
    for i in range(n):
        if i in seen:continue
        cycles+=1;j=i
        while j not in seen:seen.add(j);j=int(perm[j])
    return C,n-cycles

def echelon(A,aug=False):
    B=A.copy()%P_MOD; m,n=B.shape; cols=n-aug;r=0;piv=[]
    for j in range(cols):
        c=np.flatnonzero(B[r:,j])
        if not len(c):continue
        k=r+int(c[0]);B[[r,k]]=B[[k,r]];B[r,j:]=(B[r,j:]*pow(int(B[r,j]),-1,P_MOD))%P_MOD
        inds=np.flatnonzero(B[r+1:,j])+r+1
        if len(inds):B[inds,j:]=(B[inds,j:]-B[inds,j,None]*B[r,j:])%P_MOD
        piv.append(j);r+=1
        if r==m:break
    return B,piv

def solve(A):
    n=len(A);B,piv=echelon(np.column_stack([A,np.ones(n,dtype=np.int64)]),True)
    free=sorted(set(range(n))-set(piv));sol=[]
    assert not np.any(B[len(piv):,-1]) # 1/3 is a solution over GF(1009)
    for values in itertools.product((0,1),repeat=len(free)):
        x=np.zeros(n,dtype=np.int64);x[free]=values
        for i,j in reversed(list(enumerate(piv))):x[j]=(B[i,-1]-B[i,j+1:n]@x[j+1:])%P_MOD
        if np.all(x<=1):
            assert np.all(A@x==1);sol.append(tuple(map(int,x)))
    return sol,len(free)

def game_trie(solutions,order,qs):
    # Empty accepted support is false even with remaining quantifiers.
    def rec(S,i):
        if not S:return False
        if i==len(order):return True
        z=order[i];a=rec([x for x in S if x[z]==0],i+1);b=rec([x for x in S if x[z]==1],i+1)
        return (a or b) if qs[i]=='E' else (a and b)
    return rec(solutions,0)

def game_direct(A,order,qs):
    x=np.zeros(len(A),dtype=np.int64)
    def rec(i):
        if i==len(order):return bool(np.all(A@x==1))
        z=order[i];x[z]=0;a=rec(i+1);x[z]=1;b=rec(i+1)
        return (a or b) if qs[i]=='E' else (a and b)
    return rec(0)

def native(sizes):
    off=[0]
    for n in sizes:off.append(off[-1]+n)
    p=[];q=[];m=[]
    for j,n in enumerate(sizes):
        for i in range(n):
            p.append(off[j]+(i+1)%n);q.append(off[j]+(i-1)%n)
            m.append(off[(j-1)%len(sizes)]+1 if i==0 else off[(j+1)%len(sizes)] if i==1 else off[j]+i)
    if len(sizes)==1:m=list(range(off[-1])) # standalone prism, no seam
    inv=np.argsort(m); pp=np.array(p)[inv];qq=np.array(q)[inv];A=perms_matrix(pp,qq)
    clauses=[tuple(sorted((m[i],p[i],q[i]))) for i in range(len(m))];n=len(m)
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+i) for i,c in enumerate(clauses) for v in c)
    assert all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
    source=('p exact1 %d %d\n'%(n,n)+''.join(' '.join(str(x+1) for x in c)+' 0\n' for c in clauses)).encode()
    return pp,qq,A,source,clauses

def acquired(clauses):
    from collections import deque
    n=len(clauses)
    def matching(rows):
        vm=[-1]*n; cm=[-1]*n
        for start in range(n):
            todo=deque([start]); prev={}; seen={start}; end=None
            while todo and end is None:
                i=todo.popleft()
                for v in rows[i]:
                    if v in prev:continue
                    prev[v]=i
                    if vm[v]==-1:end=v;break
                    if vm[v] not in seen:seen.add(vm[v]);todo.append(vm[v])
            assert end is not None
            while end!=-1:
                i=prev[end];old=cm[i];cm[i]=end;vm[end]=i;end=old
        return cm
    m=matching(clauses);rest=[tuple(v for v in row if v!=m[i]) for i,row in enumerate(clauses)]
    p=matching(rest);q=[next(v for v in row if v!=p[i]) for i,row in enumerate(rest)]
    inv=np.argsort(m);return np.array(p)[inv],np.array(q)[inv]

def exact_cover(clauses):
    n=len(clauses); covers=[0]*n
    for i,c in enumerate(clauses):
        for x in c:covers[x]|=1<<i
    calls=0
    def rec(rem):
        nonlocal calls
        calls+=1
        if rem==0:return 1
        poss=None
        for i in range(n):
            if rem>>i&1:
                cand=[x for x in clauses[i] if covers[x]&rem==covers[x]]
                if not cand:return 0
                if poss is None or len(cand)<len(poss):poss=cand
        return sum(rec(rem^covers[x]) for x in poss)
    return rec((1<<n)-1),calls

def local_table(n):
    T=np.zeros((4,4),dtype=object)
    for a,b,c in itertools.product((0,1),repeat=3):
        x=[a,b,c]
        for i in range(2,n-1):x.append(1-x[-1]-x[-2])
        if any(y not in (0,1) for y in x) or x[-2]+x[-1]+x[0]!=1:continue
        u=1-x[-1]-b;v=1-a-c
        if u in (0,1) and v in (0,1):T[2*u+a,2*b+v]+=1
    return T

def test():
    rng=random.Random(20261130);checks=0;games=0;true_games=0;rows=[]
    for n in range(2,13):
        for rep in range(100):
            p=np.array(rng.sample(range(n),n));q=np.array(rng.sample(range(n),n));A=perms_matrix(p,q)
            C,rho=defect(p,q);good,_=phase_components(p,q)
            # Modular rank lower-bounds rational rank; known phase basis gives reverse bound.
            assert n-len(echelon(np.vstack([A,C]))[1])==2*good
            S,r=solve(A);assert r<=rho+2*good
            exact=[x for x in itertools.product((0,1),repeat=n) if all(x[i]+x[p[i]]+x[q[i]]==1 for i in range(n))]
            assert sorted(S)==sorted(exact);checks+=1
            if n<=8:
                for _ in range(3):
                    order=rng.sample(range(n),n);qs=[rng.choice('EA') for _ in order]
                    got=game_trie(S,order,qs);assert got==game_direct(A,order,qs);games+=1;true_games+=got
    def run(sizes,label,expected):
        p,q,A,source,clauses=native(sizes);C,rho=defect(p,q);g,_=phase_components(p,q);n=len(A)
        assert n-len(echelon(np.vstack([A,C]))[1])==2*g
        S,r=solve(A);assert r<=rho+2*g and len(S)==expected
        ec=exact_cover(clauses) if n<=128 else None
        assert ec is None or ec[0]==expected
        ap,aq=acquired(clauses);_,arho=defect(ap,aq);ag,_=phase_components(ap,aq);assert r<=arho+2*ag
        rows.append(dict(acquired_rho=arho,acquired_good=ag,label=label,sizes=sizes,n=n,N=8*len(source),sha256=hashlib.sha256(source).hexdigest(),rho=rho,phase_good=g,modular_nullity=r,count=len(S),exact_cover=ec))
    for n in [4,6,8,12,18,24,96,102]:run([n],'prism',3 if n%3==0 else 0)
    for L in [0,1,3,8,15]:
        a=6*L+4;b=6*L+8
        for delta in [0,1]:
            sizes=[a]*(4-delta)+[b]+[a]*(4+delta)+[b]
            T=np.eye(4,dtype=object)
            for size in sizes:T=T@local_table(size)
            expected=int(np.trace(T));assert expected==1-delta
            run(sizes,'coupled SAT' if delta==0 else 'coupled UNSAT',expected)
    print(json.dumps(dict(random_permutation_checks=checks,quantified_games=games,true_games=true_games,controls=rows),indent=2))
if __name__=='__main__':test()
