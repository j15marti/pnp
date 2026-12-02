"""Finite checks for K4-PS-1, Python 3 standard library only."""
from itertools import product
from random import Random

def run(q, out, bank):
    z, rec = (), {}
    for layer in q:
        a = layer[int(''.join(map(str,z)) or '0', 2)]
        b = bank[a]
        rec[a] = b
        z += (b,)
    return rec, out[int(''.join(map(str,z)), 2)]

def check(q, out, m):
    banks = list(product((0,1), repeat=m))
    results = {b:run(q,out,b) for b in banks}
    env = set().union(*(set(r) for r,y in results.values()))
    support = set()
    for b,(r,y) in results.items():
        for a in range(m):
            c = b[:a]+(1-b[a],)+b[a+1:]
            if y != results[c][1]: support.add(a)
    traces = []
    for z in product((0,1),repeat=len(q)):
        rec = {}; ok = True
        for i,layer in enumerate(q):
            a = layer[int(''.join(map(str,z[:i])) or '0',2)]
            if a in rec and rec[a] != z[i]: ok=False; break
            rec[a] = z[i]
        if ok: traces.append((rec,out[int(''.join(map(str,z)),2)]))
    pair_support = set()
    for r,y in traces:
        for t,v in traces:
            if y != v:
                diff = {a for a in r.keys() & t.keys() if r[a] != t[a]}
                if len(diff)==1: pair_support.update(diff)
    assert pair_support == support <= env
    for b,(r,y) in results.items():
        reduced = tuple(bit if a in support else 0 for a,bit in enumerate(b))
        assert run(q,out,reduced)[1] == y
    return len(banks), len(traces)**2, len(support)<len(env)

def main():
    rng=Random(20261202)
    count=banks=pairs=strict=0
    for addrs in product(range(3),repeat=3):
        for out in product(range(3),repeat=4):
            b,p,s=check([addrs[:1],addrs[1:]],out,3)
            count+=1; banks+=b; pairs+=p; strict+=s
    for _ in range(500):
        j=rng.randrange(1,6); m=rng.randrange(1,7)
        q=[[rng.randrange(m) for _ in range(2**i)] for i in range(j)]
        out=[rng.randrange(3) for _ in range(2**j)]
        b,p,s=check(q,out,m);count+=1;banks+=b;pairs+=p;strict+=s
    for j in range(1,5):
        q=[list(range(2**i-1,2**(i+1)-1)) for i in range(j)]
        out=[int(i>=2**(j-1)) for i in range(2**j)]
        if j<=3: check(q,out,2**j-1)
    print(dict(controllers=count, bank_checks=banks, transcript_pairs=pairs, strict_support_reductions=strict, discrepancies=0))

if __name__=='__main__': main()
