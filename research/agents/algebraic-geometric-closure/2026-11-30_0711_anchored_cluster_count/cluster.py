"""Exact anchored energy histogram, strict balanced 3-CNF; standard library."""
import math
from collections import Counter
from functools import lru_cache

def add(a,b,s=1):
    for z,c in b.items():
        a[z]+=s*c
        if not a[z]:del a[z]

def mul(a,b):
    c=Counter()
    for i,x in a.items():
        for j,y in b.items():c[i+j]+=x*y
    return c

def logder(P,R):
    L=[Counter() for _ in range(R+1)]
    for j in range(1,R+1):
        L[j]=Counter({z:j*c for z,c in P[j].items()})
        for i in range(1,j):add(L[j],mul(L[i],P[j-i]),-1)
    return L

@lru_cache(maxsize=16384)
def contribution(D,R):
    s=(len(D)-1).bit_length();full=(1<<s)-1
    W=[Counter() for _ in range(R+1)]
    for U in range(1,full+1):
        P=[Counter() for _ in range(R+1)];A=U
        while True:
            P[A.bit_count()][D[A]]+=1
            if A==0:break
            A=(A-1)&U
        L=logder(P,R);sign=(-1)**(s-U.bit_count())
        for j in range(s,R+1):add(W[j],L[j],sign)
    return W

def anchored(C,n,x,R,guard=None):
    guard=guard or {};a=list(map(int,x))
    mandatory=sum(a[v-1]!=b for v,b in guard.items());R-=mandatory
    if R<0:return {},dict(mandatory=mandatory)
    for v,b in guard.items():a[v-1]=b
    C=[tuple(c) for c in C];adj=[set() for _ in range(n)];inc=[[] for _ in range(n)];bad=[]
    for i,c in enumerate(C):
        vs=[abs(v)-1 for v in c]
        bad.append(int(all(a[abs(v)-1]!=(v>0) for v in c)))
        for v in vs:inc[v].append(i);adj[v].update(w for w in vs if w!=v)
    E=sum(bad);free=set(range(n))-{v-1 for v in guard}
    W=[Counter() for _ in range(R+1)];stats=Counter();layer={(v,) for v in free}
    for s in range(1,R+1):
        stats[f'connected_{s}']=len(layer);new=set()
        for S in sorted(layer):
            index={v:j for j,v in enumerate(S)};ids=set(i for v in S for i in inc[v]);terms=[]
            for i in ids:
                mask=target=0;possible=True
                for l in C[i]:
                    v=abs(l)-1;truth=a[v]==(l>0)
                    if v in index:
                        bit=1<<index[v];mask|=bit
                        if truth:target|=bit
                    elif truth:possible=False;break
                if possible:terms.append((mask,target,bad[i]))
            D=tuple(sum(int(A&mask==target)-b for mask,target,b in terms) for A in range(1<<s))
            assert D[0]==0 and all(abs(d)<=2*A.bit_count() for A,d in enumerate(D))
            stats['local_mask_terms']+=len(terms)*(1<<s);stats['local_clause_visits']+=len(ids)
            L=contribution(D,R)
            for j in range(s,R+1):add(W[j],L[j])
            if s<R:
                for v in S:
                    for u in adj[v]&free:
                        if u not in index:new.add(tuple(sorted((*S,u))))
        layer=new
    P=[Counter({0:1})]+[Counter() for _ in range(R)]
    for j in range(1,R+1):
        q=Counter()
        for i in range(1,j+1):add(q,mul(W[i],P[j-i]))
        assert all(v>=0 and v%j==0 for v in q.values())
        P[j]=Counter({z:v//j for z,v in q.items() if v})
        assert sum(P[j].values())==math.comb(len(free),j)
    return {(j+mandatory,E+d):v for j,p in enumerate(P) for d,v in p.items()},dict(stats,anchor_energy=E,mandatory=mandatory,free=len(free))

if __name__=='__main__':
    import argparse,json
    p=argparse.ArgumentParser()
    p.add_argument('dimacs');p.add_argument('anchor');p.add_argument('radius',type=int)
    p.add_argument('--guard',default='{}',help='JSON mapping of 1-based variables to 0/1')
    a=p.parse_args();C=[];n=None;pending=[]
    for line in open(a.dimacs):
        if not line.strip() or line.lstrip().startswith('c'):continue
        if line.lstrip().startswith('p'):
            _,_,n,m=line.split();n,m=int(n),int(m);continue
        for t in map(int,line.split()):
            if t:pending.append(t)
            else:C.append(tuple(pending));pending=[]
    assert not pending and n is not None and len(C)==m and len(a.anchor)==n
    assert set(a.anchor)<=set('01') and 0<=a.radius<=n
    c=Counter(l for row in C for l in row)
    assert all(len(row)==3 and len(set(map(abs,row)))==3 and all(1<=abs(l)<=n for l in row) for row in C)
    assert all(c[i]==c[-i]==2 for i in range(1,n+1))
    guard={int(k):int(v) for k,v in json.loads(a.guard).items()}
    assert all(1<=k<=n and v in (0,1) for k,v in guard.items())
    H,s=anchored(C,n,a.anchor,a.radius,guard)
    print(json.dumps(dict(cells=[{'distance':d,'energy':e,'count':v} for (d,e),v in sorted(H.items())],stats=s),indent=2))
