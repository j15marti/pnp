"""Replay source-certified frontier relation, failed-arm follow-up, and contracted tree."""
from compact_check import *
raw,pr,cr=(Path(p).read_bytes() for p in sys.argv[1:4]);p=json.loads(pr);c=json.loads(cr)
assert c['parent_sha256']==H(pr) and c['instance']==p['instance'] and c['N']==p['N'] and c['guard']==p['guard']=='EMPTY' and c['residual']==p['residual']=='ROOT' and c['chart_hash']==p['chart_hash']
verify(raw,p);F,n,free,h,_=chart(raw);d=P(n);m=C.Counter()
for i,j,s in p['new']:assert d.join(i,j,s)==(True,True)
assert close(F,d,m);a,b,s=c['new'];assert c['probe']==[a,b];bad=d.copy();assert bad.join(a,b,1^s)[0];assert not close(F,bad,m)
assert c['original_port_relation']==[free[a],free[b],s]
# consumer-side contraction with only the parent relations; preserve canonical minimum representatives
q=P(n)
for i,j,s0 in p['new']:assert q.join(i,j,s0)[0]
groups=C.defaultdict(list)
for i,j in enumerate(q.a):groups[j].append(i)
rr={j:(min(v),q.s[min(v)]) for j,v in groups.items()};G={}
for j,f in F.items():
 z={(rr[q.a[i]][0],q.s[i]^s0^rr[q.a[i]][1]) for i,s0 in f}
 if not any((i,s0^1) in z for i,s0 in z):G[j]=z
b=C.Counter();J=eliminate(G,b);assert not replay(J,n,c['contracted_tree'],b)
print(json.dumps({'certificate_sha256':H(cr),'parent_sha256':H(pr),'new_original_port_relation':c['original_port_relation'],'followup_check':dict(m),'hybrid_tree_check':dict(b)}))
