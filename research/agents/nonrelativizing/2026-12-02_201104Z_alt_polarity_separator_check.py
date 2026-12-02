from itertools import product
from fractions import Fraction as F
from random import Random

def bit(mask, i):
    return bool(mask >> i & 1)

def contains(pred, kind, state):
    vals = [bit(pred, 2*state+w) for w in range(2)]
    return any(vals) if kind == 'E' else all(vals)

def check(rel, l, lk, r, rk):
    exact = all(not(bit(rel, 2*s+t) and contains(l, lk, s)) or contains(r, rk, t)
                for s,t in product(range(2), repeat=2))
    # Universal witness for NP-left, counterwitness for coNP-right.
    # Existential response refutes coNP-left or witnesses NP-right.
    direct = True
    paid = True
    for s,t,u,v in product(range(2), repeat=4):
        ant = (bit(rel,2*s+t) and (lk!='E' or bit(l,2*s+u))
               and (rk!='A' or not bit(r,2*t+v)))
        responses = [(lk=='A' and not bit(l,2*s+z)) or
                     (rk=='E' and bit(r,2*t+w))
                     for z,w in product(range(2),repeat=2)]
        direct &= not ant or any(responses)
        # Explicit small SAT query for the consequent only, brute-force here.
        if ant:
            paid &= any(responses)
    assert exact == direct == paid
    return exact

def image(rel, A):
    return sum(1<<t for t in range(2) if any(bit(A,s) and bit(rel,2*s+t) for s in range(2)))

def recursive(rels, A, B, depth):
    if depth==0 or len(rels)<=1:
        for rel in rels:
            A=image(rel,A)
        return A & ~B == 0
    m=len(rels)//2
    return any(recursive(rels[:m],A,C,depth-1) and recursive(rels[m:],C,B,depth-1)
               for C in range(4))

def optimizer(r,t,d,l):
    c=max(F(0),min(t,(t+r*(d-l))/(r+1)))
    z=max(d+(t-c)/r,c+l)
    assert z==max(d,l,(t+r*d+l)/(r+1))
    return z

def main():
    n=0
    for rel,l,r in product(range(16), repeat=3):
        for lk,rk in product('EA',repeat=2):
            check(rel,l,lk,r,rk); n+=1
    nrec=0
    for rels in product(range(16),repeat=2):
        for A,B in product(range(4),repeat=2):
            assert recursive(rels,A,B,1)==(image(rels[1],image(rels[0],A)) & ~B == 0)
            nrec+=1
    rng=Random(20261202)
    for _ in range(5000):
        optimizer(rng.randint(1,20),*(F(rng.randrange(0,301),100) for _ in range(3)))
    # False negative from requiring one right witness before the state challenge.
    assert all(any(w==s for w in range(2)) for s in range(2))
    assert not any(all(w==s for s in range(2)) for w in range(2))
    # All internal cuts single orientation: every cut paid on one incident edge.
    count=0
    for m in range(1,13):
        for ks in product('EA', repeat=m):
            edges=list(zip(('E',)+ks,ks+('A',)))
            paid=[(l=='A')+(r=='E') for l,r in edges]
            assert sum(paid)==m
            assert max(paid)>=1
            count+=1
    print(f'terminal comparisons={n}; recursive comparisons={nrec}; optimizer checks=5000; polarity ledgers={count}; discrepancies=0')

if __name__=='__main__': main()
