import hashlib,itertools,json,time,resource
def guard(F,n):
 s,p,q=n+1,n+2,n+3; G=[]; section={i:i for i in range(1,n+1)};section.update({s:'0',p:'0',q:'0'});t=q
 for a,b,c in F:
  for _ in range(2):
   t+=1;G.extend([(s,a,t),(-t,b,c)]);section[t]=-a
 for u,v in itertools.product([p,-p],[q,-q]):G.append((-s,u,v))
 return G,t,section,s
def flip(a):return str(1-int(a)) if isinstance(a,str) else -a
def balance(G,gn):
 B=[];groups=[[] for _ in range(gn+1)];sec=[None];ports=[]
 def new(x):sec.append(x);return len(sec)-1
 def S(l,a,b,c):return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
 def P(l,a,b,c):return [(l[0],a,-b),(l[1],b,c),(l[2],-a,c),(a,-b,-c),(-a,b,-c)]
 for C in G:
  row=[]
  for l in C:
   a=new(abs(l));groups[abs(l)].append(a);row.append(a if l>0 else -a);ports.append(-row[-1])
  B.append(tuple(row))
 for g in groups[1:]:
  if not g:continue
  assert len(g)>=2
  for u,v in zip(g,g[1:]+g[:1]):
   a,z=new('1'),new('0');B.append((-u,v,-a));ports.append(-a)
   for l in [(a,z,z),(a,-z,-z)]:B.extend(S(l,new('1'),new('0'),new('0')))
 for i in range(0,len(ports),3):B.extend(P(ports[i:i+3],new('1'),new('1'),new('1')))
 return B,sec
