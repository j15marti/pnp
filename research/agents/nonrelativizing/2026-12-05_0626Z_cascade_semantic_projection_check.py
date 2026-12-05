from itertools import product
from random import Random
from math import ceil, log2

# tables[t][x] is the next complete d-bit state. Existence tests below
# are truth-table emulations of SAT miters, not SAT benchmarks.
def acquire(tables,d,obs):
    mask=(1<<d)-1
    calls=0
    def miter(kept,allowed):
        nonlocal calls
        calls+=1
        for row in tables:
            for x in range(1<<d):
                for y in range(x+1,1<<d):
                    if ((x^y)&(mask^allowed))==0 and ((row[x]^row[y])&kept):
                        return True
        return False
    k=obs
    while True:
        omitted=mask^k
        if not miter(k,omitted): break
        a=[i for i in range(d) if omitted>>i&1]
        while len(a)>1:
            mid=len(a)//2
            if miter(k,sum(1<<i for i in a[:mid])): a=a[:mid]
            else: a=a[mid:]
        k|=1<<a[0]
    return k,calls

def closed(tables,d,k):
    return all((x&k)!=(y&k) or ((row[x]^row[y])&k)==0
               for row in tables for x in range(1<<d) for y in range(1<<d))

def check(tables,d,obs):
    k,q=acquire(tables,d,obs)
    valid=[j for j in range(1<<d) if j&obs==obs and closed(tables,d,j)]
    assert k in valid and all(k&j==k for j in valid)
    assert q<=1+(k.bit_count()-obs.bit_count())*(1+ceil(log2(max(1,d))))
    cnt=0
    for x0 in range(1<<d):
        x=x0; z=x&k
        for row in tables:
            x=row[x]; z=row[z]&k
            assert x&k==z
            cnt+=1
    return cnt

def main():
    cases=checks=counter_checks=0
    for row in product(range(4),repeat=4):
        for obs in range(1,4):
            checks+=check([row],2,obs); cases+=1
    rng=Random(4062026)
    for d,n in [(2,1000),(3,600),(4,100)]:
        for _ in range(n):
            rows=[[rng.randrange(1<<d) for _ in range(1<<d)] for t in range(rng.randrange(1,5))]
            checks+=check(rows,d,rng.randrange(1,1<<d));cases+=1
    for m in range(1,11):
        H=1<<m
        # first-hit times distinguish all y=0 starting states.
        hits=set()
        for start in range(H):
            x=start;y=0;hit=None;off=(x-0)%H
            for t in range(H):
                old=y; y|=int(x==H-1);x=(x+1)%H
                assert (x-(t+1))%H==off
                assert y==(int(t>=H-1-start))
                if old!=y: hit=t+1
                counter_checks+=2
            assert hit is not None;hits.add(hit)
        assert hits==set(range(1,H+1))
    print(dict(cases=cases,trajectory_step_checks=checks,counter_assertions=counter_checks,failures=0))
if __name__=='__main__': main()
