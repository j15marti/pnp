#!/usr/bin/env python3
"""Exact checks for signed affine fibre normalization, no external deps."""
from fractions import Fraction as F
from itertools import product
from random import Random

# Each equation is (binary coefficient mask, rhs); low bits eliminated.
def project(rows, w):
    rows = list(rows)
    rank = 0
    for j in range(w):
        pivot = next((i for i in range(rank, len(rows)) if rows[i][0] >> j & 1), None)
        if pivot is None: continue
        rows[rank], rows[pivot] = rows[pivot], rows[rank]
        a,b = rows[rank]
        for i in range(rank+1, len(rows)):
            c,d = rows[i]
            if c >> j & 1: rows[i] = c^a,d^b
        rank += 1
    return tuple((a >> w,b) for a,b in rows[rank:]), 1 << (w-rank)

def inside(rows,x):
    return all((a&x).bit_count()%2 == b for a,b in rows)

def evaluate(bank,x):
    return sum((c for c,rows in bank if inside(rows,x)),F(0))

def sum_fibres(bank,w):
    return [(c*d,A) for c,rows in bank for A,d in [project(rows,w)]]

def complement(bank): return [(F(1),())]+[(-c,A) for c,A in bank]
def multiply(a,b): return [(c*d,A+B) for c,A in a for d,B in b]

def contract(bank,w,spectrum,universal=False):
    S=sum_fibres(complement(bank) if universal else bank,w)
    P=[(F(1),())]
    for c in spectrum:
        P=multiply(P,[(F(1),())]+[(-a/c,A) for a,A in S])
    R=complement(P)
    return complement(R) if universal else R

def point_bank(table,n):
    return [(F(1),tuple((1<<j,x>>j&1) for j in range(n))) for x,v in enumerate(table) if v]

def run():
    rng=Random(20261202); affine=0; projections=0; normalization=0; multi=0
    for n in range(1,8):
        for _ in range(100):
            rows=tuple((rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(n+4)))
            w=rng.randrange(n+1); A,d=project(rows,w)
            for x in range(1<<(n-w)):
                assert sum(inside(rows,(x<<w)|y) for y in range(1<<w)) == d*inside(A,x)
                affine+=1
    # Exhaust every truth table on <=3 bits, every block size and polarity.
    for n in range(1,4):
        for table in product((0,1),repeat=1<<n):
            B=point_bank(table,n)
            # Use signed baseline for half the tables.
            if table[0]: B=complement(point_bank(tuple(1-v for v in table),n))
            for w in range(1,n+1):
                for universal in (False,True):
                    counts=[sum((1-v if universal else v) for v in table[x<<w:(x+1)<<w]) for x in range(1<<(n-w))]
                    S=sum_fibres(complement(B) if universal else B,w)
                    for x,c in enumerate(counts):
                        assert evaluate(S,x)==c; projections+=1
                    spectrum=sorted(set(counts)-{0}) or [1]
                    # Avoid unnecessarily expanding high-degree interpolation in test;
                    # independently verify its value on every count.
                    for c in counts:
                        P=F(1)
                        for d in spectrum:P*=1-F(c,d)
                        assert 1-P == int(c>0); normalization+=1
                    if len(spectrum)<=2:
                        C=contract(B,w,spectrum,universal)
                        for x,c in enumerate(counts):
                            assert evaluate(C,x)==(int(c==0) if universal else int(c>0))
                            multi+=1
    # Two-block DNF selector reduction, exhaustive tiny DNF lists.
    terms=[((1,0),),((1,1),),((2,0),),((2,1),),((1,0),(2,1))]
    dnf=0
    for mask in range(1,1<<len(terms)):
        selected=[t for i,t in enumerate(terms) if mask>>i&1];w=(len(selected)-1).bit_length()
        bank=[(F(1),tuple((1<<j,i>>j&1) for j in range(w))+tuple((a<<w,b) for a,b in t)) for i,t in enumerate(selected)]
        for x in range(4):
            assert evaluate(sum_fibres(bank,w),x)==sum(inside(t,x) for t in selected);dnf+=1
    # Comparison y<x: first differing bit gives disjoint affine patches.
    cmp=0
    for n in range(1,9):
        bank=[]
        for j in range(n):
            rows=tuple(((1<<i)|(1<<(n+i)),0) for i in range(j+1,n))+((1<<j,0),(1<<(n+j),1))
            bank.append((F(1),rows))
        S=sum_fibres(bank,n)
        for x in range(1<<n):
            assert evaluate(S,x)==x;cmp+=1
    print(dict(affine_fibres=affine, exact_sums=projections, interpolation=normalization, expanded_contract=multi, selector=dnf, comparison=cmp, discrepancies=0))
if __name__=='__main__':run()
