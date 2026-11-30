import itertools as it, hashlib, json, time, heapq, resource, sys
from collections import Counter

def generate(L,yes):
 q=15+3*L*L; n=q+45
 C=[(i,-(i%q+1),-((i+1)%q+1)) for i in range(1,q)]
 C += [(4,5,7),(6,8,11),(9,10,12)]
 for r in range(L):
  for c in range(L):
   a=13+3*(r*L+c); b=14+3*(((r+1)%L)*L+c); C.append((a,b,a+2))
 ports=[]
 for j in range(3):
  off=q+15*j; core=[]
  for k,(l0,l1,l2) in enumerate([(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]):
   if yes and j==1 and k in (0,2): l0=-l0
   a,b,c=4+3*k,5+3*k,6+3*k
   core += [(l0,-a,b),(l1,-b,c),(l2,a,-c),(a,b,c),(-a,-b,-c)]
  core.remove((4,5,6)); C += [tuple((abs(v)+off)*(1 if v>0 else -1) for v in row) for row in core]; ports.append((off+4,off+5,off+6))
 (a,b,c),(d,e,f),(h,i,j)=ports
 C += [(a,1,3),(b,c,2),(d,q,-1),(e,f,-2),(h,q-2,q),(i,j,q-1)]
 assert len(C)*3==4*n and len(set(tuple(sorted(c)) for c in C))==len(C)
 cnt=Counter(v for c in C for v in c); assert all(cnt[v]==cnt[-v]==2 for v in range(1,n+1)); assert all(len(set(map(abs,c)))==3 for c in C)
 return n,C

def mul(a,b):return (a[0]*b[0],a[0]*b[1]+a[1]*b[0])

def solve(n,C,e,cap=5):
 # Nonnegative exact degree-one polynomials. No original-variable assignments discarded.
 F={}; base=0; delta=[[0,0] for _ in range(n+1)]; pending=set(); adj=[set() for _ in range(n+1)]; active=set(range(1,n+1)); heap=[]; stats=Counter(); nextid=0
 def contribution(s,t,sign):
  nonlocal base
  def degree(x):return 0 if x[0] else 1 if x[1] else 2
  ds=list(map(degree,t));a=min(ds);base+=sign*a
  for j,v in enumerate(s):
   for b in (0,1):delta[v][b]+=sign*(min(ds[x] for x in range(len(t)) if (x>>j)&1==b)-a)
   pending.add(v)
  stats['min_rows_scanned']+=len(t)*(1+2*len(s))
 def add(s,t):
  nonlocal nextid
  i=nextid;nextid+=1; F[i]=(s,t)
  for v in s: adj[v].add(i)
  stats['rows_written']+=len(t)
  contribution(s,t,1)
  return i
 def remove(i):
  s,t=F.pop(i);contribution(s,t,-1)
  for v in s:adj[v].remove(i)
 def neighbors(v):return set().union(*(F[i][0] for i in adj[v]))-{v} if adj[v] else set()
 def push(v):
  if v in active:heapq.heappush(heap,(len(neighbors(v)),v))
 def proj(s,u):return [s.index(v) for v in u]
 def idx(x,p):return sum(((x>>j)&1)<<k for k,j in enumerate(p))
 for c in C:
  s=tuple(sorted(map(abs,c)));t=[]
  for x in range(1<<len(s)):
   sat=any(bool((x>>s.index(abs(v)))&1)==(v>0) for v in c);t.append((1,0) if sat else (0,1))
  add(s,t)
 for v in active:push(v)
 def eliminate(v):
  fs=list(adj[v]); S=tuple(sorted(neighbors(v)|{v})); R=tuple(x for x in S if x!=v); p=[proj(S,F[i][0]) for i in fs]; rr=proj(S,R); t=[(0,0)]*(1<<len(R))
  for x in range(1<<len(S)):
   y=(1,0)
   for i,pp in zip(fs,p):y=mul(y,F[i][1][idx(x,pp)]);stats['products']+=1
   z=idx(x,rr); t[z]=(t[z][0]+y[0],t[z][1]+y[1]);stats['additions']+=1
  for i in fs:remove(i)
  active.remove(v);add(R,t);stats['eliminated']+=1
  for w in R:push(w)
 def minimum(t):return 0 if any(x[0] for x in t) else 1 if any(x[1] for x in t) else 2
 def filter_and_pin(v,b):
  fs=list(adj[v]); affected=set()
  for i in fs:
   s,t=F[i];R=tuple(w for w in s if w!=v);p=s.index(v);out=[x for j,x in enumerate(t) if (j>>p)&1==b]; remove(i);add(R,out);affected.update(R)
  active.remove(v);stats['forced']+=1
  for w in affected:push(w)
 # Bounded elimination plus budget-consistency. Each factor has disjoint clause ownership.
 # Conditional lower bound: base + sum of incident minimum increments.
 prev=-1
 while True:
  while heap:
   d,v=heapq.heappop(heap)
   if v not in active:continue
   dd=len(neighbors(v))
   if dd!=d:push(v);continue
   if d>cap:heapq.heappush(heap,(d,v));break
   eliminate(v)
  if base>e:return 0,dict(stats,remaining=len(active),lower=base)
  if not active:
   y=(1,0)
   for s,t in F.values():y=mul(y,t[0]);stats['products']+=1
   return y[e],dict(stats,remaining=0,lower=base)
  if base!=prev:pending.update(active);prev=base
  forced={};stats['minimum_passes']+=1
  for v in pending:
   if v not in active:continue
   stats['pin_tests']+=1
   bad0=base+delta[v][0]>e;bad1=base+delta[v][1]>e
   if bad0 and bad1:return 0,dict(stats,remaining=len(active),lower=base)
   if bad0 or bad1:forced[v]=int(bad0)
  pending.clear()
  if not forced:return None,dict(stats,remaining=len(active),lower=base)
  for v,b in forced.items():filter_and_pin(v,b)

def main():
 out=[];t=time.perf_counter()
 for L in [3,5,8,16,32,64]:
  for yes,e in [(False,0),(False,1),(True,0),(True,1)]:
   n,C=generate(L,yes);start=time.perf_counter();z,s=solve(n,C,e)
   line={'L':L,'n':n,'yes':yes,'energy':e,'count':z,'sha256':hashlib.sha256(('p cnf %d %d\n'%(n,len(C))+''.join(' '.join(map(str,c))+' 0\n' for c in C)).encode()).hexdigest(),'N':8*len(('p cnf %d %d\n'%(n,len(C))+''.join(' '.join(map(str,c))+' 0\n' for c in C)).encode()),'seconds':time.perf_counter()-start,**s}; print(line,flush=True);out.append(line)
   with open('rare_energy_closure_results.json','w') as f:json.dump(out,f,indent=2)
 print('elapsed',time.perf_counter()-t,'RSS_KiB',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
 with open('rare_energy_closure_results.json','w') as f:json.dump(out,f,indent=2)
if __name__=='__main__':main()
