"""Independent budget-1 rejection by Boolean owner-budget semiring.
Each factor carries two nested sets, attainable with zero or at most one violation.
"""
from replay_bucket import source,tag,words
from collections import defaultdict,Counter
import sys,json,time

def check(path,cap=15):
 h,F=source(path);A=[(V,S,frozenset(range(1<<len(V)))) for V,S in F];A.sort(key=lambda q:q[0]);steps=0;counts=Counter()
 def trim(V,S0,S1):
  keep=[j for j in range(len(V)) if any((w^(1<<j)) not in S for S in (S0,S1) for w in S)]
  return tuple(V[j] for j in keep),frozenset(tag(keep,w) for w in S0),frozenset(tag(keep,w) for w in S1)
 while True:
  if any(not S1 for V,S0,S1 in A):return dict(hash=h,decision='NO_AT_MOST_ONE',steps=steps,cost=counts)
  constants=sum(not V and not S0 for V,S0,S1 in A)
  if constants>1:return dict(hash=h,decision='NO_AT_MOST_ONE',steps=steps,cost=counts)
  A=[f for f in A if f[0] or not f[1]]
  if all(not V for V,S0,S1 in A):return dict(hash=h,decision='BUDGET_SURVIVES',steps=steps,cost=counts)
  inc=defaultdict(list)
  for i,(V,S0,S1) in enumerate(A):
   for v in V:inc[v].append(i)
  scopes={v:set().union(*(set(A[i][0]) for i in I)) for v,I in inc.items()};v=min(inc,key=lambda v:(len(scopes[v]),len(inc[v]),v));V=tuple(sorted(scopes[v]-{v}));I=set(inc[v]);local=[A[i] for i in sorted(I)]
  if len(V)+1>cap:return dict(hash=h,decision='UNKNOWN',steps=steps,cost=counts)
  R0=set();R1=set()
  for w in words(V):
   t=tag(V,w)
   for z in (w,w|(1<<v)):
    counts['lift_words']+=1;zero=True;one=True
    for U,S0,S1 in local:
     counts['owner_budget_checks']+=1;k=tag(U,z);a=k in S0;b=k in S1
     one=(one and a) or (zero and b);zero=zero and a
     if not one:break
    if zero:R0.add(t)
    if one:R1.add(t)
  A=[f for i,f in enumerate(A) if i not in I];A.append(trim(V,R0,R1));steps+=1
if __name__=='__main__':
 for p in sys.argv[1:]:print(json.dumps(check(p)))
