import experiment as E, block_guard as B, json, hashlib, collections as C
from pathlib import Path
P=Path(__file__).parent;name='RANDOM-3CNF-40';raw=(P/(name+'.eb.json')).read_bytes();assert hashlib.sha256(raw).hexdigest()==E.EXPECTED[name][1];net=json.loads(raw);pm,roots,F=E.normalize(net);n=len(roots);G,maps,c=E.contract(n,F)
pins={}
for p,b in zip((10,217,425,496),(1,1,0,0)):
 v,s=pm[p];assert v not in pins or pins[v]==b^s;pins[v]=b^s
assert set(pins)<={v for vs,ws in G for v in vs}
# Choose existing exact projected factor containing full physical carrier scope. No map changes.
i=next(i for i,(vs,ws) in enumerate(G) if set(pins)<=set(vs));vs,ws=G[i];word=sum(pins[v]<<j for j,v in enumerate(vs));comp=word^((1<<len(vs))-1);assert set(vs)==set(pins) and word in ws and comp in ws
out={'chart_sha256':hashlib.sha256(E.ser(G).encode()).hexdigest(),'factor_id':i,'physical_roots':[roots[v] for v in vs],'old_rows':list(ws),'word':word,'complement_word':comp,'modes':{}}
for mode,removed in [('baseline',set()),('one',{word}),('complement',{word,comp})]:
 H=G.copy();H[i]=(vs,tuple(w for w in ws if w not in removed));d=[3]*n;m=[0];alive=E.gac(E.tables(H),d,m);assert alive
 s=E.run_search(n,H,[],2_000_000);assert s['status']=='UNSAT';ok,replay=E.verify(n,H,[],s['proof']);assert ok
 status,w,work,info=B.solve(H);out['modes'][mode]=dict(rows=len(H[i][1]),chart_sha256=hashlib.sha256(E.ser(H).encode()).hexdigest(),nodes=s['nodes'],work=s['work'],replay=replay,early_gac=m[0],block_status=status,block_info=info,proof=s['proof'])
(P/'inplace-results.json').write_text(E.ser(out));print({**out,'modes':{k:{x:y for x,y in v.items() if x!='proof'} for k,v in out['modes'].items()}})
