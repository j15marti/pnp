#!/usr/bin/env python3
"""M49-APT exact finite certificate checks; Python standard library only."""
import itertools as it, json, time, resource
from functools import lru_cache
from collections import Counter
T0=time.perf_counter()
pairs_text='000:330 001:301 002:032 003:300 010:030 011:013 012:312 020:320 021:033 022:322 023:031 100:133 101:103 102:132 110:130 111:113 112:313 120:123 121:131 122:333 200:233 201:231 202:232 203:302 210:213 211:311 212:332 220:223 221:321 222:323 230:310 303:331'
pairs=[tuple(tuple(map(int,a)) for a in p.split(':')) for p in pairs_text.split()]
X=list(it.product(range(4),repeat=3))
def compatible(a,b):return all(x==y or x==3 or y==3 for x,y in zip(a,b))
assert Counter(it.chain.from_iterable(pairs))==Counter(X)
assert all(a!=b and compatible(a,b) for a,b in pairs)
checks=0; first_rows=[]
for q in range(1,64):
    forms=[(q>>(2*j))&3 for j in range(3)]
    active=[j for j,f in enumerate(forms) if f]
    def local(j,x):return ((forms[j]&x).bit_count()^(forms[j]&3).bit_count()^1)&1 if forms[j] else 0
    def bit(x):return sum(local(j,v) for j,v in enumerate(x))%2
    U=[x for x in X if 3 not in x and all(local(j,x[j])==0 for j in active)]
    C={x for x in X if bit(x)==0 and any(compatible(x,u) for u in U)}
    t=len(active); assert len(U)==2**t*3**(3-t)
    assert len(C)==(3**t+1)//2*4**(3-t)
    assert len(C)<2*len(U)
    checks+=1
    row=(t,len(U),len(C))
    if row not in first_rows:first_rows.append(row)
closed_checks=0
for d,J in [(3,1),(3,2),(3,3),(3,4),(3,5),(4,1),(4,2),(4,3),(5,1),(5,2),(6,1),(6,2)]:
    odd=[x for x in range(1<<d) if x.bit_count()%2]
    for t in range(1,J+1):
      for ms in it.combinations_with_replacement(range((d+1)//2,d),t):
        even,odd_count=1,0
        for m in ms:
          counts=[0,0]
          for x in odd:
            if x&((1<<m)-1):counts[(x>>m).bit_count()%2]+=1
          assert counts==[1<<(d-2),(1<<(d-2))-(1<<(d-m-1))]
          even,odd_count=even*counts[0]+odd_count*counts[1],even*counts[1]+odd_count*counts[0]
        C=even*(1<<((J-t)*(d-1)))
        A=1<<(d-2); p=z=1
        for m in ms:e=1<<(d-m-1);p*=2*A-e;z*=e
        assert C==(p+z)//2*(1<<((J-t)*(d-1)))
        closed_checks+=1
def lower(d,J):
    n=J*(d-1); best=n
    for t in range(1,J+1):
      for ms in it.combinations_with_replacement(range((d+1)//2,d),t):
        p=z=1;U=d**(J-t);A=1<<(d-2)
        for m in ms:e=1<<(d-m-1);p*=2*A-e;z*=e;U*=m
        C=(p+z)//2*(1<<((J-t)*(d-1)))
        best=min(best,n-((C//U).bit_length()-1))
    return max(best,(d**J-1).bit_length())
assert lower(3,3)==6 and lower(3,5)==9
verification_checks=0
for J in range(1,9):
 for e in range(1,1<<J):
    assert sum((e&a).bit_count()%2 for a in range(1<<J))==1<<(J-1)
    verification_checks+=1
enc=lambda x:sum(v<<(2*j) for j,v in enumerate(x))
cell_masks=[(1<<enc(a))|(1<<enc(b)) for a,b in pairs]
query_masks=[sum(1<<x for x in range(64) if (x&q).bit_count()%2) for q in range(1,64)]
@lru_cache(None)
def cost(f):
    if f.bit_count()<=2 and any(f&~c==0 for c in cell_masks):return 0
    seen=set(); best=10**9
    for m in query_masks:
        a=f&m;b=f^a
        if not a or not b:continue
        z=min(a,b)
        if z in seen:continue
        seen.add(z);best=min(best,f.bit_count()+cost(a)+cost(b))
    return best
numerator=cost((1<<64)-1)
assert numerator==344
result={'cell_identification_mean':numerator/64,'cell_identification_states':cost.cache_info().currsize,'claim':'M49-APT','matching_pairs':len(pairs),'first_query_checks':checks,'first_cut_rows':sorted(first_rows),'general_count_checks':closed_checks,'random_verifier_nonzero_vectors':verification_checks,'d3_bounds':[{'J':j,'counting':(3**j-1).bit_length(),'first_cut':lower(3,j),'upper':2*j,'partition_upper':2*j-j//3} for j in range(1,11)],'seconds':time.perf_counter()-T0,'peak_rss_KiB_linux':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss}
print(json.dumps(result,indent=2))
