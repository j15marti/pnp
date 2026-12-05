from itertools import product
from fractions import Fraction

def hashes(b,r):
    for d in range(1<<(b+r-1)):
        for o in range(1<<r):
            yield tuple(sum((((sum(((d>>(b-1+i-j))&1)*((x>>j)&1) for j in range(b)))&1)^((o>>i)&1))<<i for i in range(r)) for x in range(1<<b))

pairs=sets=0; minprob=Fraction(1)
for b in range(1,4):
    for r in range(1,b+2):
        H=list(hashes(b,r)); q=1<<r; u=1<<b
        for x in range(u):
            for y in range(x+1,u):
                counts=[0]*(q*q)
                for h in H: counts[h[x]*q+h[y]]+=1
                assert len(set(counts))==1
                pairs+=1
        for mask in range(1,1<<u):
            m=mask.bit_count()
            if not Fraction(1,4)<=Fraction(m,q)<=Fraction(1,2):continue
            hits=sum(sum(h[x]==0 for x in range(u) if mask>>x&1)==1 for h in H)
            prob=Fraction(hits,len(H)); assert prob>=Fraction(3,16)
            minprob=min(minprob,prob); sets+=1

def closure(rules):
    reached=set()
    while True:
        nxt=reached|{head for body,head in rules if set(body)<=reached}
        if nxt==reached:return -1 in reached
        reached=nxt

def root(b, table, h):
    u=1<<b
    # components (y,z), with chain of b rules active only on matching guard.
    result=[]
    for a in range(u):
        bad=False
        for y in range(u):
            for z in range(2):
                if (table>>(2*y+z)&1) and h[y]==0:continue
                rules=[]
                for i in range(b):
                    if (a>>i&1)!=(y>>i&1):continue
                    rules.append((() if i==0 else (i-1,),-1 if i==b-1 else i))
                bad|=closure(rules)
        if not bad:result.append(a)
    return result
checks=0
for b in (1,2):
    u=1<<b
    H=list(hashes(b,1))+list(hashes(b,2))
    for table in range(1<<(2*u)):
        models=[a for a in range(u) if table>>(2*a)&3==3]
        for h in H:
            assert root(b,table,h)==[a for a in models if h[a]==0]
            checks+=1
        # Known-model flag construction: 0^(b+1) plus (1,y) for feasible y.
        flagged=[0]+[1|(y<<1) for y in models]
        assert (len(flagged)==1)==(not models)
        flag_table=0
        for a in range(2*u):
            f=a&1; y=a>>1
            for z in range(2):
                val=(y==0) if not f else bool(table>>(2*y+z)&1)
                flag_table|=int(val)<<(2*a+z)
        assert root(b+1,flag_table,(0,)*(2*u))==flagged
print(dict(pairwise_tests=pairs,isolation_subset_tests=sets,min_probability=str(minprob),guarded_projection_checks=checks,known_model_checks=272,discrepancies=0))
selector_tests=0
for u in (2,4):
    for k in range(u):
        for family in product(range(1<<u),repeat=k):
            S=(1<<u)-1
            while True:
                one=next((S&H for H in family if (S&H).bit_count()==1),0)
                if not one:break
                S^=one
            assert S and u-S.bit_count()<=k and all((S&H).bit_count()!=1 for H in family)
            selector_tests+=1
print(dict(selector_tests=selector_tests,discrepancies=0))
