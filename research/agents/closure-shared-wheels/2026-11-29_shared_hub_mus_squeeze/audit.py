import itertools as it,json,random

def lift(F,n):
 h=n+1
 return [c for i,(a,b,c) in enumerate(F) for c in [(a,b,n+2+i),(-a,-b,-(n+2+i)),(-(n+2+i),c,h),(n+2+i,-c,-h)]]
def sat(c,x): return any(bool(x>>(abs(l)-1)&1)==(l>0) for l in c)
def path(k,yes=False):
 n=2*k+2; F=[(1,)]+([] if yes else [(-n,)])
 for i in range(k+1):
  A=[1] if i==0 else [2*i,2*i+1]; B=[n] if i==k else [2*i+2,2*i+3]
  F.extend((-a,b) for a in A for b in B)
 return F,n
def pad(F,n):
 out=[]
 for c in F:
  a=list(range(n+1,n+4-len(c))); n+=len(a)
  out.extend(c+tuple(v if b else -v for v,b in zip(a,sign)) for sign in it.product((0,1),repeat=len(a)))
 return out,n
def dpll(F,n,cap=2000000):
 scans=nodes=0
 def rec(a):
  nonlocal scans,nodes
  nodes+=1
  while True:
   change=False
   for c in F:
    u=[];hit=False
    for l in c:
     scans+=1
     if scans>cap:raise TimeoutError
     v=a[abs(l)]
     if v<0:u.append(l)
     elif v==int(l>0):hit=True;break
    if hit:continue
    if not u:return False
    if len(u)==1:a[abs(u[0])]=int(u[0]>0);change=True
   if not change:break
  best=next((abs(l) for c in F if not any(a[abs(l)]==int(l>0) for l in c) for l in c if a[abs(l)]<0),0)
  if not best:return True
  for b in (0,1):
   z=a[:];z[best]=b
   if rec(z):return True
  return False
 try: ans='SAT' if rec([-1]*(n+1)) else 'UNSAT'
 except TimeoutError:ans='UNKNOWN'
 return dict(status=ans,nodes=nodes,propagation_literal_scans=scans)

def run():
 local=0;global_checks=0;rng=random.Random(29112026)
 for a,b,c,h in it.product((0,1),repeat=4):
  for d in range(16):
   values=[]
   for t in (0,1):
    v=[a or b or t,not(a and b and t),not t or c or h,t or not c or not h]
    values.append(sum(not x and not(d>>j&1) for j,x in enumerate(v)));local+=1
   assert min(values)==int(a==b==c==h and not d&(10 if h else 5))
 allc=list(it.product((1,-1),(2,-2),(3,-3)))
 for mask in range(256):
  F=[c for j,c in enumerate(allc) if mask>>j&1];L=lift(F,3)
  for x in range(8):
   for h in (0,1):
    D=[rng.randrange(16) for _ in F];vals=[]
    for t in range(1<<len(F)):
     z=x+(h<<3)+(t<<4);vals.append(sum(not sat(c,z) and not(D[j//4]>>(j%4)&1) for j,c in enumerate(L)));global_checks+=1
    expected=sum(not sat(c,x^(7 if h else 0)) and not(D[j]&(10 if h else 5)) for j,c in enumerate(F))
    assert min(vals)==expected
 growth=[]
 for k in (1,2,4,8,16,32,64,128):
  F,n=path(k);P,pn=pad(F,n);L=lift(P,pn);G,g=path(k,True);Q,qn=pad(G,g);R=lift(Q,qn)
  a,b=dpll(F,n),dpll(G,g);assert a['status']=='UNSAT' and b['status']=='SAT'
  direct=[dpll(L,pn+len(P)+1),dpll(R,qn+len(Q)+1)] if k<=2 else None
  if direct: assert direct[0]['status'] in ('UNSAT','UNKNOWN') and direct[1]['status'] in ('SAT','UNKNOWN')
  growth.append(dict(k=k,lift_clauses=len(L),lift_vars=pn+len(P)+1,MUS_count=str(1<<(2*k)),source_unsat=a,source_sat=b,direct_lift=direct))
 counts=[]
 for k in (1,2):
  F,n=path(k);bad=[sum(1<<x for x in range(1<<n) if not sat(c,x)) for c in F];full=(1<<(1<<n))-1
  def union(m):
   v=0
   for j,b in enumerate(bad):
    if m>>j&1:v|=b
   return v
  cores=[m for m in range(1<<len(F)) if union(m)==full and all(union(m^(1<<j))!=full for j in range(len(F)) if m>>j&1)]
  assert len(cores)==1<<k;counts.append(dict(k=k,subsets=1<<len(F),MUS=len(cores)))
 return dict(local_auxiliary_checks=local,global_auxiliary_assignments=global_checks,growth=growth,independent_source_core_counts=counts)
if __name__=='__main__':print(json.dumps(run(),indent=2))
