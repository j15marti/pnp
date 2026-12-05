#!/usr/bin/env python3
"""Finite checks for M49-TDA: trace-degree amplification and admission."""
from itertools import product
from random import Random


def anf_degree(values):
    a = list(values)
    n = (len(a)-1).bit_length()
    assert len(a) == 1 << n
    for i in range(n):
        for mask in range(len(a)):
            if mask & (1 << i):
                a[mask] ^= a[mask ^ (1 << i)]
    return max((mask.bit_count() for mask, bit in enumerate(a) if bit), default=-1), a


def main():
    rng = Random(49)
    fibers = degree_tests = parity_tests = root_tests = neighbor_tests = 0
    # Arbitrary trace maps, even when not succinct. Includes actual gate traces below.
    for n in range(1, 5):
        for k in range(1, 5):
            for _ in range(40):
                t = [rng.randrange(1 << k) for x in range(1 << n)]
                f = [rng.randrange(2) for x in range(1 << n)]
                v = [int(y == t[x]) for y in range(1 << k) for x in range(1 << n)]
                o = [v[y*(1 << n)+x] & f[x] for y in range(1 << k) for x in range(1 << n)]
                d, ca = anf_degree(f)
                dv, cv = anf_degree(v)
                do, co = anf_degree(o)
                assert dv >= k and dv <= n+k-1
                assert do == -1 if d == -1 else do >= k+d
                high = ((1 << k)-1) << n
                assert all(cv[high | x] == int(x == 0) for x in range(1 << n))
                assert all(co[high | x] == ca[x] for x in range(1 << n))
                degree_tests += 2
                assert (max(dv,do) <= n+k-1) == (sum(f)%2 == 0)
                parity_tests += 1
                for x in range(1 << n):
                    assert sum(v[y*(1 << n)+x] for y in range(1 << k)) == 1
                    fibers += 1
                    for j in range(k):
                        assert v[(t[x]^(1 << j))*(1 << n)+x] == 0
                        neighbor_tests += 1
    # Complete truth tables for original 2-by-2 games; arbitrary trace map
    # and forced output bit. Check quantified root and all legal labels.
    for bits in product(range(2), repeat=4):
        g = any(all(bits[2*a+b] for b in range(2)) for a in range(2))
        for trace in product(range(4),repeat=2):
            for f in product(range(2),repeat=2):
                def bad(a,y,tag,o,b):
                    return ((y != trace[a] and (tag,o,b)==(0,0,0)) or
                            (y == trace[a] and tag==1 and o==f[a] and not bits[2*a+b]))
                gp=any(all(not bad(a,y,tag,o,b) for tag,o,b in product(range(2),repeat=3)) for a,y in product(range(2),range(4)))
                assert g == gp
                if not g:
                    for a,y in product(range(2),range(4)):
                        legal=[(tag,o,b) for tag,o,b in product(range(2),repeat=3) if bad(a,y,tag,o,b)]
                        assert legal and all(tag==int(y==trace[a]) and o==(tag&f[a]) for tag,o,b in legal)
                root_tests += 1
    # Actual AND-chain gate traces: full degree in all input+trace bits.
    for n in range(2,7):
        k=n-1
        vals=[]
        for y in range(1 << k):
            for x in range(1 << n):
                a=(x&1); t=0
                for j in range(1,n):
                    a &= (x >> j)&1
                    t |= a << (j-1)
                vals.append(int(y==t) & a)
        assert anf_degree(vals)[0] == n+k
        degree_tests += 1
    print(dict(fibers=fibers,degree_tests=degree_tests,parity_tests=parity_tests,
               root_tests=root_tests,neighbor_tests=neighbor_tests,failures=0))


if __name__=='__main__':
    main()
