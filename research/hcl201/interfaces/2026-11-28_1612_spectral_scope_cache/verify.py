"""Independent root certificate checker; usage: python verify.py network.eb.json certificate.json"""
import sys,json,hashlib,itertools,collections

def verify(raw,c):
    assert len(raw)*8==c['original_N_bits']
    assert 'STRICT-EB4-v1:sha256:'+hashlib.sha256(raw).hexdigest()==c['instance_id']
    net=json.loads(raw); T=net['types']; E=net['edges']; n=4*len(T)
    assert net['format']=='STRICT-EB4-v1' and all(t in ('E','B') for t in T)
    adj=[[] for _ in range(n)]; seen=set(); ports=set()
    def edge(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
    for a,b,s in E:
        k=tuple(sorted((a//4,b//4)))
        assert 0<=a<n and 0<=b<n and s in (0,1) and a!=b and k[0]!=k[1] and k not in seen and a not in ports and b not in ports
        ports.update((a,b));seen.add(k);edge(a,b,s)
    assert len(ports)==n
    if c['claim']=='SAT':
        x=c['proof']['physical_bits'];assert len(x)==n and set(x)<={0,1}
        assert all(x[a]^x[b]==s for a,b,s in E)
        assert all(len(set(x[4*i:4*i+4]))==1 if t=='E' else sum(x[4*i:4*i+4])==2 for i,t in enumerate(T));return 'SAT'
    assert c['claim']=='UNSAT' and c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and c['inner']['guard']==[[10,0]]
    for i,t in enumerate(T):
        if t=='E':
            for j in range(1,4):edge(4*i,4*i+j,0)
    root=[-1]*n;sign=[0]*n
    for i in range(n):
        if root[i]!=-1:continue
        root[i]=i;Q=[i]
        while Q:
            a=Q.pop()
            for b,s in adj[a]:
                if root[b]==-1:root[b]=i;sign[b]=sign[a]^s;Q.append(b)
                else:assert root[b]==i and sign[b]==sign[a]^s
    assert root[10]==10 and sign[10]==0
    F=set()
    for i,t in enumerate(T):
        if t!='B':continue
        p=list(range(4*i,4*i+4));S=tuple(sorted({root[a] for a in p}));R=[]
        for w in range(1<<len(S)):
            if sum((w>>S.index(root[a])&1)^sign[a] for a in p)==2:R.append(w)
        F.add((S,tuple(R)))
    count=collections.Counter(v for S,R in F for v in S);low={v for v,k in count.items() if k<=2};assert 10 not in low
    G=[]
    for S,R in sorted(F):
        if 10 in S:
            j=S.index(10);R=tuple((r&((1<<j)-1))|((r>>(j+1))<<j) for r in R if not(r>>j&1));S=tuple(v for v in S if v!=10)
        G.append((S,set(R)))
    # exact relational elimination, independent of producer component enumeration.
    while low:
        choices=[]
        for v in low:
            I=[i for i,(S,R) in enumerate(G) if v in S];U=set().union(*(set(G[i][0]) for i in I));choices.append((len(U),v,I,U))
        _,v,I,U=min(choices);B=tuple(sorted(U-{v}));assert 1<=len(I)<=2;out=set()
        for W in itertools.product(*(G[i][1] for i in I)):
            d={};ok=True
            for i,w in zip(I,W):
                for j,a in enumerate(G[i][0]):
                    x=w>>j&1
                    if a in d and d[a]!=x:ok=False
                    d[a]=x
            if ok:out.add(sum(d[a]<<j for j,a in enumerate(B)))
        G=[f for i,f in enumerate(G) if i not in I]+[(B,out)];low.remove(v)
    V={v for S,R in G for v in S};D={v:{0,1} for v in V}
    def gac(p):
        d={v:set(a) for v,a in p.items()}
        while True:
            change=False
            for S,R in G:
                rows=[r for r in R if all((r>>j&1) in d[v] for j,v in enumerate(S))]
                if not rows:return False
                for j,v in enumerate(S):
                    a={r>>j&1 for r in rows}
                    if a!=d[v]:d[v]=a;change=True
            if not change:return True
    for x,y,w in c['proof']['admissions']:
        assert x in V and y in V and x<y and 0<=w<4
        p=D.copy();p[x]={w&1};p[y]={w>>1};assert not gac(p)
        hit=False
        for i,(S,R) in enumerate(G):
            if x in S and y in S:
                hit=True;G[i]=(S,{r for r in R if ((r>>S.index(x)&1)|((r>>S.index(y)&1)<<1))!=w})
        if not hit:G.append(((x,y),set(range(4))-{w}))
    assert not gac(D)
    # All native constraints complement-closed; x_10=0 is a complete gauge.
    return 'UNSAT'
if __name__=='__main__':
    print(verify(open(sys.argv[1],'rb').read(),json.load(open(sys.argv[2]))))
