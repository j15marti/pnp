#!/usr/bin/env python3
"""Finite semantics checks for synchronized positive QBF menus.
No asymptotic or timing claim. Each game has one bit per block.
"""
from functools import lru_cache
from itertools import product
from random import Random

def game_value(k, table):
    def rec(i, a):
        if i == k:
            return bool((table >> a) & 1)
        values = (rec(i+1, a | (b << i)) for b in (0, 1))
        return (any if i % 2 == 0 else all)(values)
    return rec(0, 0)

@lru_cache(None)
def synchronized_and(k, tables):
    """Evaluate combined game, allowing cross-game history dependence."""
    r = len(tables)
    if r == 0:
        return True
    def rec(i, a):
        if i == k:
            return all((t >> x) & 1 for t, x in zip(tables, a))
        values = (rec(i+1, tuple(x | (b << i) for x, b in zip(a, bits)))
                  for bits in product((0,1), repeat=r))
        return (any if i % 2 == 0 else all)(values)
    return rec(0, (0,)*r)

def positive_menu(k, tables, aggregator, verified):
    for bits in product((0,1), repeat=len(tables)):
        if aggregator(bits):
            selected = tuple(t for t, b in zip(tables, bits) if b)
            if synchronized_and(k, selected):
                assert all(verified[j] for j,b in enumerate(bits) if b)
                return True
    return False

def main():
    pairs = menus = triples = 0
    ops2 = (lambda b: b[0] and b[1], lambda b: b[0] or b[1],
            lambda b:b[0], lambda b:b[1], lambda b:False, lambda b:True)
    for k in (1,2,3):
        n = 1 << (1 << k)
        vals = tuple(game_value(k,t) for t in range(n))
        for a,b in product(range(n),repeat=2):
            ts=(a,b); v=(vals[a],vals[b])
            assert synchronized_and(k,ts)==all(v)
            pairs += 1
            for op in ops2:
                assert positive_menu(k,ts,op,v)==bool(op(v))
                menus += 1
    rng=Random(20261203)
    ops3=(lambda b: all(b), lambda b:any(b),
          lambda b:sum(b)>=2, lambda b:b[0] and (b[1] or b[2]),
          lambda b:b[0] or (b[1] and b[2]))
    for k in (1,2,3):
        n=1<<(1<<k)
        for _ in range(200):
            ts=tuple(rng.randrange(n) for _ in range(3))
            v=tuple(game_value(k,t) for t in ts)
            assert synchronized_and(k,ts)==all(v)
            triples += 1
            for op in ops3:
                assert positive_menu(k,ts,op,v)==bool(op(v))
                menus += 1
    # Nonmonotone counterexample: a true input may be guessed absent.
    t=(15,); v=(True,)
    assert positive_menu(2,t,lambda b:not b[0],v) and not (not v[0])
    consistent=[(e,a) for e,a in product((0,1),repeat=2)
                if a==e and (not e or not a)]
    assert consistent==[(0,0)]
    print(f'Exhaustive paired games: {pairs}')
    print(f'Seeded triple games: {triples}')
    print(f'Positive menu comparisons: {menus}')
    print('Nonmonotone control: expected false-positive observed')
    print('Rejection diagonal consistency:',consistent)
    print('Discrepancies: 0')

if __name__=='__main__': main()
