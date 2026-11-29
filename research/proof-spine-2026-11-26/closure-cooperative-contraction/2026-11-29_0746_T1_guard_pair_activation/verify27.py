"""Replay emitted T1-27 certificate using scalar set closure, never calling mask discovery or pair scanner."""
import json,sys,itertools as I
from pathlib import Path
import replay15 as v,t119 as t,guard27 as g

def verify(name):
 raw=Path(name+'.eb.json').read_bytes();cn=Path(name+'.cnf').read_bytes();cr=Path(name+'.guard27.json').read_bytes();c=json.loads(cr);assert (v.H(raw),len(raw)*8,v.H(cn),len(cn)*8)==t.AUTH[name];assert c['instance_id']=='STRICT-EB4-v1:sha256:'+v.H(raw) and c['N']==8*len(raw) and c['guard']=='EMPTY' and c['residual']=='ROOT'
 F0,p=v.source(json.loads(raw));X,R,T,ct=v.chart(F0,p);F=[(tuple(q['B']),tuple(W)) for q,W in zip(R,T)];m=t.Meter(30000000);A=g.scalar(F,None,m);G=[(B,tuple(w for w,z in zip(W,S) if z)) for (B,W),S in zip(F,A)];assert v.H(v.enc(G))==c['chart_sha'] and v.H(v.enc(p))==c['port_map_sha'];cert=c['certificate'];seed=cert['seed'];assert list(G[seed][0])==cert['seed_scope'] and list(G[seed][1])==cert['guard_words'] and R[seed]['owners']==cert['seed_owners'];assert cert['factor_map']==[dict(owners=q['owners'],scope=list(B)) for q,(B,W) in zip(R,G)];V=g.scalar(G,seed,m);valid=(1<<len(G[seed][1]))-1
 for S in V:
  u=0
  for z in S:u|=z
  valid&=u
 assert valid==cert['valid_mask'];V=[[a&valid for a in S] for S in V];zero=set();pairs=set()
 def tagged(i,w):return V[i][G[i][1].index(w)]
 for row in cert['zero_rows']:
  i,w=row['factor'],row['word'];assert row['scope']==list(G[i][0]) and row['owners']==R[i]['owners'] and row['mask']==tagged(i,w)==0;assert (i,w) not in zero;zero.add((i,w));m.tick('unary_check')
 for i,w,j,z in cert['pair_exclusions']:
  assert i>j and i!=seed and j!=seed and tagged(i,w) and tagged(j,z) and not (tagged(i,w)&tagged(j,z));B,D=G[i][0],G[j][0];assert all((w>>B.index(x)&1)==(z>>D.index(x)&1) for x in set(B)&set(D));assert (i,w,j,z) not in pairs;pairs.add((i,w,j,z));m.tick('pair_check')
 return dict(name=name,certificate_sha256=v.H(cr),source_tests=ct,verified_rows=len(zero),verified_pairs=len(pairs),checker_events=m.n)
if __name__=='__main__':
 for n in sys.argv[1:]:print(json.dumps(verify(n)))
