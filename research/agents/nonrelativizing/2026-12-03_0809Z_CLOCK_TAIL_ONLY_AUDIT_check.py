"""Finite semantic tests for tail-only adaptive transcript audits (TTA-1)."""
from itertools import product
from random import Random

def reduce_blocks(table, prefix):
    t = tuple(table)
    for q in reversed(prefix):
        op = any if q == 'E' else all
        t = tuple(int(op(t[i:i+2])) for i in range(0,len(t),2))
    return t[0]

def claimed_game(table, prefix, answer):
    return (tuple(table),prefix) if answer else (tuple(1-x for x in table), ''.join('A' if q=='E' else 'E' for q in prefix))

def tail_audit(table, prefix):
    # The last block is paid deterministic SAT/coSAT; exhaustive finite oracle here.
    if not prefix: return table[0]
    op = any if prefix[-1]=='E' else all
    reduced = tuple(int(op(table[i:i+2])) for i in range(0,len(table),2))
    return reduce_blocks(reduced,prefix[:-1])

def audit(records):
    # Each positive game fixes its first existential block before universal selection.
    # Negative game strips last block before universal challenge. One-bit blocks only.
    pos = [(t,p) for t,p,b in records if b]
    neg = [(t,p) for t,p,b in records if not b]
    for first in product((0,1), repeat=len(pos)):
        ok=True
        for (t,p),a in zip(pos,first):
            half=len(t)//2
            ok &= bool(reduce_blocks(t[a*half:(a+1)*half],p[1:]))
        for t,p in neg:
            ct,cp=claimed_game(t,p,0)
            ok &= bool(tail_audit(ct,cp))
        if ok: return True
    return False

def main():
    checks=0
    for n in (1,2,3):
        for p in map(''.join,product('EA',repeat=n)):
            for t in product((0,1),repeat=2**n):
                for b in (0,1):
                    ct,cp=claimed_game(t,p,b)
                    assert tail_audit(ct,cp)==(reduce_blocks(t,p)==b)
                    checks+=1
    # adaptive bank: next query depends on all previous claimed answers
    rng=Random(30122026); transcripts=0; controllers=400
    for _ in range(controllers):
        tree={}
        for level in range(3):
            for hist in product((0,1),repeat=level):
                n=rng.randint(1,4); p=''.join('E' if i%2==0 else 'A' for i in range(n))
                tree[hist]=(tuple(rng.randrange(2) for _ in range(2**n)),p)
        actual=[]
        for i in range(3):
            t,p=tree[tuple(actual)]; actual.append(reduce_blocks(t,p))
        for claimed in product((0,1),repeat=3):
            records=[(*tree[claimed[:i]],b) for i,b in enumerate(claimed)]
            assert audit(records)==(claimed==tuple(actual))
            transcripts+=1
    print(f'{checks} tail polarity comparisons; {controllers} adaptive controllers; {transcripts} transcripts; zero discrepancies')
if __name__=='__main__': main()
