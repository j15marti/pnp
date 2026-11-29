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
    root=closure([(h,0)]);assert root is not None
    for v in units:assert closure([(h,0),(v,1)]) is None
    if pair:
        v,w=pair;D=closure([(h,0),(v,1)]);assert D is not None and D[w]=={0}
    print(json.dumps(dict(sha256=sha,N=N,anchor=h,root_carriers=len(roots),eliminated=elims,remaining_factors=len(F),verified_units=units,verified_pair=pair,adjacency_visits=arc,join_reads=joins,guard_row_visits=visits)))
if __name__=='__main__':
    assert len(sys.argv)==3
    for path,ex in zip(sys.argv[1:],EXPECTED):replay(path,ex)
