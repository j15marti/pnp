"""Independent finite native decision replay. Python stdlib; run with exact .eb.json path and expected full SHA256. No imported clauses or source maps."""
import sys,json,hashlib,itertools,collections

def check(raw,expected,widthcap=14):
 assert hashlib.sha256(raw).hexdigest()==expected
 net=json.loads(raw);T=net['types'];n=4*len(T);assert net['format']=='STRICT-EB4-v1';assert set(T)<={'E','B'}
 A=[[] for _ in range(n)];ports=set();edges=set()
 def edge(a,b,s):A[a].append((b,s));A[b].append((a,s))
 for a,b,s in net['edges']:
  e=tuple(sorted((a//4,b//4)));assert 0<=a<n and 0<=b<n and e[0]!=e[1] and e not in edges and a not in ports and b not in ports and s in (0,1);edges.add(e);ports.update((a,b));edge(a,b,s)
 assert len(ports)==n
 for i,t in enumerate(T):
  if t=='E':
   for j in range(1,4):edge(4*i,4*i+j,0)
 R=[-1]*n;D=[0]*n
 for i in range(n):
  if R[i]>=0:continue
  R[i]=i;Q=[i]
  while Q:
   a=Q.pop()
   for b,s in A[a]:
    if R[b]<0:R[b]=i;D[b]=D[a]^s;Q.append(b)
    elif D[b]!=D[a]^s:return {'status':'UNSAT','reason':'parity cycle'}
 F=set()
 for i,t in enumerate(T):
  if t!='B':continue
  S=tuple(sorted(set(R[4*i:4*i+4])));r=[]
  for w in range(1<<len(S)):
   if sum((w>>S.index(R[p])&1)^D[p] for p in range(4*i,4*i+4))==2:r.append(w)
  F.add((S,tuple(r)))
 cnt=collections.Counter(v for S,r in F for v in S);low={v for v,c in cnt.items() if c<=2};anchor=10;assert R[anchor]==anchor and D[anchor]==0 and anchor not in low
 G=[];work=0;trace=[];sections=[]
 for S,r in sorted(F):
  if anchor in S:
   j=S.index(anchor);r=tuple((w&((1<<j)-1))|((w>>(j+1))<<j) for w in r if not(w>>j&1));S=tuple(v for v in S if v!=anchor)
  G.append((S,set(r)))
 def bucket(v,I,B):
  nonlocal G,work
  J={a:j for j,a in enumerate(B)};out={}
  for w in range(1<<len(B)):
   for b in (0,1):
    for i in I:
     S,r=G[i];work+=1
     if sum((b if a==v else w>>J[a]&1)<<j for j,a in enumerate(S)) not in r:break
    else:out[w]=b;break
  trace.append([v,len(B),len(out)]);sections.append((v,B,out));G=[g for i,g in enumerate(G) if i not in I]+[(B,set(out))]
 def choose(V):
  options=[]
  for v in V:
   I=[i for i,(S,r) in enumerate(G) if v in S];B=tuple(sorted(set().union(*(set(G[i][0]) for i in I))-{v}));options.append((len(B),v,I,B))
  return min(options)
 while low:
  w,v,I,B=choose(low)
  if w>widthcap:return {'status':'UNKNOWN','width':w,'trace':trace,'tests':work}
  bucket(v,I,B);low.remove(v)
  if not G[-1][1]:return {'status':'UNSAT','trace':trace,'tests':work}
 V={v for S,r in G for v in S}
 while V:
  w,v,I,B=choose(V)
  if w>widthcap:return {'status':'UNKNOWN','width':w,'trace':trace,'tests':work}
  bucket(v,I,B);V.remove(v)
  if not G[-1][1]:return {'status':'UNSAT','trace':trace,'tests':work}
 assert all(r for S,r in G)
 x={anchor:0}
 for v,B,out in reversed(sections):x[v]=out[sum(x[a]<<j for j,a in enumerate(B))]
 bits=[x.get(R[a],0)^D[a] for a in range(n)]
 assert all(bits[a]^bits[b]==s for a,b,s in net['edges'])
 assert all(len(set(bits[4*i:4*i+4]))==1 if t=='E' else sum(bits[4*i:4*i+4])==2 for i,t in enumerate(T))
 return {'status':'SAT','trace':trace,'tests':work,'bits':bits}
if __name__=='__main__':print(json.dumps(check(open(sys.argv[1],'rb').read(),sys.argv[2]),separators=(',',':')))
