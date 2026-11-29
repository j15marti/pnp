"""Standalone PCM-10 native verifier, Python 3.10+ stdlib, exact input bytes required."""
import json, hashlib, itertools, collections
from pathlib import Path
P=Path(__file__).parent
C=json.loads((P/'guard-cover.cert.json').read_text())
for name,c in C['claims'].items():
    raw=(P/(name+'.eb.json')).read_bytes();assert len(raw)*8==c['N_bits'];assert 'STRICT-EB4-v1:sha256:'+hashlib.sha256(raw).hexdigest()==c['instance_id']
    net=json.loads(raw);types=net['types'];edges=net['edges'];n=4*len(types);assert net['format']=='STRICT-EB4-v1' and all(t in ('E','B') for t in types)
    p=list(range(n));sz=[1]*n;sg=[0]*n;adj=[[] for _ in p];m=collections.Counter();ports=set();pairs=set()
    def find(a):
        if p[a]==a:return a,0
        r,s=find(p[a]);sg[a]^=s;p[a]=r;return r,sg[a]
    def join(a,b,s):
        adj[a].append((b,s));adj[b].append((a,s));u,x=find(a);v,y=find(b)
        if u==v:assert x^y==s;return
        if sz[u]<sz[v]:u,v=v,u;x,y=y,x
        p[v]=u;sg[v]=x^y^s;sz[u]+=sz[v]
    for a,b,s in edges:
        pair=tuple(sorted((a//4,b//4)));assert 0<=a<n and 0<=b<n and a//4!=b//4 and pair not in pairs and a not in ports and b not in ports and s in (0,1);ports.update((a,b));pairs.add(pair);join(a,b,s)
    assert len(ports)==n
    for v,t in enumerate(types):
        if t=='E':
            for j in (1,2,3):join(4*v,4*v+j,0)
    physical=[find(a) for a in range(n)];roots=sorted({a for a,s in physical});ix={a:i for i,a in enumerate(roots)};pm=[(ix[a],s) for a,s in physical];seen={}
    for r in roots:
        assert r not in seen;seen[r]=(ix[r],0);q=[r]
        for a in q:
            for b,s in adj[a]:
                v,t=seen[a];m['BFS_edges']+=1
                if b in seen:assert seen[b]==(v,t^s)
                else:seen[b]=(v,t^s);q.append(b)
    assert all(pm[a]==seen[a] for a in range(n));rows={}
    for v,t in enumerate(types):
        if t=='B':
            row=tuple(sorted(pm[4*v:4*v+4]));key=min(row,tuple(sorted((a,1-s) for a,s in row)));rows[key]=None
    original=[]
    for row in rows:
        scope=tuple(sorted({a for a,s in row}));W=set()
        for word in itertools.product((0,1),repeat=len(scope)):
            d=dict(zip(scope,word));m['source_rows']+=1
            if sum(d[a]^s for a,s in row)==2:W.add(word)
        original.append((scope,W))
    def project(pins):
        F=dict(enumerate(original+[((v,),{(b,)}) for v,b in pins]));k=len(F)
        while True:
            inc=collections.defaultdict(list)
            for i,(vs,W) in F.items():
                for v in vs:inc[v].append(i);m['incidence_visits']+=1
            candidates=[]
            for v,ids in inc.items():
                if len(ids)>2:continue
                scope=tuple(sorted(set().union(*(set(F[i][0]) for i in ids))))
                if len(scope)<=8:candidates.append((len(scope),len(ids),v,ids,scope))
            if not candidates:break
            _,_,v,ids,scope=min(candidates);out=tuple(x for x in scope if x!=v);T=set()
            for words in itertools.product(*(F[i][1] for i in ids)):
                d={};ok=True
                for i,w in zip(ids,words):
                    for a,b in zip(F[i][0],w):
                        m['join_reads']+=1
                        if a in d and d[a]!=b:ok=False
                        d[a]=b
                if ok:T.add(tuple(d[x] for x in out))
            for i in ids:del F[i]
            F[k]=(out,T);k+=1
            if not T:break
        return list(F.values())
    def parse(s):
        q=iter(s.split())
        def take():
            t=next(q)
            return ('F',) if t=='F' else ('B',int(t),take(),take())
        a=take();assert next(q,None) is None;return a
    def verify(F,proof):
        def walk(d,p):
            change=True
            while change:
                change=False
                for vs,W in reversed(F):
                    live=[]
                    for w in W:
                        m['row_reads']+=1
                        if all(b in d[v] for v,b in zip(vs,w)):live.append(w)
                    if not live:return True
                    for j,v in enumerate(vs):
                        z=d[v]&{w[j] for w in live}
                        if z!=d[v]:d[v]=z;change=True
            if p[0]!='B':return False
            v=p[1];assert 0<=v<len(roots)
            for b in sorted(d[v]):
                q=d.copy();q[v]={b}
                if not walk(q,p[2+b]):return False
            return True
        assert walk({v:{0,1} for v in range(len(roots))},parse(proof))
    base=project([]);verify(base,c['proof_baseline']);degree=collections.Counter(v for vs,W in base for v in vs);order=sorted(degree,key=lambda v:(-degree[v],roots[v]));a,b=order[:2]
    assert [roots[a],roots[b]]==[c['source_gauge_port'],c['source_split_port']]
    assert pm[c['equivalent_peer_gauge_port']]==(a,0) and pm[c['equivalent_peer_split_port']]==(b,0)
    for bit in (0,1):verify(project([(a,0),(b,bit)]),c['proof_g'+str(bit)])
    # x_a=0 is WLOG by global complement: every signed XOR and E/B local relation is invariant.
    # x_b=0/1 are exhaustive; both independently verified. Root UNSAT.
    print(name,'UNSAT',dict(m),flush=True)
