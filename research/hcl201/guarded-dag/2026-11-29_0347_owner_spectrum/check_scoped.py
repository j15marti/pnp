"""Standalone exact replay for torus demand quotient and JOINT tagged energy.
Usage: python check_scoped.py native.eb.json certificate.json
"""
import sys,json,hashlib,itertools as it
from pathlib import Path
raw=Path(sys.argv[1]).read_bytes();c=json.loads(Path(sys.argv[2]).read_text())
assert c['model']=='STRICT-EB4-v1' and c['guard']=='EMPTY' and c['residual']=='ROOT'
assert hashlib.sha256(raw).hexdigest()==c['instance_id'].split(':')[-1] and 8*len(raw)==c['N']
G=json.loads(raw);assert G['format']==c['model'];n=len(G['types']);edges=G['edges'];ports=set();pairs=set();adj=[[] for _ in range(4*n)]
def add(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for a,b,s in edges:
 e=tuple(sorted((a//4,b//4)));assert 0<=a<4*n and 0<=b<4*n and a//4!=b//4 and e not in pairs and a not in ports and b not in ports and s in (0,1);pairs.add(e);ports.update((a,b));add(a,b,s)
assert len(ports)==4*n
for v,t in enumerate(G['types']):
 assert t in ('E','B')
 if t=='E':
  for j in range(1,4):add(4*v,4*v+j,0)
q=c['certificate']
if 'x_prefix' in q:
 assert all(t=='B' for t in G['types']);P=q['prefix'];X=q['x_prefix'];Y=q['y_prefix'];assert len(P)==len(X)==len(Y) and len(set(P))==len(P) and all(b in (0,1) for b in X+Y)
 def tally(ids,word):
  d=[0]*n
  for k,z in zip(ids,word):
   a,b,s=edges[k];d[a//4]+=z;d[b//4]+=z^s
  return d
 A={v for v in range(n) if all(k in P for k,(a,b,s) in enumerate(edges) if v in (a//4,b//4))};C=[k for k,(a,b,s) in enumerate(edges) if (a//4 in A)!=(b//4 in A)];assert sorted(A)==q['completed'] and C==q['cut'];assert any(X[P.index(k)]!=Y[P.index(k)] for k in C);assert tally(P,X)==tally(P,Y)==q['demand'];S=sorted(set(range(len(edges)))-set(P));checks=accept=0
 for word in it.product((0,1),repeat=len(S)):
  z=tally(S,word);x=all(a+b==2 for a,b in zip(z,tally(P,X)));y=all(a+b==2 for a,b in zip(z,tally(P,Y)));assert x==y;checks+=1;accept+=x
 assert checks==q['suffix_comparisons'] and accept==q['accepting_suffixes'] and accept>0
 print(json.dumps({'verified':True,'suffix_comparisons':checks,'accepting_suffixes':accept}))
else:
 pm={};visits=0
 for i in range(4*n):
  if i in pm:continue
  pm[i]=(i,0);todo=[i]
  for a in todo:
   r,s=pm[a]
   for b,t in adj[a]:
    visits+=1
    if b in pm:assert pm[b]==(r,s^t)
    else:pm[b]=(r,s^t);todo.append(b)
 p=q['ports'];groups=q['owner_groups'];assert len(groups)==2 and not set(groups[0])&set(groups[1]);out=[]
 for group in groups+[groups[0]+groups[1]]:
  assert all(G['types'][v]=='B' for v in group);rows=[tuple(pm[4*v+j] for j in range(4)) for v in group];ids={x for row in rows for x,s in row}|{pm[a][0] for a in p};root,sg=pm[p[0]];ids.remove(root);ids=sorted(ids);mins=[None]*4;checked=reject=0
  for w in it.product((0,1),repeat=len(ids)):
   d=dict(zip(ids,w));d[root]=sg;k=[sum(d[x]^s for x,s in row) for row in rows];checked+=1
   if any(a%2 for a in k):reject+=1;continue
   tag=sum((d[pm[a][0]]^pm[a][1])<<j for j,a in enumerate(p[1:]));e=sum(a!=2 for a in k);mins[tag]=e if mins[tag] is None else min(mins[tag],e)
  out.append({'examined':checked,'parity_reject':reject,'mins':mins})
 assert out==q['local_replay'] and out[-1]['mins']==[0,0,0,4]
 print(json.dumps({'verified':True,'signed_traversal_visits':visits,'groups':out}))
