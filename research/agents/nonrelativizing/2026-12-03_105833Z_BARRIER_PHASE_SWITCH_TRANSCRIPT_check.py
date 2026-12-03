"""Finite checker for one-copy phase-switch adaptive quantified transcripts.
Run: python3 phase_switch_transcript_check.py
Standard library only. Truth tables represent small explicit circuits.
"""
import itertools as it
import random


def game(k, payoff):
    def rec(bits):
        if len(bits) == k:
            return bool(payoff(bits))
        vals = (rec(bits + (v,)) for v in (0, 1))
        return any(vals) if len(bits) % 2 == 0 else all(vals)
    return rec(())


def lookup(table, bits):
    idx = sum(b << i for i, b in enumerate(bits))
    return (table >> idx) & 1


def phase_check(k, table, a):
    # W = exists z1 forall z2 ... V. Positive uses phase 0; negative phase 1.
    return game(k+1, lambda y: lookup(table, y[:k] if a else y[1:]) == a)


def merged_check(k, tables, a):
    r = len(a)
    def rec(blocks):
        if len(blocks) == k+1:
            return all(lookup(tables[i][a[:i]], tuple(blocks[j+(1-a[i])][i] for j in range(k))) == a[i] for i in range(r))
        vals = (rec(blocks+(v,)) for v in it.product((0,1), repeat=r))
        return any(vals) if len(blocks)%2==0 else all(vals)
    return rec(())


def greedy(k, tables):
    a=()
    for tab in tables:
        a += (int(game(k, lambda z: lookup(tab[a], z))),)
    return a


def run():
    counts={'single_phase':0,'merged_transcripts':0,'adaptive_networks':0,'lex_checks':0}
    for k in range(1,5):
        for t in range(1<<(1<<k)):
            w=game(k,lambda z:lookup(t,z))
            for a in (0,1):
                assert phase_check(k,t,a)==(w==a)
                counts['single_phase']+=1
    rng=random.Random(328)
    for k,r,rep in [(1,2,64),(2,2,256),(3,2,128),(1,3,128),(2,3,64)]:
        for _ in range(rep):
            tables=[{p:rng.randrange(1<<(1<<k)) for p in it.product((0,1),repeat=i)} for i in range(r)]
            answer=greedy(k,tables)
            valid=[]; one_sided=[]
            for a in it.product((0,1),repeat=r):
                res=merged_check(k,tables,a)
                assert res==(a==answer), (k,r,a,answer)
                if res: valid.append(a)
                if all(not bit or game(k,lambda z,i=i:lookup(tables[i][a[:i]],z)) for i,bit in enumerate(a)):
                    one_sided.append(a)
                counts['merged_transcripts']+=1
            assert valid==[answer]
            assert max(one_sided)==answer
            for out_table in (0, (1<<(1<<r))-1, rng.randrange(1<<(1<<r))):
                for b in (0,1):
                    assert any(lookup(out_table,a)==b for a in valid)==(lookup(out_table,answer)==b)
                    counts['lex_checks']+=1
            counts['adaptive_networks']+=1
    print(counts, 'discrepancies=0')


if __name__=='__main__':
    run()
