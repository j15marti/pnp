"""Check a strict balanced DIMACS formula and an original-order witness bit file.
Usage: python replay.py target.cnf witness.bits [guard variable IDs ...]
Prints exact packing sizes and cap n^2 certificates; no reduction is used.
"""
import sys,json,math,hashlib
from collections import Counter

def replay(text,bits,guard=()):
    rows=[s for s in text.splitlines() if s and not s.startswith('c')]
    _,_,n,m=rows[0].split();n,m=int(n),int(m)
    F=[tuple(map(int,s.split()[:-1])) for s in rows[1:]]
    assert len(F)==m and 3*m==4*n and all(s.split()[-1]=='0' for s in rows[1:])
    assert len(bits)==n and set(bits)<=set('01')
    x=[0]+list(map(int,bits));g=set(guard);assert all(1<=v<=n for v in g)
    occ=Counter(l for c in F for l in c)
    assert all(occ[v]==occ[-v]==2 for v in range(1,n+1))
    assert all(len(c)==3 and len(set(map(abs,c)))==3 for c in F)
    adj=[[] for _ in x];ng=[set() for _ in x];a=[]
    for j,c in enumerate(F):
        a.append(sum(x[abs(l)]==(l>0) for l in c))
        for l in c:
            v=abs(l);adj[v].append((j,l>0));ng[v].update(abs(u) for u in c if abs(u)!=v)
    e=a.count(0);assert sum(a)==2*n
    crit=[0]*len(x);delta=[0]*len(x)
    for v in range(1,n+1):
        for j,pos in adj[v]:
            crit[v]+=int(a[j]==1 and x[v]==pos)
            delta[v]+=int(a[j]==1 and x[v]==pos)-int(a[j]==0 and x[v]!=pos)
    assert sum(crit)==a.count(1)<=n
    def pack(test):
        seen=set(g);P=[]
        for v in range(1,n+1):
            if v not in seen and test(v):P.append(v);seen.add(v);seen.update(ng[v])
        S=set(P);assert all(sum(abs(l) in S for l in c)<=1 for c in F)
        return P
    cheap=pack(lambda v:crit[v]<=1);zero=pack(lambda v:delta[v]==0);one=pack(lambda v:delta[v]==1)
    K=n*n;q=len(cheap);total=0;slack=None
    for j in range(q+1):
        total+=math.comb(q,j)
        if total>=K:slack=j;break
    return dict(n=n,m=m,sha256=hashlib.sha256(text.encode()).hexdigest(),N=8*len(text.encode()),energy=e,guard=[[v,x[v]] for v in sorted(g)],K=K,cheap=q,zero=len(zero),one=len(one),slack=slack,exactSaturated=(1<<len(zero))>=K)

if __name__=='__main__':
    with open(sys.argv[1]) as f:text=f.read()
    with open(sys.argv[2]) as f:bits=f.read().strip()
    print(json.dumps(replay(text,bits,map(int,sys.argv[3:])),indent=2))
