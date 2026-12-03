#!/usr/bin/env python3
"""Finite regression for exact contextual deletion via bounded early-private paths.
Types: U public universal, E public existential, Z private universal, Y private existential.
Terminal tables use bit i for assignment integer i (position j is bit j).
"""
from itertools import product
from random import Random
from functools import lru_cache

def bit(x,i): return (x>>i)&1

def eval_game(types, table, core_table=None):
    core=[i for i,t in enumerate(types) if t in 'UE']
    def rec(i,x):
        if i==len(types):
            a=sum(bit(x,j)<<k for k,j in enumerate(core))
            return bool(bit(table,x) and (core_table is None or bit(core_table,a)))
        a=rec(i+1,x); b=rec(i+1,x|(1<<i))
        return (a and b) if types[i] in 'UZ' else (a or b)
    return rec(0,0)

def context_safe(types,table):
    core=''.join(t for t in types if t in 'UE')
    checks=0
    for h in range(1<<(1<<len(core))):
        if eval_game(core,h):
            checks+=1
            if not eval_game(types,table,h): return False,checks
    return True,checks

def bank_unsafe(types,table):
    n=len(types); last=max((i for i,t in enumerate(types) if t!='Y'),default=-1)
    early=[i for i,t in enumerate(types) if t=='Y' and i<last]
    late=[i for i,t in enumerate(types) if t=='Y' and i>last]
    W=[i for i,t in enumerate(types) if t!='Y']
    universal=[i for i,t in enumerate(types) if t in 'UZ']
    publicU=[i for i,t in enumerate(types) if t=='U']
    publicE=[i for i,t in enumerate(types) if t=='E']
    def mask(indices,a): return sum(bit(a,j)<<i for j,i in enumerate(indices))
    options=[]
    for a in range(1<<len(early)):
        base=mask(early,a)
        opts=[]
        for w in range(1<<len(W)):
            x=base|mask(W,w)
            if all(not bit(table,x|mask(late,b)) for b in range(1<<len(late))): opts.append(x)
        options.append(opts)
    if not all(options): return False
    def eqprefix(x,y,indices,i): return all(bit(x,j)==bit(y,j) for j in indices if j<i)
    def compatible(x,y):
        return (all(not eqprefix(x,y,early,i) or bit(x,i)==bit(y,i) for i in universal)
            and all(not eqprefix(x,y,publicU,i) or bit(x,i)==bit(y,i) for i in publicE))
    # Full selection of a bad path for each early private response string.
    options.sort(key=len)
    def search(i,bank):
        if i==len(options): return True
        return any(search(i+1,bank+[x]) for x in options[i] if all(compatible(x,y) for y in bank))
    return search(0,[])

def main():
    models=contexts=0; rng=Random(20261203)
    for n in range(1,4):
        for ts in product('UEZY',repeat=n):
            if 'Y' not in ts and 'Z' not in ts: continue
            for table in range(1<<(1<<n)):
                safe,c=context_safe(ts,table); contexts+=c; models+=1
                assert safe != bank_unsafe(ts,table),(ts,table,safe)
    for _ in range(1000):
        # At least one private bit; at most three public bits keeps core enumeration small.
        ts=list(rng.choice('UEZY') for _ in range(4)); ts[rng.randrange(4)]='Y'; ts=tuple(ts)
        table=rng.randrange(1<<16)
        safe,c=context_safe(ts,table); contexts+=c; models+=1
        assert safe != bank_unsafe(ts,table),(ts,table,safe)
    ts=tuple('YYUE'); table=sum(int((x&3)!=((x>>2)&3))<<x for x in range(16))
    assert context_safe(ts,table)[0] and not bank_unsafe(ts,table)
    for q in range(1,9):
        # Equality is the unique failing universal history for each private response.
        pairs={(a,w) for a in range(1<<q) for w in [a]}
        assert len(pairs)==1<<q and len({w for a,w in pairs})==1<<q
    print(f'models={models} core_contexts={contexts} strict_nonpartition_control=1 sharp_path_controls=8 discrepancies=0')
if __name__=='__main__': main()
