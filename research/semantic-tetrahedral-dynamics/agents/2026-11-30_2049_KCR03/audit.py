from itertools import product
from hashlib import sha256
from collections import Counter
import networkx as nx

def local(n):
    table=[[0]*4 for _ in range(4)]
    witnesses=[]
    for x in product((0,1),repeat=n):
        for a,b in product((0,1),repeat=2):
            if all((a if i==0 else b if i==1 else x[i])+x[(i-1)%n]+x[(i+1)%n]==1 for i in range(n)):
                l,r=2*a+x[0],2*x[1]+b
                table[l][r]+=1
                witnesses.append((l,r,''.join(map(str,x)),a,b))
    return table,witnesses

A,aw=local(4); B,bw=local(8)
print('local witnesses',aw,bw)
assert [(i,j,A[i][j]) for i in range(4) for j in range(4) if A[i][j]]==[(0,1,1),(1,2,1),(2,0,1)]
assert [(i,j,B[i][j]) for i in range(4) for j in range(4) if B[i][j]]==[(2,1,1)]

def mul(A,B):
    return [[sum(A[i][k]*B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]

def ring(sizes):
    off=[0]
    for n in sizes: off.append(off[-1]+n)
    clauses=[]
    for j,n in enumerate(sizes):
        for i in range(n):
            middle=off[(j-1)%len(sizes)]+1 if i==0 else off[(j+1)%len(sizes)] if i==1 else off[j]+i
            clauses.append(tuple(sorted((middle,off[j]+(i-1)%n,off[j]+(i+1)%n))))
    return clauses

def exact_cover(clauses):
    n=len(clauses); covers=[0]*n
    for i,c in enumerate(clauses):
        for x in c: covers[x]|=1<<i
    calls=0
    def rec(rem):
        nonlocal calls
        calls+=1
        if rem==0: return 1
        possible=None
        for i in range(n):
            if rem>>i&1:
                cand=[x for x in clauses[i] if covers[x]&rem==covers[x]]
                if possible is None or len(cand)<len(possible): possible=cand
                if not possible: return 0
        return sum(rec(rem^covers[x]) for x in possible)
    return rec((1<<n)-1),calls

def rank_aug(C,p):
    n=len(C); A=[[int(j in c) for j in range(n)]+[1] for c in C]; r=0
    for j in range(n+1):
        k=next((k for k in range(r,n) if A[k][j]),None)
        if k is None: continue
        A[r],A[k]=A[k],A[r]; inv=pow(A[r][j],-1,p); A[r]=[x*inv%p for x in A[r]]
        for k in range(r+1,n):
            if A[k][j]:
                a=A[k][j]; A[k]=[(x-a*y)%p for x,y in zip(A[k],A[r])]
        r+=1
        if j==n: return r-1,False
    return r,True

for t in [1,2,3,5,10,20,50]:
    r=3*t+1
    for name,delta in [('SAT',0),('UNSAT',1)]:
        sizes=[4]*(r-delta)+[8]+[4]*(r+delta)+[8]
        clauses=ring(sizes); n=len(clauses)
        G=nx.Graph(); G.add_nodes_from(range(2*n)); G.add_edges_from((x,n+i) for i,c in enumerate(clauses) for x in c)
        assert len(set(clauses))==n and all(len(set(c))==3 for c in clauses) and all(d==3 for _,d in G.degree())
        assert nx.check_planarity(G)[0] and nx.is_connected(G)
        M=[[int(i==j) for j in range(4)] for i in range(4)]
        for s in sizes: M=mul(M,A if s==4 else B)
        Z=sum(M[i][i] for i in range(4)); assert Z==int(name=='SAT')
        e,calls=exact_cover(clauses) if n<=128 else (None,None)
        assert e is None or e==Z
        source=('p exact1 %d %d\n'%(n,n)+''.join(' '.join(str(x+1) for x in c)+' 0\n' for c in clauses)).encode()
        print(t,name,n,len(source)*8,sha256(source).hexdigest(),Z,e,calls)

for t in [1,2,3,5,10]:
    r=3*t+1
    words=[[4]*(r-d)+[8]+[4]*(r+d)+[8] for d in [0,1]]
    for l in range(1,r+1):
        hist=[Counter(tuple((w+w)[i:i+l]) for i in range(len(w))) for w in words]
        assert hist[0]==hist[1]
    print('rank',t,[(len(ring(w)),rank_aug(ring(w),2),rank_aug(ring(w),3)) for w in words])
