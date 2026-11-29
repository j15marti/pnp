"""Standalone independent proof checker for the scoped K5 cross-field certificate."""
import hashlib,json,sys,itertools
from pathlib import Path
b=Path(sys.argv[1] if len(sys.argv)>1 else 'k5-certificate.json').read_bytes();c=json.loads(b);g=c['source'];src=(json.dumps(g,separators=(',',':'))+'\n').encode();assert c['instance_id']=='STRICT-EB4-v1:sha256:'+hashlib.sha256(src).hexdigest();assert c['N_bits']==len(src)*8 and c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and not c['parents'];assert g['format']=='STRICT-EB4-v1';n=4*len(g['types']);adj=[[] for i in range(n)];assert sorted(x for a,b,s in g['edges'] for x in (a,b))==list(range(n));assert len({tuple(sorted((a//4,b//4))) for a,b,s in g['edges']})==len(g['edges'])
def edge(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for a,b,s in g['edges']:assert a//4!=b//4 and s in (0,1);edge(a,b,s)
for i,t in enumerate(g['types']):
 assert t in 'EB'
 if t=='E':
  for j in range(1,4):edge(4*i,4*i+j,0)
p=[None]*n
for r in range(n):
 if p[r] is not None:continue
 p[r]=[r,0];Q=[r]
 for i in Q:
  for j,s in adj[i]:
   z=[r,p[i][1]^s]
   if p[j] is None:p[j]=z;Q.append(j)
   else:assert p[j]==z
assert p==c['port_map'];ids=sorted({a for a,s in p});assert ids==c['carrier_ids'];owners=[i for i,t in enumerate(g['types']) if t=='B'];assert owners==c['balance_owner_ids'];A=[];P=[]
for i in owners:
 row=p[4*i:4*i+4];a=[sum((-1)**s for x,s in row if x==j)%3 for j in ids];A.append(a);P.append(([sum(x==j for x,s in row)%2 for j in ids],sum(s for x,s in row)%2))
assert A==c['ternary_rows'];coef=c['coefficients'];assert [sum(z*a[j] for z,a in zip(coef,A))%3 for j in range(len(ids))]==[2,1,0,0];assert ids[:2]==[0,5];assert c['conclusion']=='x_0 XOR x_5 = 0'
# Bare parity does not imply the new row; exact source balance does.
parity=[u for u in itertools.product((0,1),repeat=len(ids)) if all(sum(x*y for x,y in zip(q,u))%2==s for q,s in P)];assert any(u[0]!=u[1] for u in parity)
w=c['witness_ports'];assert len(w)==n and set(w)<={0,1};assert all(w[a]^w[b]==s for a,b,s in g['edges']);assert all((len(set(w[4*i:4*i+4]))==1 if t=='E' else sum(w[4*i:4*i+4])==2 for i,t in enumerate(g['types']));assert w[0]==w[5]
print('VERIFIED: native SAT witness; unconditional ternary row identity; binary parity independence')
