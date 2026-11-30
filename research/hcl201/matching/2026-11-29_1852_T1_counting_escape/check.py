# Independently regenerate BAL-NEAR-v1 and compute exact weighted counts.
import itertools as it, hashlib, json, math, time, tracemalloc
B=list(it.product((0,1),repeat=3))
def S(l,a,b,c):return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
def P(l,a,b,c):return [(l[0],a,-b),(l[1],b,c),(l[2],-a,c),(a,-b,-c),(-a,b,-c)]
def val(l,x):return x[abs(l)] ^ (l<0)
def good(F,x):return all(any(val(l,x) for l in c) for c in F)
ST,PT=[{v:sum(good(f((1,2,3),4,5,6),(0,)+v+z) for z in B) for v in B} for f in (S,P)]
def make(extra,sat):
 F=[tuple(v if not (k>>i)&1 else -v for i,v in enumerate((1,2,3))) for k in range(8)]
 if sat:F[7]=F[0]
 n=3
 for _ in range(extra):F.append((1,n+1,n+2));n+=2
 s,p,q=n+1,n+2,n+3;gn=q;G=[]
 for a,b,c in F:
  for _ in range(2):gn+=1;G.extend([(s,a,gn),(-gn,b,c)])
 for u in (p,-p):
  for v in (q,-q):G.append((-s,u,v))
 H=[];ports=[];groups=[[] for _ in range(gn+1)];h=0
 for c in G:
  row=[]
  for l in c:
   h+=1;groups[abs(l)].append(h);row.append(h if l>0 else -h);ports.append(-row[-1])
  H.append(tuple(row))
 A=0
 for g in groups:
  if not g:continue
  assert len(g)>=2
  for j,u in enumerate(g):
   v=g[(j+1)%len(g)];a,z=h+1,h+2;h+=2;H.append((-u,v,-a));ports.append(-a);A+=1
   for l in ((a,z,z),(a,-z,-z)):
    H.extend(S(l,h+1,h+2,h+3));h+=3
 for i in range(0,len(ports),3):H.extend(P(ports[i:i+3],h+1,h+2,h+3));h+=3
 d=[[0,0] for _ in range(h+1)]
 for c in H:
  assert len(set(map(abs,c)))==3
  for l in c:d[abs(l)][int(l<0)]+=1
 assert all(x==[2,2] for x in d[1:]) and 3*len(H)==4*h and len(set(tuple(sorted(c)) for c in H))==len(H)
 return F,n,H,h,A,len(G)
def enc(F,n):return (f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def w(v):return PT[tuple(1-z for z in v)] if any(v) else 0
def factor(v):
 a,b,c=v
 return sum(w((0,a,t))*w((1-t,b,c)) for t in (0,1))**2
for v in B:
 a,b,c=v;raw=0
 for t in (0,1):
  if (a or t) and ((not t) or b or c):
   raw+=sum(good(P((1,2,3),4,5,6),(0,1,1-a,1-t)+z) and good(P((1,2,3),4,5,6),(0,t,1-b,1-c)+y) for z in B for y in B)
 assert factor(v)==raw**2
assert sum(ST[(1,z,z)]*ST[(1,1-z,1-z)] for z in (0,1))==24
G0=sum(math.prod(w((1,u^(i<0),v^(j<0))) for i in (1,-1) for j in (1,-1)) for u,v in it.product((0,1),repeat=2))
rows=[]
for extra in (0,4,16,64,256):
 for sat in (False,True):
  tracemalloc.start();start=time.perf_counter();F,n,H,h,A,g=make(extra,sat);src,target=enc(F,n),enc(H,h)
  W=0;Z=0
  for x in B:
   x=(0,)+x;prod=math.prod(factor(tuple(val(l,x) for l in c)) for c in F[:8]);base=int(all(any(val(l,x) for l in c) for c in F[:8]));leaf=sum(factor((x[1],b,c)) for b,c in it.product((0,1),repeat=2));W+=prod*leaf**extra;Z+=base*(4 if x[1] else 3)**extra
  C=24**A*2**(A//3)*G0*W
  if extra<=4:assert Z==sum(good(F,(0,)+x) for x in it.product((0,1),repeat=n))
  _,peak=tracemalloc.get_traced_memory();tracemalloc.stop()
  rows.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),sourceSha256=sha(src),sha256=sha(target),N=8*len(target),n=h,m=len(H),source_count_bits=Z.bit_length(),balanced_count_bits=C.bit_length(),balanced_count_hex_sha256=sha(format(C,'x').encode()),balanced_count_mod_1000000007=C%1000000007,source_count=str(Z),truncated_k1=min(h,C),truncated_k2=min(h*h,C),elapsed_s=round(time.perf_counter()-start,4),peak_python_bytes=peak))
print(json.dumps(dict(S={''.join(map(str,k)):v for k,v in ST.items()},P={''.join(map(str,k)):v for k,v in PT.items()},guard_factor=G0,clause_weights={''.join(map(str,v)):factor(v) for v in B},rows=rows),indent=2))
