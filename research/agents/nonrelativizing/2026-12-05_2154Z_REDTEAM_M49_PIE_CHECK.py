#!/usr/bin/env python3
"""Finite checks for M49-PIE: packed identifier encoding; not a lower-bound proof."""
from itertools import product
from random import Random


def parity(x):
    return x.bit_count() & 1


def encode(k, words, j, h, c, delay=True):
    d = 1 << k
    # IDs D_v = d+v; x_i = 2d+i; internal nodes = 3d..4d-2.
    # Address vars = 4d..4d+k-1. Fresh delay vars follow.
    clauses = []
    for i, v in enumerate(words):
        x, z = 2*d+i, d+v
        clauses += [(-x,z),(x,-z)]
    if delay:
        clauses += [(4*d+k+i,) for i in range(d)]
    for v in range(d):
        z = d+v
        clauses.append((z if parity(v & h)^c else -z,))
    for b in range(k):
        z = 4*d+b
        clauses.append((z if (j>>b)&1 else -z,))
    layer=list(range(2*d,3*d)); nxt=3*d
    for b in range(k):
        addr=4*d+b; out=[]
        for l,r in zip(layer[::2],layer[1::2]):
            u=nxt; nxt+=1; out.append(u)
            clauses += [(addr,-u,l),(addr,u,-l),(-addr,-u,r),(-addr,u,-r)]
        layer=out
    clauses.append((layer[0],))
    vmax=5*d+k-1 if delay else 4*d+k-1
    w=vmax.bit_length()
    # fixed-length header (n,m fixed for k); fixed 2-bit arity, sign, w-bit ID per literal.
    bits=''.join(f'{len(cl):02b}'+''.join(f'{int(x<0)}{abs(x):0{w}b}' for x in cl) for cl in clauses)
    return clauses,int(bits,2),len(bits),vmax


def sat_by_propagation(clauses):
    vals={}
    while True:
        changed=False
        for cl in clauses:
            if any(abs(l) in vals and vals[abs(l)]==(l>0) for l in cl): continue
            undec=[l for l in cl if abs(l) not in vals]
            if not undec: return False
            if len(undec)==1:
                l=undec[0]; vals[abs(l)]=l>0; changed=True
        if not changed: break
    assert all(any(abs(l) in vals and vals[abs(l)]==(l>0) for l in cl) for cl in clauses)
    return True


def packed_controls():
    rng=Random(49); sat_checks=affine_checks=0
    for k in (1,2,3,4,5):
        d=1<<k; m=d*k; n=m+2*k+1
        def e(x):
            words=[(x>>(i*k))&(d-1) for i in range(d)]
            j=(x>>m)&(d-1); h=(x>>(m+k))&(d-1); c=(x>>(m+2*k))&1
            return encode(k,words,j,h,c)
        zero=e(0); basis=[e(1<<i)[1]^zero[1] for i in range(n)]
        inputs=range(1<<n) if k<=2 else [rng.getrandbits(n) for _ in range(500)]
        for x in inputs:
            clauses,bits,length,_=e(x)
            j=(x>>m)&(d-1); h=(x>>(m+k))&(d-1); c=(x>>(m+2*k))&1
            assert sat_by_propagation(clauses)==bool(parity(((x>>(j*k))&(d-1))&h)^c)
            sat_checks+=1
            z=zero[1]
            for i in range(n):
                if x>>i&1: z^=basis[i]
            assert bits==z and length==zero[2]; affine_checks+=1
        print(f'k={k}: source bits={m}, encoded clause bits={zero[2]}, ratio={m/zero[2]:.4f}')
    return sat_checks,affine_checks


def encoder_controls():
    # Random XOR/AND vector encoders: fixing source-linear factor/output forms
    # suffices for all challenges, independently of subsequent decoder.
    rng=Random(51); checks=0
    for _ in range(300):
        m,k,g,n=5,2,rng.randrange(5),rng.randrange(1,5)
        gates=[(rng.getrandbits(m+k+1+j),rng.getrandbits(m+k+1+j)) for j in range(g)]
        outs=[rng.getrandbits(m+k+1+g) for _ in range(n)]
        forms=[v&((1<<m)-1) for pair in gates for v in pair]+[v&((1<<m)-1) for v in outs]
        seen={}
        for y in range(1<<m):
            signature=tuple(parity(v&y) for v in forms)
            answers=[]
            for q in range(1<<k):
                bits=y|(q<<m)|(1<<(m+k))
                for j,(a,b) in enumerate(gates): bits|=(parity(a&bits)&parity(b&bits))<<(m+k+1+j)
                answers.append(tuple(parity(v&bits) for v in outs))
            answers=tuple(answers)
            assert signature not in seen or seen[signature]==answers
            seen[signature]=answers; checks+=1
        assert len(set(seen.values()))<=2**min(m,2*g+n)
    return checks


if __name__=='__main__':
    a,b=packed_controls(); c=encoder_controls()
    print(f'PASS: {a} SAT propagation checks, {b} affine encoding checks, {c} encoder factorization checks')
