#!/usr/bin/env python3
"""Replay the two KCR12 finite counterexamples; Python standard library only."""
from itertools import product

# Six-variable circular prism: the shore contains variables 0,1,2
# and clauses 0,1,2, with cyclic ports [var0,var2,clause2,clause0].
f = {}
for t in product((0,1), repeat=4):
    count = 0
    for x in product((0,1), repeat=3):
        if (1-x[0], 1-x[2]) != t[:2]:
            continue
        if t[3]+x[0]+x[1] == sum(x) == x[1]+x[2]+t[2] == 1:
            count += 1
    if count:
        f[sum(b << i for i,b in enumerate(t))] = count
assert f == {3:1,6:1,9:1}, f
v = lambda w: f.get(w,0)
assert v(5)*v(10)-v(3)*v(12)-v(9)*v(6) == -1
print('Native four-port count table:', f, 'Pfaffian defect: -1')

# Presence bits, original four-block prefix; payoff perfect matching.
E = {(0,4),(0,7),(1,5),(1,7),(2,6),(2,7),(3,4),(3,5)}
L = set(range(4)); R = set(range(4,8))
adj = {v:{b if a==v else a for a,b in E if v in (a,b)} for v in L|R}
blocks = [('A',(2,5,0)),('E',(7,3,6)),('A',(1,)),('E',(4,))]

def perfect(S):
    if not S:
        return True
    v = min(S)
    return any(perfect(S-{v,u}) for u in adj[v]&S)

def game(j,S,polarized=False):
    if j == len(blocks):
        return perfect(S)
    q,B = blocks[j]
    opts = [set(B)&L,set(B)&R] if polarized and q=='A' else [
        {v for v,b in zip(B,w) if b} for w in product((0,1),repeat=len(B))]
    return (all if q=='A' else any)(game(j+1,S|T,polarized) for T in opts)

truth = [(w,game(1,{v for v,b in zip(blocks[0][1],w) if b}))
         for w in product((0,1),repeat=3)]
assert [a for w,a in truth] == [False,True,True,True,False,True,True,True]
assert not game(0,set()) and game(0,set(),True)
print('Full suffix values:', truth)
print('Unrestricted game: FALSE; polarized-block game: TRUE')
