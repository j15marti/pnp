#!/usr/bin/env python3
"""Finite regression for SEF-1: canonical E-A-E and indexed gate semantics.
No asymptotic lower bound or performance claim is inferred from these tests.
"""
from itertools import product


def small_tables(m, budget):
    M = 1 << m
    mask = (1 << M) - 1
    ins = [sum(((x >> i) & 1) << x for x in range(M)) for i in range(m)]
    base = [0, mask] + ins
    out = set(base)
    if budget:
        assert budget == 1
        for a, b, truth in product(base, base, range(16)):
            out.add(sum(((truth >> (2*((a >> x)&1)+((b >> x)&1)))&1)<<x
                        for x in range(M)))
    return out


def canonical_test():
    checks = 0
    for m, budget in product(range(1, 4), range(2)):
        M = 1 << m
        represented = small_tables(m, budget)
        # Lex order on a table's bits in address order (LSB is address 0).
        order = sorted(range(1 << M), key=lambda t: tuple((t >> i)&1 for i in range(M)))
        first = next((t for t in order if t not in represented), None)
        previous = []
        admitted = []
        for X in order:
            # forall C,Y exists D: not Match(C,X) and (Y>=X or Match(D,Y)).
            # Evaluate the two independent clauses explicitly over represented
            # table values; invalid encodings cannot match anything.
            hard = all(c != X for c in represented)
            prefix = all(any(d == Y for d in represented) for Y in previous)
            if hard and prefix:
                admitted.append(X)
            checks += 1
            previous.append(X)
        assert admitted == ([] if first is None else [first])
        if first is not None:
            for i in range(M):
                assert any((X >> i)&1 for X in admitted) == bool((first >> i)&1)
                checks += 1
    return checks


def index(t, c, s, W):
    return (t*W+c)*4+s


def descriptor(i, W, x):
    """Local record generator; never inspects the history or quantified values."""
    t, rem = divmod(i, W*4)
    c, s = divmod(rem, 4)
    if s >= 2 or (t == 0 and s == 0):
        return ('C', 0)
    if t == 0:
        if c < len(x):
            return ('C', x[c])
        if c < len(x)+3:
            return ('V', c-len(x)) # existential, universal, existential
        return ('C', 0)
    if s == 0:
        right = index(t-1,c+1,1,W) if c+1<W else index(t-1,c,2,W)
        return ('A', index(t-1,c,1,W), right)
    left = index(t-1,c-1,1,W) if c else index(t-1,c,2,W)
    return ('X', left, index(t,c,0,W))


def decode(records, z):
    val = []
    for i, rec in enumerate(records):
        op = rec[0]
        if op == 'C': val.append(rec[1])
        elif op == 'V': val.append(z[rec[1]])
        else:
            a,b = rec[1:]
            assert a<i and b<i
            val.append((val[a]&val[b]) if op=='A' else (val[a]^val[b]))
    return val


def direct(W, rows, x, z):
    a = list(x)+list(z)+[0]*(W-len(x)-3)
    hist = [a]
    for t in range(1, rows):
        a = [(a[c-1] if c else 0) ^ (a[c] & (a[c+1] if c+1<W else 0)) for c in range(W)]
        hist.append(a)
    return hist


def generator_test():
    records_checked = comparisons = quantified = 0
    for W, rows, n in product((4,8,16),(2,4,8), (1,2,3)):
        if n+3>W: continue
        for x in product((0,1),repeat=n):
            records = [descriptor(i,W,x) for i in range(W*rows*4)]
            assert len(records)&(len(records)-1)==0
            records_checked += len(records)
            decoded = {}; expected = {}
            for z in product((0,1),repeat=3):
                val=decode(records,z); hist=direct(W,rows,x,z)
                for t,c in product(range(rows),range(W)):
                    assert val[index(t,c,1,W)]==hist[t][c]
                    comparisons += 1
                decoded[z]=val; expected[z]=hist[-1]
            for c in range(W):
                a = any(all(any(decoded[(u,v,w)][index(rows-1,c,1,W)] for w in (0,1)) for v in (0,1)) for u in (0,1))
                b = any(all(any(expected[(u,v,w)][c] for w in (0,1)) for v in (0,1)) for u in (0,1))
                assert a==b
                quantified += 1
    return records_checked, comparisons, quantified


def bitonic(records):
    n = 1 << (len(records)-1).bit_length()
    a = list(records)+[(max(k for k,_ in records)+1,0)]*(n-len(records))
    K=2
    while K<=n:
        J=K//2
        while J:
            for i in range(n):
                j=i^J
                if j>i and ((a[i][0]>a[j][0]) if (i&K)==0 else (a[i][0]<a[j][0])):
                    a[i],a[j]=a[j],a[i]
            J//=2
        K*=2
    return a


def norm(i, limit, m):
    return i if 0<=i<limit else m  # zero constant


def genuine(code, a):
    m=len(a); vals=list(a)+[0,1]; trace=[]
    for i,(p,q,f) in enumerate(code):
        u=vals[norm(p,m+2+i,m)]; v=vals[norm(q,m+2+i,m)]
        z=(f>>(2*u+v))&1
        vals.append(z); trace.extend((z,u,v))
    return tuple(trace)


def valid_trace(code,a,trace):
    m=len(a); vals=list(a)+[0,1]+list(trace[::3]); rec=list(enumerate(vals))
    for i,(p,q,f) in enumerate(code):
        z,u,v=trace[3*i:3*i+3]
        if z!=((f>>(2*u+v))&1): return False
        rec.extend(((norm(p,m+2+i,m),u),(norm(q,m+2+i,m),v)))
    rec=bitonic(rec)
    return all(i!=j or u==v for (i,u),(j,v) in zip(rec,rec[1:]))


def out(a, trace, o):
    vals=list(a)+[0,1]+list(trace[::3])
    return vals[norm(o,len(vals),len(a))]


def trace_bank_test():
    from random import Random
    rng=Random(328); traces=banks=mutations=0
    for m,g in ((1,1),(2,1),(2,2),(3,3)):
        w=(m+g+2).bit_length(); R=1<<w
        if g==1:
            codes=[((p,q,f),) for p,q,f in product(range(R),range(R),range(16))]
        else:
            codes=[tuple((rng.randrange(R),rng.randrange(R),rng.randrange(16)) for _ in range(g)) for _ in range(100)]
        addresses=list(product((0,1),repeat=m))
        for code in codes:
            rows=[genuine(code,a) for a in addresses]
            for a,row in zip(addresses,rows):
                for bits in product((0,1),repeat=3*g):
                    assert valid_trace(code,a,bits)==(bits==row)
                    traces+=1
            o=rng.randrange(R)
            Y=[out(a,row,o) for a,row in zip(addresses,rows)]
            assert all(valid_trace(code,a,row) and out(a,row,o)==y for a,row,y in zip(addresses,rows,Y))
            banks+=1
            for i,(a,row) in enumerate(zip(addresses,rows)):
                for j in range(len(row)):
                    changed=list(row); changed[j]^=1
                    assert not valid_trace(code,a,changed)
                    mutations+=1
    return traces,banks,mutations

if __name__=='__main__':
    print('Canonical quantifier checks:',canonical_test())
    a,b,c=generator_test()
    print('Generated gate records:',a)
    print('Local history bit comparisons:',b)
    print('E-A-E output comparisons:',c)
    a,b,c=trace_bank_test()
    print('Candidate normalized traces:',a)
    print('All-address trace banks:',b)
    print('Corrupted row bit mutations rejected:',c)
    print('Discrepancies: 0')
