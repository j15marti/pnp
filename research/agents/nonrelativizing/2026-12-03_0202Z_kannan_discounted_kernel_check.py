#!/usr/bin/env python3
"""Exact finite checks of discounted controller exponent composition.
No complexity-theoretic premise is tested by numerical examples.
"""
from fractions import Fraction as F
from itertools import product
import random


def step(a, b, rho, s, edges):
    return (
        [max([F(1), rho[i]] + [g + t * (a[j]-1) for j,t,g in es]) for i,es in enumerate(edges)],
        [max([s[i]] + [t*b[j] for j,t,g in es]) for i,es in enumerate(edges)],
    )


def path_space(s, edges, i, seen=()):
    """Max discounted workspace over simple paths (including empty path)."""
    return max([s[i]] + [t*path_space(s,edges,j,seen+(i,)) for j,t,g in edges[i] if j not in seen+(i,)])


def path_discount(edges, i, length):
    if not length:
        return F(1)
    return max([F(0)] + [t*path_discount(edges,j,length-1) for j,t,g in edges[i]])


def main():
    scalar = 0
    for theta,gamma,rho,s,a0,b0 in product(
        [F(0),F(1,4),F(1,2),F(3,4),F(9,10)],
        [F(0),F(1,2),F(1),F(3,2),F(3)],
        [F(0),F(1),F(2)], [F(0),F(1,2),F(1),F(2)],
        [F(1),F(2),F(12)], [F(0),F(1),F(8)]):
        A=max(F(1),rho,(gamma-theta)/(1-theta))
        assert max(F(1),rho,gamma+theta*(A-1))==A
        a,b=[a0],[b0]
        for t in range(1,9):
            a,b=step(a,b,[rho],[s],[[(0,theta,gamma)]])
            assert abs(a[0]-A)<=theta**t*abs(a0-A)
            assert b[0]==max(s,theta**t*b0)
            scalar+=1
    rng=random.Random(20261203)
    checked=0; graph_count=0
    for _ in range(1000):
        m=rng.randrange(1,6)
        # Full-size edges allowed only along increasing labels: no full-size cycle.
        edges=[[(j,rng.choice([F(0),F(1,4),F(1,2),F(3,4)]+([F(1)] if j>i else [])),F(1))
                for j in range(m) if rng.random()<0.4] for i in range(m)]
        s=[F(rng.randrange(9),4) for _ in range(m)]
        rho=[F(1)]*m
        B=[path_space(s,edges,i) for i in range(m)]
        A=[F(1)]*m
        assert step(A,B,rho,s,edges)==(A,B)
        kappa=max(path_discount(edges,i,m) for i in range(m))
        assert kappa<1
        a=[F(rng.randrange(1,100)) for _ in range(m)]
        b=[F(rng.randrange(100)) for _ in range(m)]
        da=max(abs(x-y) for x,y in zip(a,A)); db=max(abs(x-y) for x,y in zip(b,B))
        for t in range(1,3*m+1):
            a,b=step(a,b,rho,s,edges)
            if t%m==0:
                assert max(abs(x-y) for x,y in zip(a,A))<=kappa**(t//m)*da
                assert max(abs(x-y) for x,y in zip(b,B))<=kappa**(t//m)*db
                checked+=1
        graph_count+=1
    a,b=[F(1000)],[F(1000)]
    for j in range(1,30):
        a,b=step(a,b,[F(1)],[F(1,2)],[[(0,F(1,2),F(1))]])
        if a[0]+9*b[0]<10:
            print(f'Illustrative first crossing: depth={j}, alpha={a[0]}, beta={b[0]}, weighted={a[0]+9*b[0]}')
            assert j==11
            break
    print(f'Scalar recurrence checks: {scalar}; graphs: {graph_count}; block contraction checks: {checked}; discrepancies: 0')


if __name__=='__main__':
    main()
