#!/usr/bin/env python3
"""Finite exact checks for residual quotient compilation; brute-force miter oracle, not a SAT speed claim."""
from itertools import product
from random import Random


def compile_quotient(table, n, cap=None):
    reps = [0]
    layers = []
    widths = [1]
    splits = queries = 0
    for i in range(1, n + 1):
        candidates = [2*u+b for u in reps for b in (0,1)]
        suffix_count = 1 << (n-i)
        mask = (1 << suffix_count)-1
        rows = [(table >> (u*suffix_count)) & mask for u in candidates]
        sig = [0]*len(rows)
        tests = []
        while True:
            queries += 1
            seen = {}
            witness = None
            for j, (s, row) in enumerate(zip(sig, rows)):
                if s in seen:
                    diff = row ^ rows[seen[s]]
                    if diff:
                        witness = (diff & -diff).bit_length()-1
                        break
                else:
                    seen[s] = j
            if witness is None:
                break
            assert witness not in tests
            tests.append(witness)
            splits += 1
            sig = [2*s+((row >> witness)&1) for s,row in zip(sig,rows)]
            if cap is not None and len(set(sig)) > cap:
                return None, (i, len(set(sig)))
        assert len(set(sig)) == len(set(rows))
        assert len(tests) <= len(set(rows))-1
        ids = {}
        new_reps = []
        trans = []
        for j,s in enumerate(sig):
            if s not in ids:
                ids[s] = len(ids)
                new_reps.append(candidates[j])
            trans.append(ids[s])
        layers.append(trans)
        reps = new_reps
        widths.append(len(reps))
    labels = [(table >> u)&1 for u in reps]
    return (layers, labels, widths, splits, queries), None


def exact_widths(table,n):
    result=[]
    for i in range(n+1):
        l=1<<(n-i); mask=(1<<l)-1
        result.append(len({(table>>(u*l))&mask for u in range(1<<i)}))
    return result


def eval_game(table,n,qs):
    a=[(table>>u)&1 for u in range(1<<n)]
    for q in reversed(qs):
        a=[(a[i]|a[i+1]) if q else (a[i]&a[i+1]) for i in range(0,len(a),2)]
    return a[0]


def eval_quotient(layers,labels,qs):
    a=labels
    for trans,q in zip(reversed(layers),reversed(qs)):
        a=[(a[trans[i]]|a[trans[i+1]]) if q else (a[trans[i]]&a[trans[i+1]]) for i in range(0,len(trans),2)]
    return a[0]


def check_table(table,n,qs_list):
    data,err=compile_quotient(table,n)
    assert err is None
    layers,labels,widths,splits,queries=data
    assert widths==exact_widths(table,n)
    assert splits<=sum(w-1 for w in widths[1:])
    assert queries==splits+n
    for qs in qs_list:
        assert eval_quotient(layers,labels,qs)==eval_game(table,n,qs)
    for cap in range(1,max(widths)+1):
        result,overflow=compile_quotient(table,n,cap)
        if max(widths)>cap:
            assert result is None and widths[overflow[0]]>=overflow[1]>cap
        else:
            assert result is not None and overflow is None
    return len(qs_list),max(widths),splits


def controls():
    for s in range(1,7):
        n=2*s+1; table_true=table_false=0
        for u in range(1<<s):
            for b in (0,1):
                for v in range(1<<s):
                    p=(u&v).bit_count()&1
                    idx=((u<<1)|b)<<s|v
                    table_true |= int(not b or p)<<idx
                    table_false |= (b&p)<<idx
        qs=[0]*s+[1]+[0]*s
        assert eval_game(table_true,n,qs)==1
        assert eval_game(table_false,n,qs)==0
        assert exact_widths(table_true,n)[s]==1<<s
        assert exact_widths(table_false,n)[s]==1<<s
        for u in range(1<<s):
            assert all((table_true >> ((u<<1)<<s|v))&1 for v in range(1<<s))
            assert not ((table_true >> (((u<<1)|1)<<s))&1)
    return 12


def robust_test(rng):
    tested=0
    for l in (4,8,12,16):
        mask=(1<<l)-1
        for _ in range(300):
            rows=[]
            for __ in range(25):
                x=rng.randrange(1<<l)
                if all(l/4<=(x^y).bit_count()<=3*l/4 for y in rows): rows.append(x)
            if not rows: continue
            centers=[rng.randrange(1<<l) for __ in range(rng.randint(1,len(rows)))]
            dist=[min(min((x^y).bit_count(),l-(x^y).bit_count()) for y in centers) for x in rows]
            assert sum(8*d<l for d in dist)<=len(centers)
            assert 8*sum(dist)>=l*(len(rows)-len(centers))
            tested+=1
    return tested


def main():
    rng=Random(20261202); tables=games=splits=0
    for n in range(1,4):
        qs=list(product((0,1),repeat=n))
        for table in range(1<<(1<<n)):
            g,_,s=check_table(table,n,qs); tables+=1; games+=g; splits+=s
    for n in range(4,9):
        for _ in range(60):
            qs=[tuple(rng.randrange(2) for __ in range(n)) for ___ in range(16)]
            g,_,s=check_table(rng.getrandbits(1<<n),n,qs); tables+=1; games+=g; splits+=s
    print(f'tables={tables}, games={games}, successful_refinements={splits}, paired_controls={controls()}, robust_center_cases={robust_test(rng)}, discrepancies=0')

if __name__=='__main__': main()
