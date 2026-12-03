#!/usr/bin/env python3
from itertools import combinations, product
from collections import Counter
import json


def canonical_pair(S, U):
    ordered = sorted(S)
    C = list(range(U))
    for i in range(0, len(ordered)-1, 2):
        a, b = ordered[i:i+2]
        C[a], C[b] = b, a
    return C


def valid(S, C, bit, exception=None):
    if bit and exception not in S:
        return False
    for x in S:
        y = C[x]
        if y not in S or C[y] != x:
            return False
        if (y == x) != (bit == 1 and x == exception):
            return False
    return True


def lift(x, n):
    z = x
    k = n
    for i in range(n):
        for j in range(i+1,n):
            z |= (((x>>i)&1)*((x>>j)&1))<<k
            k += 1
    return z


def affine_flip(z,n):
    out = z ^ 1
    k=n
    for i in range(n):
        for j in range(i+1,n):
            if i == 0:
                out ^= ((z>>j)&1)<<k
            k += 1
    return out


def main():
    c=Counter()
    for mask in range(256):
        S={x for x in range(8) if mask>>x&1}
        C=canonical_pair(S,8)
        bit=len(S)%2
        exc=max(S) if bit else None
        assert valid(S,C,bit,exc)
        c['canonical_sets']+=1
    for mask in range(16):
        S={x for x in range(4) if mask>>x&1}
        for C in product(range(4),repeat=4):
            for bit,exc in [(0,None)]+[(1,x) for x in range(4)]:
                accepted=valid(S,C,bit,exc)
                assert not accepted or bit == len(S)%2
                c['certificate_checks']+=1
                c['valid_certificates']+=accepted
    for n in range(1,11):
        pts=[lift(x,n) for x in range(1<<n)]
        seen=set()
        for x,y in combinations(pts,2):
            a=x^y
            assert a not in seen
            seen.add(a)
            c['unordered_differences']+=1
        pair_labels=set()
        for x,z in enumerate(pts):
            y=affine_flip(z,n)
            assert y==pts[x^1] and affine_flip(y,n)==z and y!=z
            pair_labels.add(z^y)
            c['affine_flip_checks']+=1
        assert len(pair_labels)==1<<(n-1)
        c['lift_families']+=1
    c['discrepancies']=0
    print(json.dumps(c,indent=2,sort_keys=True))

if __name__=='__main__': main()
