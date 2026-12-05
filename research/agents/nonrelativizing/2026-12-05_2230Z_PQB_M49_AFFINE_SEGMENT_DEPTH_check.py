#!/usr/bin/env python3
"""Finite checks of affine-segment elimination and parity-prefix recurrence.
No physical resource benchmark or proof of an asymptotic separation.
"""
import random
from functools import lru_cache
from itertools import product

rng=random.Random(49)

def evaluate(gates):
    y=[]; depth=[]
    for kind, args in gates:
        if kind=='c': y.append(args[0]); depth.append(0)
        elif kind=='not': y.append(y[args[0]]^1); depth.append(depth[args[0]])
        elif kind=='copy': y.append(y[args[0]]); depth.append(depth[args[0]])
        else:
            u,w=args; y.append(y[u]^y[w] if kind=='xor' else y[u]&y[w]); depth.append(max(depth[u],depth[w])+(kind=='and'))
    return y,depth

def test(gates):
    n=len(gates); a=(n-1).bit_length(); N=1<<a
    g=gates+[('c',(0,))]*(N-n)
    y,depth=evaluate(g)
    # Parse tree multiplicity: XOR chooses a wire; AND expands both.
    counts=[]
    for kind,args in g:
        if kind=='c': count=args[0]
        elif kind=='copy': count=counts[args[0]]
        elif kind=='not': count=1+counts[args[0]]
        elif kind=='xor': count=counts[args[0]]+counts[args[1]]
        else: count=counts[args[0]]*counts[args[1]]
        counts.append(count)
    assert [count%2 for count in counts]==y
    rows=[]; c=[]
    for v,(kind,args) in enumerate(g):
        m=1<<v
        if kind in ('not','copy','xor'):
            for u in args: m^=1<<u
        rows.append(m); c.append(args[0] if kind=='c' else int(kind=='not'))
    # Exact transfer = (I+A)^(N-1) via binary matrix exponentiation.
    def mul(A,B):
        ans=[]
        for row in A:
            z=0
            while row:
                bit=row&-row; z^=B[bit.bit_length()-1]; row^=bit
            ans.append(z)
        return ans
    I=[1<<i for i in range(N)]
    M=rows[:]; P=I[:]; l=N-1
    while l:
        if l&1: P=mul(P,M)
        M=mul(M,M); l//=2
    assert mul(P,rows)==I==mul(rows,P)
    @lru_cache(None)
    def rec(v):
        result=0
        for w in range(v+1):
            if (P[v]>>w)&1:
                kind,args=g[w]
                if kind=='and':
                    u,t=args
                    assert depth[u]<depth[v] and depth[t]<depth[v]
                    result^=rec(u)&rec(t)
                else: result^=c[w]
        return result
    assert [rec(v) for v in range(N)]==y
    # Independent forward substitution for every injected source.
    for s in range(N):
        z=[]
        for v,(kind,args) in enumerate(g):
            bit=int(v==s)
            if kind in ('copy','not','xor'):
                for u in args: bit^=z[u]
            z.append(bit)
        assert z==[(row>>s)&1 for row in P]
    return N

cases=0; entries=0
for n in range(1,25):
    for _ in range(100):
        gates=[]
        for v in range(n):
            kind=rng.choice(['c'] if v==0 else ['c','copy','not','xor','and'])
            args=(rng.randrange(2),) if kind=='c' else tuple(rng.randrange(v) for _ in range(1 if kind in ('copy','not') else 2))
            gates.append((kind,args))
        N=test(gates); cases+=1; entries+=N*N
# All Boolean leaf tables on <=3 variables; parity-prefix local certificates.
parity_cases=0; nodes=0
for n in range(4):
    for leaves in product((0,1),repeat=1<<n):
        levels=[list(leaves)]
        while len(levels[-1])>1:
            p=levels[-1]; levels.append([p[i]^p[i+1] for i in range(0,len(p),2)])
        assert levels[-1][0]==sum(leaves)%2
        # Every individual bit corruption violates a leaf or internal equation.
        for l,level in enumerate(levels):
            for i in range(len(level)):
                changed=[a[:] for a in levels]; changed[l][i]^=1
                valid=changed[0]==list(leaves) and all(changed[j][k]==(changed[j-1][2*k]^changed[j-1][2*k+1]) for j in range(1,len(changed)) for k in range(len(changed[j])))
                assert not valid; nodes+=1
        parity_cases+=1
print(f'circuit_cases={cases} transfer_entries={entries} parity_tables={parity_cases} corrupted_certificates_rejected={nodes} failures=0')
