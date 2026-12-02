"""RCW-1: exact cut-and-rail checks, seed 20261202."""
import random,itertools
from collections import Counter
R=random.Random(20261202)
def bit(g,a,b): return (g >> (2*a+b))&1
def evaluate(gates,inp):
    v=list(inp)
    for f,a,b in gates: v.append(bit(f,v[a],v[b]))
    return v[-1]
def reduced(gates,nx,ny,cut,x,c,target):
    vals={i:{v} for i,v in enumerate(x)}
    for i in range(nx,nx+ny): vals[i]={c[i]} if i in cut else {0,1}
    ok=True
    for j,(f,a,b) in enumerate(gates,nx+ny):
        s={bit(f,u,v) for u in vals[a] for v in vals[b]}
        if j in cut:
            ok &= c[j] in s
            vals[j]={c[j]}
        else: vals[j]=s
    return ok and target in vals[nx+ny+len(gates)-1]
def valid(gates,nx,ny,cut):
    n=nx+ny; dep=[False]*nx+[i not in cut for i in range(nx,n)]
    uses=Counter()
    for j,(f,a,b) in enumerate(gates,n):
        uses.update((a,b))
        dep.append((dep[a] or dep[b]) and j not in cut)
    uses[n+len(gates)-1]+=1
    return all(not d or uses[i]<=1 for i,d in enumerate(dep))
def mincut(gates,nx,ny):
    from collections import deque, defaultdict
    n=nx+ny; V=n+len(gates); src=2*V; sink=src+1; cap=defaultdict(int); adj=defaultdict(set); INF=V+1
    def edge(a,b,c):
        cap[a,b]+=c; adj[a].add(b); adj[b].add(a)
    uses=Counter(i for _,a,b in gates for i in (a,b)); uses[V-1]+=1
    for i in range(nx,V):
        edge(2*i,2*i+1,1)
        if i<n: edge(src,2*i,INF)
        if uses[i]>1: edge(2*i+1,sink,INF)
    for j,(_,a,b) in enumerate(gates,n):
        for i in (a,b):
            if i>=nx: edge(2*i+1,2*j,INF)
    flow=0
    while True:
        parent={src:None}; q=deque([src])
        while q and sink not in parent:
            a=q.popleft()
            for b in adj[a]:
                if b not in parent and cap[a,b]>0:
                    parent[b]=a; q.append(b)
        if sink not in parent: break
        b=sink
        while b!=src:
            a=parent[b]; cap[a,b]-=1; cap[b,a]+=1; b=a
        flow+=1
    cut={i for i in range(nx,V) if 2*i in parent and 2*i+1 not in parent}
    assert len(cut)==flow and valid(gates,nx,ny,cut)
    return cut
if __name__=='__main__':
    cases=queries=assignments=optimal=0
    for _ in range(1200):
        nx=R.randrange(1,4); ny=R.randrange(1,6); n=nx+ny
        gates=[(R.randrange(16),R.randrange(j),R.randrange(j)) for j in range(n,n+R.randrange(1,8))]
        uses=Counter(i for _,a,b in gates for i in (a,b)); uses[n+len(gates)-1]+=1
        cut={i for i in range(nx,n+len(gates)) if uses[i]>1}
        cut |= {i for i in range(nx,n+len(gates)) if R.random()<.08}
        assert valid(gates,nx,ny,cut)
        for i in sorted(cut):
            if R.random()<.6 and valid(gates,nx,ny,cut-{i}): cut.remove(i)
        best=mincut(gates,nx,ny)
        if _ < 250:
            for size in range(len(best)):
                assert not any(valid(gates,nx,ny,set(c)) for c in itertools.combinations(range(nx,n+len(gates)),size))
            optimal+=1
        if _ % 2: cut=best
        order=sorted(cut); cases+=1
        for x in itertools.product((0,1),repeat=nx):
            truth={evaluate(gates,x+y) for y in itertools.product((0,1),repeat=ny)}
            for t in (0,1):
                result=False
                for bits in itertools.product((0,1),repeat=len(order)):
                    result |= reduced(gates,nx,ny,cut,x,dict(zip(order,bits)),t)
                    assignments+=1
                assert result==(t in truth),(gates,x,cut,t,truth)
                queries+=1
    print(f'{cases=}, {queries=}, {assignments=}, {optimal=}, discrepancies=0')