def dimacs(F,n):return (f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,C))+' 0\n' for C in F)).encode()
def h(b):return hashlib.sha256(b).hexdigest()
def val(l,x):return x[abs(l)] if l>0 else 1-x[abs(l)]
def stats(B,x):
 c=[0]*4;Q=T=0
 for C in B:
  a,b,d=[2*val(l,x)-1 for l in C];c[(a+b+d+3)//2]+=1;Q+=a*b+a*d+b*d;T+=a*b*d
 m=len(B);assert sum(i*v for i,v in enumerate(c))==3*m//2;assert 8*c[0]==m+Q-T;assert c[2]+2*c[3]==m//2+c[0]
 return c,Q,T
def run():
 rows=[];checks=0;start=time.perf_counter()
 for extra in [0,4,16,64,256]:
  for sat in [False,True]:
   F=[tuple(-v if k>>(v-1)&1 else v for v in [1,2,3]) for k in range(8)]
   if sat:F[7]=F[0]
   n=3
   for _ in range(extra):F.append((1,n+1,n+2));n+=2
   G,gn,gs,s=guard(F,n);B,sec=balance(G,gn);nv=len(sec)-1
   counts=[[0,0] for _ in sec];seen=set()
   for C in B:
    assert len(set(map(abs,C)))==3 and tuple(sorted(C)) not in seen;seen.add(tuple(sorted(C)))
    for l in C:counts[abs(l)][l<0]+=1
   assert all(c==[2,2] for c in counts[1:]) and 3*len(B)==4*nv
   ss=[None]+[gs[v] if isinstance(v,int) else v for v in sec[1:]]
   source=set(tuple(sorted(C)) for C in F);nontrivial=0
   for C in B:
    P=[ss[abs(l)] if l>0 else flip(ss[abs(l)]) for l in C]
    if '1' not in P and not any(isinstance(l,int) and -l in P for l in P):
     assert tuple(sorted(l for l in P if l!='0')) in source;nontrivial+=1
    checks+=1
   assert nontrivial==2*len(F)
   x=[0]*(gn+1);x[s]=1
   near=[0]+[x[v] if isinstance(v,int) else int(v) for v in sec[1:]]
   c,Q,T=stats(B,near);assert c[0]==1
   source_x=[0]+[1]*n;yes=[0]+[int(v) if isinstance(v,str) else val(v,source_x) for v in ss[1:]]
   yc,yQ,yT=stats(B,yes);assert yc[0]==(0 if sat else 2)
   if not sat:assert all(sum(not any(val(l,[0,*z]) for l in C) for C in F[:8])==1 for z in itertools.product([0,1],repeat=3))
   b=dimacs(B,nv);src=dimacs(F,n)
   rows.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),sha256=h(b),N=8*len(b),sourceSha256=h(src),nearSha256=h(''.join(map(str,near[1:])).encode()),satSha256=h(''.join(map(str,yes[1:])).encode()) if sat else None,counts=c,Q=Q,T=T,sectionNontrivial=nontrivial))
 return dict(rows=rows,sectionChecks=checks,seconds=time.perf_counter()-start,peakRSSKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
def recognize(B,n):
 assert len(B)%44==0;g=len(B)//44;assert g>=8 and (g-4)%4==0
 p=list(range(3*g+1))
 def root(x):
  while p[x]!=x:p[x]=p[p[x]];x=p[x]
  return x
 first=[]
 for j in range(3*g):
  a,b,c=B[g+11*j];assert a<0<b and 1<=-a<=3*g and 1<=b<=3*g
  first.append(-a);p[root(-a)]=root(b)
 idx={}
 for a in first:
  r=root(a)
  if r not in idx:idx[r]=len(idx)+1
 G=[tuple(idx[root(abs(l))]*(1 if l>0 else -1) for l in C) for C in B[:g]]
 F=[]
 for i in range(0,g-4,4):
  a,b=G[i:i+2];F.append((a[1],b[1],b[2]))
 sn=max(abs(l) for C in F for l in C);GG,gn,gs,s=guard(F,sn);BB,sec=balance(GG,gn)
 assert GG==G and BB==B and len(sec)-1==n
 return F,sn,sec,gs,s
def solve_parity(F,n):
 packets={}
 for C in F:
  key=tuple(sorted(map(abs,C)));word=sum((l<0)<<key.index(abs(l)) for l in C);packets.setdefault(key,set()).add(word)
 basis={};xor=0
 for key,S in packets.items():
  assert len(S)==4 and len({s.bit_count()%2 for s in S})==1
  rhs=1-next(iter(S)).bit_count()%2;mask=sum(1<<(i-1) for i in key)
  while mask:
   j=mask.bit_length()-1
   if j not in basis:basis[j]=(mask,rhs);break
   a,b=basis[j];mask^=a;rhs^=b;xor+=1
  if not mask and rhs:return None,xor
 x=0
 for j,(mask,rhs) in sorted(basis.items()):
  if ((mask&x).bit_count()%2)!=rhs:x|=1<<j
 return [0]+[(x>>i)&1 for i in range(n)],xor
def ladder(k,odd):
 edges=[]
 for i in range(k):edges.extend([(i,(i+1)%k),(i+k,(i+1)%k+k),(i,i+k)])
 adj=[[] for _ in range(2*k)]
 for i,(a,b) in enumerate(edges,1):adj[a].append(i);adj[b].append(i)
 F=[]
 for i,a in enumerate(adj):
  rhs=int(odd and i==0)
  for w in range(8):
   if w.bit_count()%2!=rhs:F.append(tuple(-v if w>>j&1 else v for j,v in enumerate(a)))
 return F,len(edges)
def escape_test():
 rows=[];start=time.perf_counter()
 for k in [3,4,8,16,32,64]:
  for odd in [False,True]:
   F,n=ladder(k,odd);G,gn,gs,s=guard(F,n);B,sec=balance(G,gn)
   FF,nn,sec,gs,s=recognize(B,len(sec)-1);assert FF==F and nn==n
   sol,xors=solve_parity(FF,nn);assert (sol is None)==odd
   if sol is not None:
    ss=[None]+[gs[v] if isinstance(v,int) else v for v in sec[1:]]
    x=[0]+[int(v) if isinstance(v,str) else val(v,sol) for v in ss[1:]];assert stats(B,x)[0][0]==0
   b=dimacs(B,len(sec)-1);rows.append(dict(k=k,odd=odd,N=8*len(b),sha256=h(b),xors=xors,clauses=len(B)))
 return dict(rows=rows,seconds=time.perf_counter()-start,peakRSSKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
if __name__=='__main__':print(json.dumps({'common':run(),'parity':escape_test()},indent=2))
