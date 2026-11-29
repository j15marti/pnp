"""Run: python replay.py JOINT-24.eb.json RANDOM-3CNF-40.eb.json
Input files: exact bytes from pinned compiler 21b9d53fb8166c819b24e708656c742cd3c24f10.
Independent tuple-join replay of the eight JOINT root deductions. RANDOM is an
ablation control only. No reference answers or provenance map are used.
"""
import sys,json,hashlib,itertools as it,collections as co
from pathlib import Path
EXPECTED=[('e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209',5363624,4980,[47736,38316,28052,41908,45628,36952,53856],(25076,63412)),('8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb',5027816,5348,[],None)]
def replay(path,expected):
    sha,N,h,units,pair=expected;raw=Path(path).read_bytes();assert hashlib.sha256(raw).hexdigest()==sha and 8*len(raw)==N
    G=json.loads(raw);n=4*len(G['types']);p=list(range(n));size=[1]*n;sg=[0]*n;adj=[[] for _ in p]
    def find(a):
        if p[a]==a:return a,0
        b,t=find(p[a]);sg[a]^=t;p[a]=b;return b,sg[a]
    def union(a,b,t):
        adj[a].append((b,t));adj[b].append((a,t));ra,sa=find(a);rb,sb=find(b)
        if ra==rb:assert sa^sb==t;return
        if size[ra]<size[rb]:ra,rb=rb,ra;sa,sb=sb,sa
        p[rb]=ra;sg[rb]=sa^sb^t;size[ra]+=size[rb]
    for a,b,t in G['edges']:union(a,b,t)
    for v,t in enumerate(G['types']):
        if t=='E':
            for j in (1,2,3):union(4*v,4*v+j,0)
    pm=[find(i) for i in range(n)];roots=sorted(set(r for r,s in pm));seen=set();arc=0
    for root in roots:
        q=[(root,0)];seen.add(root)
        for a,s in q:
            assert pm[a]==(root,s)
            for b,t in adj[a]:
                arc+=1;assert pm[b]==(root,s^t)
                if b not in seen:seen.add(b);q.append((b,s^t))
    assert len(seen)==n
    rows={}
    for v,t in enumerate(G['types']):
        if t=='B':
            a=tuple(sorted(pm[4*v:4*v+4]));b=tuple(sorted((i,1-s) for i,s in a));rows[min(a,b)]=1
    F={}
    for i,row in enumerate(rows):
        s=tuple(sorted(set(v for v,t in row)));W=[]
        for z in it.product((0,1),repeat=len(s)):
            d=dict(zip(s,z))
            if sum(d[v]^t for v,t in row)==2:W.append(z)
        F[i]=(s,tuple(W))
    nextid=len(F);joins=0;elims=0
    while True:
        incidence=co.defaultdict(list)
        for i,(s,W) in F.items():
            for v in s:incidence[v].append(i)
        choices=[]
        for v,ids in incidence.items():
            if len(ids)<=2:
                sc=tuple(sorted(set().union(*(set(F[i][0]) for i in ids))))
                if len(sc)<=8:choices.append((len(sc),len(ids),v,ids,sc))
        if not choices:break
        _,_,v,ids,sc=min(choices);out=tuple(x for x in sc if x!=v);W=set()
        for tup in it.product(*(F[i][1] for i in ids)):
            d={};ok=True
            for i,z in zip(ids,tup):
                for x,b in zip(F[i][0],z):
                    joins+=1
                    if x in d and d[x]!=b:ok=False
                    d[x]=b
            if ok:W.add(tuple(d[x] for x in out))
        for i in ids:del F[i]
        F[nextid]=(out,tuple(sorted(W)));nextid+=1;elims+=1
        if not W:break
    visits=0
    def closure(pins):
        nonlocal visits
        D={v:{0,1} for v in roots}
        for v,b in pins:D[v]={b}
        changed=True
        while changed:
            changed=False
            for s,W in reversed(list(F.values())):
                V=[]
                for z in W:
                    visits+=1
                    if all(b in D[v] for v,b in zip(s,z)):V.append(z)
                if not V:return None
                for j,v in enumerate(s):
                    a=D[v]&{z[j] for z in V}
                    if a!=D[v]:D[v]=a;changed=True
        return D
    cert=json.loads(Path(path.replace('.eb.json','.frontier-cert.json')).read_text())
    assert cert['sha256']==sha and cert['N']==N and cert['guard']=='EMPTY' and cert['residual']=='ROOT'
    a,b=cert['claim']['equal_original_ports'];tr={}
    for leaf in cert['leaves']:
        node=tr
        assert len(set(v for v,w in leaf))==len(leaf)
        for v,w in leaf:
            assert v in roots and w in (0,1) and 'leaf' not in node
            if 'v' not in node:node['v']=v
            assert node['v']==v;node=node.setdefault(w,{})
        assert not node;node['leaf']=True
    def cover(t):
        return set(t)=={'leaf'} or set(t)=={'v',0,1} and cover(t[0]) and cover(t[1])
    assert cover(tr)
    checks=0
    for leaf in cert['leaves']:
        for i in (0,1):
            pins=dict(leaf);conflict=any(v in pins and pins[v]!=w for v,w in [(a,i),(b,1-i)])
            if conflict:continue
            pins.update({a:i,b:1-i});assert closure(list(pins.items())) is None;checks+=1
    print(json.dumps(dict(sha256=sha,N=N,equal_ports=[a,b],leaves=len(cert['leaves']),closure_calls=checks,adjacency_visits=arc,join_reads=joins,guard_row_visits=visits,eliminated=elims,certificate_sha256=hashlib.sha256(Path(path.replace('.eb.json','.frontier-cert.json')).read_bytes()).hexdigest())))
if __name__=='__main__':
    assert len(sys.argv)==3
    for path,ex in zip(sys.argv[1:],EXPECTED):replay(path,ex)
