#!/usr/bin/env python3
"""Check fixed-root sparse pair exports. Usage: python shadow-check51.py native.json cert.json"""
import collections, hashlib, json, sys

def check(raw, cert):
    assert cert['model']=='STRICT-EB4-v1' and cert['guard']=='EMPTY' and cert['residual']=='ROOT'
    assert hashlib.sha256(raw).hexdigest()==cert['sha256'] and len(raw)*8==cert['N_bits']
    g=json.loads(raw); types=g['types']; n=4*len(types)
    assert g['format']=='STRICT-EB4-v1' and set(types)<=set('EB')
    adj=[[] for _ in range(n)]; seen=set(); ports=set()
    def edge(a,b,s):
        adj[a].append((b,s)); adj[b].append((a,s))
    for a,b,s in g['edges']:
        assert 0<=a<n and 0<=b<n and s in (0,1) and a//4!=b//4
        k=tuple(sorted((a//4,b//4)))
        assert k not in seen and a not in ports and b not in ports
        seen.add(k); ports.update((a,b)); edge(a,b,s)
    assert len(ports)==n
    for i,t in enumerate(types):
        if t=='E':
            for j in range(1,4): edge(4*i,4*i+j,0)
    rep=[None]*n
    for i in range(n):
        if rep[i] is not None: continue
        rep[i]=(i,0); stack=[i]
        while stack:
            a=stack.pop(); r,s=rep[a]
            for b,u in adj[a]:
                x=(r,s^u)
                if rep[b] is None: rep[b]=x; stack.append(b)
                else: assert rep[b]==x
    rows={}
    for i,t in enumerate(types):
        if t=='B':
            a=tuple(sorted(rep[4*i:4*i+4])); b=tuple(sorted((r,s^1) for r,s in a))
            rows.setdefault(min(a,b),[]).append(i)
    tags=sorted({tuple(sorted((row[0][0],b))) for row in rows for b,s in row[1:] if b!=row[0][0]})
    ix={t:i for i,t in enumerate(tags)}; p=len(tags); rhsbit=1<<p
    # Independent path-based cycle equations, then exact B parity and signed mod-3 rows.
    graph=collections.defaultdict(list)
    for j,(a,b) in enumerate(tags): graph[a].append((b,j)); graph[b].append((a,j))
    path={}
    for a in sorted(graph):
        if a in path: continue
        path[a]=0; stack=[a]
        while stack:
            b=stack.pop()
            for c,j in graph[b]:
                if c not in path: path[c]=path[b]^(1<<j); stack.append(c)
    eq2=[path[a]^path[b]^(1<<j) for j,(a,b) in enumerate(tags)]
    eq3=[]
    for row in rows:
        a,s=row[0]; m=0; r=0; d=collections.Counter(); b3=2
        for b,t in row[1:]:
            f=s^t; r^=f
            if a==b: b3-=1-2*f; continue
            j=ix[tuple(sorted((a,b)))]; m^=1<<j; d[j]+=1-2*f
        eq2.append(m|(r*rhsbit)); d[p]=-b3
        eq3.append({j:v%3 for j,v in d.items() if v%3})
    def reduce2(m,B):
        for j in sorted(B,reverse=True):
            if m>>j&1: m^=B[j]
        return m
    B2={}
    for m in eq2:
        m=reduce2(m,B2); u=m&(rhsbit-1)
        if u: B2[u.bit_length()-1]=m
        else: assert m==0
    def rank3(rows):
        B={}
        for row in rows:
            d=dict(row)
            while True:
                j=max((k for k in d if k!=p),default=-1)
                if j<0: assert not d; break
                f=d[j]
                if j not in B:
                    B[j]={k:(v*f)%3 for k,v in d.items()}; break
                for k,v in B[j].items():
                    x=(d.get(k,0)-f*v)%3
                    if x: d[k]=x
                    else: d.pop(k,None)
        return len(B)
    r0=rank3(eq3); new=[]
    for x in cert['tagged_exports']:
        if x[0]=='rel':
            _,a,b,s=x; i=ix[tuple(a)]; j=ix[tuple(b)]
            assert i!=j and s in (0,1) and reduce2((1<<i)^(1<<j)^(s*rhsbit),B2)==0
            new.append({i:1,j:1 if s else 2})
        else:
            assert x[0]=='fix'; _,a,s=x; i=ix[tuple(a)]
            assert s in (0,1) and reduce2((1<<i)^(s*rhsbit),B2)==0
            new.append({i:1,p:1 if s else 2})
    r1=rank3(eq3+new)
    assert len(B2)==cert['rounds'][0]['rank2'] and r0==cert['rounds'][0]['rank3']
    assert r1==cert['rounds'][-1]['rank3'] and r1-r0==len(new)
    return {'verified_exports':len(new),'rank2':len(B2),'rank3_before':r0,'rank3_after':r1,'tag_count':p}

if __name__=='__main__':
    with open(sys.argv[1],'rb') as f: raw=f.read()
    with open(sys.argv[2]) as f: cert=json.load(f)
    print(json.dumps(check(raw,cert),sort_keys=True))
