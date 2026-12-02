#!/usr/bin/env python3
"""PFR-1: exact GF(2) recurrence jump and segmented history checks."""
import random
from itertools import product

def mulmod(a,b,p,d):
    out=0
    while b:
        if b&1: out ^= a
        b >>= 1
        a <<= 1
        if a & (1<<d): a ^= p
    return out

def power(u,c,d):
    p=(1<<d)|c
    a=2 if d>1 else c
    out=1
    while u:
        if u&1: out=mulmod(out,a,p,d)
        a=mulmod(a,a,p,d)
        u>>=1
    return out

def jump(u,c,seed):
    coeff=power(u,c,len(seed)); out=0
    for j,s in enumerate(seed):
        if coeff>>j&1: out ^= s
    return out

def direct(c,seed,n):
    a=list(seed)
    while len(a)<n:
        out=0
        for j in range(len(seed)):
            if c>>j&1: out ^= a[-len(seed)+j]
        a.append(out)
    return a[:n]

def check(records,H,init,transition,output,b):
    if not records or records[0][0]!=0 or records[-1][1]!=H: return False
    if jump(0,records[0][2],records[0][3])!=init: return False
    for i,(start,end,c,seed) in enumerate(records):
        if not 0<=start<end<=H: return False
        if i and (records[i-1][1]!=start or jump(records[i-1][1]-records[i-1][0],records[i-1][2],records[i-1][3])!=jump(0,c,seed)): return False
        for u in range(end-start):
            if transition(start+u,jump(u,c,seed))!=jump(u+1,c,seed): return False
    start,end,c,seed=records[-1]
    return output(jump(end-start,c,seed))==b

def fits(seq,d):
    return any(direct(c,tuple(seq[:d])+tuple([0]*max(0,d-len(seq))),len(seq))==list(seq) for c in range(1<<d))

def min_segments(seq,d):
    H=len(seq)-1; dp=[0]+[H+1]*H
    for end in range(1,H+1):
        dp[end]=min((dp[start]+1 for start in range(end) if fits(seq[start:end+1],d)), default=H+1)
    return dp[H]

def main():
    jumps=0; rng=random.Random(8122026)
    for d in range(1,5):
        for c in range(1<<d):
            for seed in product(range(2),repeat=d):
                a=direct(c,seed,40)
                for u,v in enumerate(a):
                    assert jump(u,c,seed)==v; jumps+=1
    histories=0; mutations=0
    for _ in range(1000):
        d=rng.randrange(1,7); w=rng.randrange(1,9); J=rng.randrange(1,6)
        records=[]; allstates=[]; start=0; init=rng.randrange(1<<w); cur=init
        for i in range(J):
            duration=rng.randrange(1,12); c=rng.randrange(1<<d)
            seed=(cur,)+tuple(rng.randrange(1<<w) for _ in range(d-1))
            a=direct(c,seed,duration+1); allstates.extend(a[:-1]); cur=a[-1]
            records.append((start,start+duration,c,seed)); start+=duration
        allstates.append(cur)
        def F(t,a): return allstates[t+1] if a==allstates[t] else a
        O=lambda a:a&1
        assert check(records,start,init,F,O,O(cur)); histories+=1
        assert not check(records,start,init,F,O,1-O(cur)); mutations+=1
        # Modify the first seed bit and reject via initial state.
        s,e,c,seed=records[0]; bad=[(s,e,c,(seed[0]^1,)+seed[1:])]+records[1:]
        assert not check(bad,start,init,F,O,O(cur)); mutations+=1
    pulse=0
    for P in range(2,10):
        H=P*P; seq=[int(t%P==0) for t in range(H+1)]
        for d in range(1,P):
            assert min_segments(seq,d)>=P+1; pulse+=1
        assert fits(seq,P); pulse+=1
    print(dict(jump_comparisons=jumps,segmented_histories=histories,rejected_mutations=mutations,pulse_checks=pulse,discrepancies=0))
if __name__=='__main__': main()
