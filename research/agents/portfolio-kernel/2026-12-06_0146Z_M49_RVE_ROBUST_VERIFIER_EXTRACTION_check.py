from itertools import product
from random import Random
from functools import lru_cache

# depth 2 policy: 2 root decisions, then 4 histories * 2 pairs
# valid pair (x,x XOR c); x indexes the action

def choose(tape, history, x):
    if not history: return (tape >> x) & 1
    oldx, branch = history[0]
    return (tape >> (2 + 4*oldx + 2*branch + x)) & 1

def val(F, tapes, c=1):
    @lru_cache(None)
    def rec(hist, pref, claim, active):
        if len(pref)==2:
            return len(active) * (claim != F[2*pref[0]+pref[1]])
        out=[]
        for x in (0,1):
            groups=[tuple(j for j in active if choose(tapes[j],hist,x)==b) for b in (0,1)]
            out.append(sum(rec(hist+((x,b),),pref+(b,), x^(claim if b else 0),groups[b]) for b in (0,1)))
        return min(out)
    return rec((),(),c,tuple(range(len(tapes))))

def decode(tapes, target, c=1):
    hist=(); active=list(range(len(tapes))); truth=1^c
    for b in target:
        # test (0,c): branch zero is false iff true left sum is 1
        vote=sum(choose(tapes[j],hist,0)==0 for j in active)
        h0=int(2*vote>len(tapes)); h1=truth^h0
        # make chosen child false, sibling true
        x=h0^(b==0)
        active=[j for j in active if choose(tapes[j],hist,x)==b]
        hist+=((x,b),)
        truth=(h0,h1)[b]; c=truth^1
    return truth

Fbank=[x for x in product((0,1),repeat=4) if sum(x)%2==0]
rng=Random(49)
policies=[(t,) for t in range(1024)] + [tuple(rng.randrange(1024) for _ in range(k)) for k in (2,3,4,5,7,9) for _ in range(2000)]
checks=robust=0
for tapes in policies:
    compatible=[]
    for F in Fbank:
        s=val(F,tapes)
        if 2*s>len(tapes):
            compatible.append(F); robust+=1
            for addr in product((0,1),repeat=2):
                assert decode(tapes,addr)==F[2*addr[0]+addr[1]];checks+=1
    assert len(compatible)<=1;checks+=1
# Same verifier, every pair has even parity; upper levels choose child claim=1;
# last level choose fair. Exact game value computed by minimax recursion.
threshold=0
for m in range(1,5):
    for y in product((0,1),repeat=2**(m-1)):
        F=tuple(b for b in y for _ in (0,1))
        def rec(pref,c):
            if len(pref)==m: return float(c!=F[int(pref or '0',2)])
            options=[]
            for x in (0,1):
                cs=(x,x^c)
                if len(pref)==m-1: options.append(sum(rec(pref+str(b),cs[b]) for b in (0,1))/2)
                else:
                    b=0 if cs[0] else 1
                    options.append(rec(pref+str(b),cs[b]))
            return min(options)
        assert rec('',1)==.5; threshold+=1
print(dict(policies=len(policies),game_values=len(policies)*len(Fbank),robust_cases=robust,assertions=checks+threshold,threshold_tables=threshold))
