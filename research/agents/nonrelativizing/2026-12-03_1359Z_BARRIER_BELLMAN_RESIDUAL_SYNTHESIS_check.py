#!/usr/bin/env python3
"""Finite exact checks for BRC-1, no external dependencies."""
from itertools import product
from random import Random
from collections import Counter

# Heap indexing: root 0, children 2*j+1 and 2*j+2.
# Labels -1, 0, 1 denote unmarked, marked false, marked true.
def values(q, leaves):
    m = len(q); first = (1 << m)-1
    v = [0]*first + list(leaves)
    for j in range(first-1,-1,-1):
        depth = (j+1).bit_length()-1
        a,b = v[2*j+1:2*j+3]
        v[j] = (a | b) if q[depth] else (a & b)
    return tuple(v)

def bad(q, leaves, labels):
    m=len(q); first=(1<<m)-1; result=[]
    for j,v in enumerate(labels):
        if v==-1: continue
        if j>=first:
            ok=v==leaves[j-first]
        else:
            a,b=labels[2*j+1:2*j+3]
            depth=(j+1).bit_length()-1
            # existential true or universal false needs one child.
            ok=(a==v or b==v) if q[depth]==v else (a==v and b==v)
        if not ok: result.append(j)
    return result

def ancestors(j):
    while True:
        yield j
        if not j: break
        j=(j-1)//2

def check(q,leaves,labels,truth,c):
    defects=bad(q,leaves,labels)
    if not defects:
        assert all(v==-1 or v==truth[j] for j,v in enumerate(labels))
        c['valid_partial']+=1
    # For total labelings, each wrong node is an ancestor of a defect.
    if -1 not in labels:
        cover={a for j in defects for a in ancestors(j)}
        wrong={j for j,v in enumerate(labels) if v!=truth[j]}
        assert wrong<=cover
        c['total_defect_cover']+=1
    c['labelings']+=1

def main():
    c=Counter(); rng=Random(20261203)
    for m in range(3):
        size=(1<<(m+1))-1
        for q in product((0,1),repeat=m):
            for leaves in product((0,1),repeat=1<<m):
                truth=values(q,leaves)
                for labels in product((-1,0,1),repeat=size):
                    check(q,leaves,labels,truth,c)
                assert not bad(q,leaves,truth)
                c['games']+=1
    for q in product((0,1),repeat=3):
        for leaves in product((0,1),repeat=8):
            truth=values(q,leaves)
            assert not bad(q,leaves,truth)
            for _ in range(10):
                labels=tuple(rng.choice((-1,0,1)) for _ in truth)
                check(q,leaves,labels,truth,c)
            for j in range(len(truth)):
                labels=list(truth); labels[j]^=1
                check(q,leaves,labels,truth,c)
            c['games']+=1
    # Full-vs-partial bypass: leading existential x, matrix x OR F(z).
    for m in range(1,9):
        for _ in range(30):
            q=(1,)+tuple(rng.randrange(2) for _ in range(m-1))
            f=tuple(rng.randrange(2) for _ in range(1<<(m-1)))
            leaves=f+(1,)*len(f); truth=values(q,leaves)
            labels=[1]
            for j in range(1,len(truth)):
                path=bin(j+1)[3:]
                labels.append(1 if path[0]=='1' else -1)
            assert truth[0]==1 and not bad(q,leaves,labels)
            c['bypass']+=1
    # One terminal defect, every internal check passes, root false in reality.
    for m in range(1,11):
        q=(1,)*m; leaves=(0,)*(1<<m)
        for idx in range(1<<m):
            altered=list(leaves); altered[idx]=1
            labels=values(q,altered)
            assert labels[0]==1 and bad(q,leaves,labels)==[(1<<m)-1+idx]
            c['single_terminal_defect']+=1
    for key,val in sorted(c.items()): print(f'{key}: {val}')
    print('discrepancies: 0')

if __name__=='__main__': main()
