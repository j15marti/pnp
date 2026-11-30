# Python 3, networkx. Reproduce cut, switch and energy-dual tests.
from itertools import product
from collections import Counter
import hashlib,json,random,time
import networkx as nx
def graph(L):
    e=[(l*L+i,l*L+(i+1)%L) for l in range(2) for i in range(L)]+[(i,L+i) for i in range(L)]
    color=lambda v:(v//L+v%L)%2
    return [(a,b) if color(a)==0 else (b,a) for a,b in e]
def k33(): return [(a,b) for a in range(3) for b in range(3,6)]
def formula(edges):
    inc={v:[] for e in edges for v in e}
    for i,(a,b) in enumerate(edges,1):inc[a].append(i);inc[b].append(i)
    cs=[tuple(s*i for i in sorted(inc[v])) for v in sorted(inc) for s in (1,-1)]
    assert len(set(cs))==len(cs) and all(len(set(map(abs,c)))==3 for c in cs)
    counts=Counter(x for c in cs for x in c)
    assert all(counts[i]==2 for i in range(-len(edges),len(edges)+1) if i)
    return cs
def sats(edges):
    cs=formula(edges)
    return [x for x in range(1<<len(edges)) if all(any(bool(x>>(abs(j)-1)&1)==(j>0) for j in c) for c in cs)]
def cut_data(edges):
    V=max(max(e) for e in edges)+1;s=V;t=V+1;L=set(a for a,b in edges);R=set(b for a,b in edges)
    base=[(s,a,1,2) for a in L]+[(b,t,1,2) for b in R]+[(t,s,0,2*len(L))]
    data=[]
    for c in range(1<<(V+2)):
        inside=lambda v:c>>v&1
        d=sum(l if not inside(a) and inside(b) else -u if inside(a) and not inside(b) else 0 for a,b,l,u in base)
        I=O=0
        for j,(a,b) in enumerate(edges):
            if not inside(a) and inside(b): I|=1<<j
            if inside(a) and not inside(b): O|=1<<j
        data.append((d,I,O,c))
    return data
def robust(data,U,P=0,x=0):
    for d,I,O,c in data:
        D=d+(I&U).bit_count()+(I&P&x).bit_count()-(O&P&x).bit_count()-(O&~(U|P)).bit_count()
        if D>0:return False,c,I&U,D
    return True,None,None,0
def test(edges,all_masks=False):
    n=len(edges);ss=sats(edges);data=cut_data(edges);checks=0;false=0;swap=0
    masks=range(1<<n) if all_masks else [0,(1<<n)-1]+[sum(1<<j for j,e in enumerate(edges) if v in e) for v in range(max(max(e) for e in edges)+1)]
    for U in masks:
        result,c,u,D=robust(data,U)
        expected=len({x&U for x in ss})==1<<U.bit_count()
        assert result==expected
        if not result:
            assert not any(x&U==u for x in ss);false+=1
        elif U:
            freq=Counter(x&~U for x in ss)
            if max(freq.values(),default=0)<1<<U.bit_count():swap+=1
        checks+=1
    rng=random.Random(20261130)
    for _ in range(256):
        P=rng.randrange(1<<n);U=rng.randrange(1<<n)&~P;x=rng.randrange(1<<n)&P
        result,c,u,D=robust(data,U,P,x)
        expected=len({y&U for y in ss if y&P==x})==1<<U.bit_count()
        assert result==expected
        if not result:assert not any(y&P==x and y&U==u for y in ss)
        checks+=1
    inc=[j for j,e in enumerate(edges) if 0 in e];U=sum(1<<j for j in inc[:2]);assert robust(data,U)[0]
    assert max(Counter(x&~U for x in ss).values())<4
    return dict(n=n,m=len(formula(edges)),sat=len(ss),checks=checks,allmask_false=false,order_swap_false=swap,cuts=len(data),formula_sha256=hashlib.sha256(json.dumps(formula(edges),separators=(',',':')).encode()).hexdigest())
def solve_switch(edges,U,P=0,x=0):
    V=max(max(e) for e in edges)+1; s=V;t=V+1
    adj=[[] for _ in range(V)]
    for j,(a,b) in enumerate(edges):
        if not (P>>j&1):
            d=U>>j&1;adj[a].append((b,d));adj[b].append((a,d))
    phase={}
    for a in range(V):
        if a in phase:continue
        phase[a]=0;stack=[a]
        while stack:
            a=stack.pop()
            for b,d in adj[a]:
                val=phase[a]^d
                if b in phase:
                    if phase[b]!=val:return None
                else:phase[b]=val;stack.append(b)
    L=set(a for a,b in edges);R=set(b for a,b in edges)
    best=10**9
    for S,T in product((0,1),repeat=2):
        g=nx.DiGraph();g.add_nodes_from(range(V+2));unary=[0]*V;constant=0
        def add(a,b,w):
            if w:g.add_edge(a,b,capacity=w+g.get_edge_data(a,b,{}).get('capacity',0))
        def pair(a,b,f):
            nonlocal constant
            f00,f01,f10,f11=[f(i^phase[a],j^phase[b]) for i,j in product((0,1),repeat=2)]
            w=f10+f01-f00-f11;assert w>=0
            constant+=f00;unary[a]+=f11-f01;unary[b]+=f01-f00;add(a,b,w)
        for a in L:
            f=lambda A: 2 if S and not A else -1 if not S and A else 0
            constant+=f(phase[a]);unary[a]+=f(1^phase[a])-f(phase[a])
        for b in R:
            f=lambda B: 2 if B and not T else -1 if not B and T else 0
            constant+=f(phase[b]);unary[b]+=f(1^phase[b])-f(phase[b])
        if T and not S:constant+=2*len(L)
        for j,(a,b) in enumerate(edges):
            if P>>j&1:
                z=x>>j&1;constant+=z*(phase[a]-phase[b]);unary[a]+=z*(1-2*phase[a]);unary[b]-=z*(1-2*phase[b])
            elif U>>j&1:pair(a,b,lambda A,B:-(1-A)*B)
            else:pair(a,b,lambda A,B:A*(1-B))
        for i,w in enumerate(unary):
            if w>=0:add(i,t,w)
            else:constant+=w;add(s,i,-w)
        val,_=nx.minimum_cut(g,s,t);best=min(best,val+constant)
    return best>=0
def network(edges,U,P,x,u):
    V=max(max(e) for e in edges)+1;s=V;t=V+1;L=set(a for a,b in edges);R=set(b for a,b in edges)
    A=[]
    for a in L:
        for c in (-1,0,1):A.append((s,a,0,1,c,('d',a,c)))
    for b in R:
        for c in (-1,0,1):A.append((b,t,0,1,c,('d',b,c)))
    A.append((t,s,0,len(edges),0,('r',)))
    for i,(a,b) in enumerate(edges):
        l=h=(x>>i&1) if P>>i&1 else (u>>i&1) if U>>i&1 else 0
        if not ((U|P)>>i&1):h=1
        A.append((a,b,l,h,0,('e',i)))
    return V,A
def potential(edges,U,P,x,u,w):
    V,A=network(edges,U,P,x,u);deg=Counter(v for i,e in enumerate(edges) if w>>i&1 for v in e);res=[]
    for a,b,l,h,c,typ in A:
        f=int(deg[typ[1]]>=typ[2]+2) if typ[0]=='d' else w.bit_count() if typ[0]=='r' else w>>typ[1]&1
        assert l<=f<=h
        if f<h:res.append((a,b,c))
        if f>l:res.append((b,a,-c))
    d=[0]*(V+2)
    for j in range(V+2):
        changed=False
        for a,b,c in res:
            if d[b]>d[a]+c:d[b]=d[a]+c;changed=True
        if not changed:break
    assert not changed and min(d)>=-(V+1)
    return d
def dual(edges,U,P,x,d):
    V,A=network(edges,U,P,x,0);val=V
    for a,b,l,h,c,typ in A:
        q=c+d[a]-d[b]
        if typ[0]=='e' and U>>typ[1]&1:val+=max(0,q)
        else:val+=min(l*q,h*q)
    return val
def test_energy(edges,tests):
    n=len(edges);V=max(max(e) for e in edges)+1;inc=[sum(1<<j for j,e in enumerate(edges) if v in e) for v in range(V)]
    E=[sum((w&mask) in (0,mask) for mask in inc) for w in range(1<<n)]
    rng=random.Random(1120+n);potchecks=0
    for _ in range(tests):
        P=rng.randrange(1<<n);U=rng.randrange(1<<n)&~P;x=rng.randrange(1<<n)&P
        b={}
        for w,en in enumerate(E):
            if w&P==x:
                u=w&U
                if u not in b or en<b[u][0]:b[u]=(en,w)
        u,(mx,w)=max(b.items(),key=lambda v:v[1][0]);d=potential(edges,U,P,x,u,w)
        assert dual(edges,U,P,x,d)==mx
        for _ in range(20):
            d=[rng.randint(-(V+1),0) for i in range(V+2)];assert dual(edges,U,P,x,d)<=mx;potchecks+=1
    return tests,potchecks
if __name__=='__main__':
    print(json.dumps([test(k33(),True),test(graph(4)),test(graph(6))],indent=2))
    rng=random.Random(12);tested=admitted=0
    for edges in (k33(),graph(4),graph(6)):
        data=cut_data(edges);n=len(edges)
        tests=[(u,0,0) for u in range(1<<n)] if n==9 else []
        for _ in range(100):
            P=rng.randrange(1<<n);U=rng.randrange(1<<n)&~P;x=rng.randrange(1<<n)&P;tests.append((U,P,x))
        for U,P,x in tests:
            z=solve_switch(edges,U,P,x);tested+=1
            if z is not None:admitted+=1;assert z==robust(data,U,P,x)[0]
    print('switch tests',tested,'admitted',admitted)
    for L in (16,64,256,1024):
        e=graph(L);n=len(e);cs=formula(e);u=sum(1<<i for i,(a,b) in enumerate(e) if a//L!=b//L);v=sum(1<<i for i,ab in enumerate(e) if 0 in ab)
        a=time.monotonic();ans=[solve_switch(e,U) for U in (u,v)];assert ans==[True,False]
        print(n,ans,round(time.monotonic()-a,3),hashlib.sha256(json.dumps(cs,separators=(',',':')).encode()).hexdigest())
    print('energy',[test_energy(e,t) for e,t in [(k33(),256),(graph(4),256),(graph(6),64)]])
