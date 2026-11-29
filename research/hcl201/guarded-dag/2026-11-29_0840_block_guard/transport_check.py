"""Independent structural transport audit of retained physical probe bits and exact projection maps."""
import hashlib,json,itertools as I,collections as C
from pathlib import Path
import experiment as E, independent as Q
P=Path(__file__).parent;name='RANDOM-3CNF-40';raw=(P/(name+'.eb.json')).read_bytes();assert hashlib.sha256(raw).hexdigest()==E.EXPECTED[name][1]
net=json.loads(raw);pm,roots,F=E.normalize(net);H,maps,checks=E.contract(len(roots),F);q,rows,source=Q.source(name)
# BFS checks all DSU port labels/signs, and that normalized factor relation is exactly the native balance relation.
assert len(set(q[r][0] for r in roots))==len(roots)
for p,(v,s) in enumerate(pm):assert q[p]==(q[roots[v]][0],q[roots[v]][1]^s)
translate={q[r][0]:(i,q[r][1]) for i,r in enumerate(roots)}
R=set()
for vs,W in rows:
 a=tuple(sorted(translate[v][0] for v in vs));T=[]
 for w in W:
  d={translate[v][0]:b^translate[v][1] for v,b in zip(vs,w)};T.append(sum(d[v]<<j for j,v in enumerate(a)))
 R.add((a,tuple(sorted(T))))
assert R=={(tuple(vs),tuple(sorted(ws))) for vs,ws,ids in F}
# Independent Cartesian join replay uses producer's exact elimination order but validates every full local relation and reverse map.
D={i:(tuple(vs),{tuple((w>>j)&1 for j in range(len(vs))) for w in ws}) for i,(vs,ws,_) in enumerate(F)};nextid=len(D);m=C.Counter()
for v,out,pr in maps:
 ids=[i for i,(vs,W) in D.items() if v in vs];assert ids and len(ids)<=2
 scope=tuple(sorted(set().union(*(set(D[i][0]) for i in ids))));assert tuple(x for x in scope if x!=v)==out;assert len(scope)<=8
 ext=C.defaultdict(set)
 for ws in I.product(*(D[i][1] for i in ids)):
  d={};ok=True
  for i,w in zip(ids,ws):
   for x,b in zip(D[i][0],w):
    m['join_reads']+=1
    if x in d and d[x]!=b:ok=False
    d[x]=b
  if ok:ext[tuple(d[x] for x in out)].add(d[v])
 assert set(pr)=={sum(b<<j for j,b in enumerate(w)) for w in ext}
 for w,possible in ext.items():assert pr[sum(b<<j for j,b in enumerate(w))] in possible;m['reverse_choices']+=1
 for i in ids:del D[i]
 D[nextid]=(out,set(ext));nextid+=1;m['eliminations']+=1
assert [(vs,tuple(sorted(sum(b<<j for j,b in enumerate(w)) for w in W))) for vs,W in D.values()]==H
cert=json.loads((P/'sample.cert.json').read_text());pins={}
for p,b in cert['probe']:
 v,s=pm[p];assert v not in pins or pins[v]==b^s;pins[v]=b^s
out=json.loads((P/'inplace-results.json').read_text());i=out['factor_id'];vs,ws=H[i];assert set(vs)==set(pins) and out['physical_roots']==[roots[v] for v in vs]
w=sum(pins[v]<<j for j,v in enumerate(vs));assert w==out['word'] and w in ws;comp=w^((1<<len(vs))-1);assert comp==out['complement_word'] and comp in ws
for mode,rm in [('baseline',set()),('one',{w}),('complement',{w,comp})]:
 T=H.copy();T[i]=(vs,tuple(a for a in ws if a not in rm));assert hashlib.sha256(E.ser(T).encode()).hexdigest()==out['modes'][mode]['chart_sha256']
print(json.dumps({'source':dict(source),'transport':dict(m),'physical_port_checks':len(pm),'factor_rows_checked':len(F),'retained_scope':list(vs),'forbidden_words':[w,comp],'status':'VERIFIED'},sort_keys=True))
