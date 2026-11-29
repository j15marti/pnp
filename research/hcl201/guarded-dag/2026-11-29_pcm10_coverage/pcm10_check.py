"""Independent BFS and Cartesian projection replay of the guarded pilot."""
import json,itertools,collections,hashlib
from pathlib import Path
import experiment as E
import independent as I
P=Path(__file__).parent
R=json.loads((P/'pcm10-results.json').read_text())
out={}
for name in I.expected:
    rec=R['native'][name];pm,F,m=I.source(name);net=json.loads((P/(name+'.eb.json')).read_bytes());pp,roots,src=E.normalize(net)
    mapping={pm[p][0]:(i,pm[p][1]) for i,p in enumerate(roots)}
    for p,(v,s) in pm.items():
        i,t=mapping[v];assert pp[p]==(i,s^t);m['port_map_checks']+=1
    def convert(v,W):
        dest=tuple(sorted(mapping[x][0] for x in v));out=set()
        for w in W:
            d={mapping[x][0]:b^mapping[x][1] for x,b in zip(v,w)};out.add(tuple(d[x] for x in dest))
        return dest,out
    orig=[convert(v,W) for v,W in F]
    def key(v,W):return (tuple(v),tuple(sorted(W)))
    lookup={key(v,W):W for v,W in orig}
    F0=[]
    for v,W,_ in src:
        w={tuple(x>>j&1 for j in range(len(v))) for x in W};assert key(v,w) in lookup;F0.append((tuple(v),w))
    assert len(F0)==len(lookup)
    def replay(pins,proof):
        G=src+[([v],[b],[]) for v,b in pins];projected,maps,_=E.contract(len(roots),G)
        F=dict(enumerate(F0+[((v,),{(b,)}) for v,b in pins]));k=len(F)
        for v,scope,lift in maps:
            ids=[i for i,(s,W) in F.items() if v in s];assert ids and len(ids)<=2
            assert set(scope)==set().union(*(set(F[i][0]) for i in ids))-{v};T=set()
            for words in itertools.product(*(F[i][1] for i in ids)):
                d={};ok=True
                for i,w in zip(ids,words):
                    for x,b in zip(F[i][0],w):
                        m['join_reads']+=1
                        if x in d and d[x]!=b:ok=False
                        d[x]=b
                if ok:T.add(tuple(d[x] for x in scope))
            for z,b in lift.items():
                d=dict(zip(scope,[(z>>j)&1 for j in range(len(scope))]));d[v]=b
                assert all(tuple(d[x] for x in F[i][0]) in F[i][1] for i in ids)
                m['lift_checks']+=1
            assert {sum(b<<j for j,b in enumerate(w)) for w in T}==set(lift)
            for i in ids:del F[i]
            F[k]=(tuple(scope),T);k+=1
        assert sorted(key(v,W) for v,W in F.values())==sorted(key(v,{tuple(w>>j&1 for j in range(len(v))) for w in W}) for v,W in projected)
        fac=list(F.values())
        def walk(d,p):
            change=True
            while change:
                change=False
                for vs,W in reversed(fac):
                    live=[]
                    for w in W:
                        m['row_checks']+=1
                        if all(b in d[v] for v,b in zip(vs,w)):live.append(w)
                    if not live:return True
                    for j,v in enumerate(vs):
                        z=d[v]&{w[j] for w in live}
                        if z!=d[v]:d[v]=z;change=True
            if p[0]!='B':return False
            v=p[1]
            if len(d[v])==1:return walk(d.copy(),p[2+next(iter(d[v]))])
            for b in (0,1):
                q=d.copy();q[v]={b}
                if not walk(q,p[2+b]):return False
            return True
        assert walk({v:{0,1} for v in range(len(roots))},proof)
    replay([],rec['baseline_proof'])
    for c in rec['children']:
        assert c['pins']==[[pp[rec['gauge_port']][0],pp[rec['gauge_port']][1]],[pp[rec['guard_port']][0],pp[rec['guard_port']][1]^c['bit']]]
        replay(c['pins'],c['proof'])
    assert {c['bit'] for c in rec['children']}=={0,1} and pp[rec['gauge_port']][0]!=pp[rec['guard_port']][0]
    out[name]=dict(m);print(name,out[name],flush=True)
(P/'pcm10-check-results.json').write_text(E.ser(out))
