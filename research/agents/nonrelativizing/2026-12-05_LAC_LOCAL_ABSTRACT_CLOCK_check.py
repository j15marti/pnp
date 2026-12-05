#!/usr/bin/env python3
"""Finite controls for LAC: exact local product closure, copy-check trap, and relational escape."""
from itertools import product
from functools import lru_cache

@lru_cache(None)
def states(box):
    return tuple(product(*(range(2) if x == -1 else (x,) for x in box)))

def fits(state, box):
    return all(b == -1 or b == a for a, b in zip(state, box))

def closure(src, dst, step):
    return all(fits(step(st), dst) for st in states(src))

# RAM with register r and memory cells m0,m1; read memory[r], then
# set r'=read and write read XOR r to address r. All 2^3 states.
boxes = tuple(product((-1,0,1), repeat=3))
def step(st):
    r, a, b = st
    m = [a,b]
    v = m[r]
    m[r] = v ^ r
    return (v, *m)

def allowed(bit):
    return range(2) if bit == -1 else (bit,)

def local_check(src, dst):
    for r in allowed(src[0]):
        for v in allowed(src[1+r]):
            if not fits((v,), (dst[0],)):
                return False
            for a in range(2):
                for old in allowed(src[1+a]):
                    if a == r and old != v: # alias consistency
                        continue
                    new = v ^ r if a == r else old
                    if not fits((new,), (dst[1+a],)):
                        return False
    return True

local_count=0
for src,dst in product(boxes, repeat=2):
    assert closure(src,dst,step) == local_check(src,dst)
    local_count += 1

# Copy each table bit into u,v; then sticky failure f |= (u XOR v).
# State = (u,v,f). For each word and each valid complete certificate,
# check its possible boxes at load/check boundary via exact layered reachability.
load = lambda b: (lambda st: (b,b,st[2]))
check = lambda st: (st[0],st[1], st[2] | (st[0]^st[1]))
all_steps = [load(0),load(1),check]
transitions = [ {b:{c for c in boxes if closure(b,c,fn)} for b in boxes} for fn in all_steps ]
words=0
box_count=0
rel_count=0
for d in range(1,9):
    for word in product(range(2),repeat=d):
        word_steps = [j for b in word for j in (b,2)]
        fw = [{b for b in boxes if fits((0,0,0),b)}]
        for j in word_steps:
            fw.append(set().union(*(transitions[j][b] for b in fw[-1])))
        bw=[set() for _ in fw]
        bw[-1] = {b for b in boxes if b[2]==0}
        for i in range(len(word_steps)-1,-1,-1):
            j=word_steps[i]
            bw[i] = {b for b in boxes if transitions[j][b] & bw[i+1]}
        assert fw[-1] & bw[-1]
        for i,bit in enumerate(word):
            valid=fw[2*i+1] & bw[2*i+1]
            assert valid == {(bit,bit,0)}
            box_count += len(valid)
        # Constant relational invariant u=v and f=0 under all transitions.
        invariant={(0,0,0),(1,1,0)}
        assert (0,0,0) in invariant
        for j in word_steps:
            assert all(all_steps[j](st) in invariant for st in invariant)
            rel_count+=len(invariant)
        words+=1
print(f'local closure comparisons: {local_count}')
print(f'exhaustive table words: {words}')
print(f'forced singleton boxes on valid paths: {box_count}')
print(f'relational closure state checks: {rel_count}')
print('discrepancies: 0')
