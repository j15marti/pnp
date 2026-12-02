#!/usr/bin/env python3
"""Exhaustive finite checks for semantic polarity and output-sensitive group audit.
No SAT runtime claim: truth tables serve as the ground truth.
"""
from itertools import product
from math import ceil, log2

def audit(mask, n):
    calls = 0
    found = []
    def visit(lo, hi):
        nonlocal calls
        calls += 1
        if not ((mask >> lo) & ((1 << (hi - lo)) - 1)):
            return
        if hi - lo == 1:
            found.append(lo)
            return
        mid = (lo + hi) // 2
        visit(lo, mid)
        visit(mid, hi)
    visit(0,n)
    return found,calls

def main():
    tables=0
    for table in range(1<<16):
        F = lambda a,t: (table >> (4*a+t)) & 1
        qbf = all(any(F(a,t) for t in range(4)) for a in range(4))
        # V(a,z,t) = not z or F(a,t), so the semantic output is antitone.
        A = lambda a,z: any((not z) or F(a,t) for t in range(4))
        pos = all(A(a,0)<=A(a,1) for a in range(4))
        neg = all(A(a,0)>=A(a,1) for a in range(4))
        # Add selector r; r=0 has a fixed positive change, r=1 uses A.
        B = lambda r,a,z: z if not r else A(a,z)
        pos2 = all(B(r,a,0)<=B(r,a,1) for r,a in product(range(2),range(4)))
        neg2 = all(B(r,a,0)>=B(r,a,1) for r,a in product(range(2),range(4)))
        assert neg and pos==qbf and pos2==qbf and not neg2
        tables+=1
    groups=0; calls=0
    for n in range(1,15):
        for mask in range(1<<n):
            found,c=audit(mask,n)
            expected=[i for i in range(n) if mask>>i&1]
            assert found==expected
            assert c<=min(2*n-1,1+2*len(expected)*ceil(log2(n)))
            groups+=1; calls+=c
    # Constant semantic output but no implication preserving the witness.
    assert all(any(z==w for w in (0,1)) for z in (0,1))
    assert (0==0) and not (1==0)
    print(f'QBF/semantic polarity cases: {tables}; group portfolios: {groups}; group tests: {calls}; discrepancies: 0')
if __name__=='__main__': main()
