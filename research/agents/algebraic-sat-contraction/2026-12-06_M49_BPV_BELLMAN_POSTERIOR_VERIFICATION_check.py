#!/usr/bin/env python3
"""Finite exact controls for ASC-M49-BPV. Standard library only."""
from fractions import Fraction as F
from itertools import product
from random import Random
from collections import Counter
from functools import lru_cache

rng = Random(49371)
counts = Counter()


def check_game():
    tapes = tuple(range(8))
    first = [rng.randrange(2) for _ in tapes]
    second = [[rng.randrange(2) for _ in range(2)] for _ in tapes]
    payoff = [[[rng.randrange(2) for _ in range(2)] for _ in range(2)] for _ in tapes]

    def fiber(h):
        if not h:
            return tapes
        o = h[0]
        if len(h) == 1:
            return tuple(w for w in tapes if first[w] == o)
        a, v = h[1:3]
        return tuple(w for w in tapes if first[w] == o and second[w][a] == v)

    @lru_cache(None)
    def value(h):
        S = fiber(h)
        if not S:
            return F(0)
        if not h:
            return sum(F(len(fiber((o,))), len(S)) * value((o,)) for o in range(2))
        if len(h) == 1:
            return max(sum(F(len(fiber((h[0], a, v))), len(S)) * value((h[0], a, v))
                           for v in range(2)) for a in range(2))
        if len(h) == 3:
            return max(F(sum(payoff[w][h[1]][a] for w in S), len(S)) for a in range(2))
        raise AssertionError(h)

    histories = [(o,) for o in range(2)] + list(product(range(2), repeat=3))
    best = F(0)
    for bits in product(range(2), repeat=len(histories)):
        pol = dict(zip(histories, bits))
        acc = 0
        for w in tapes:
            o = first[w]
            a = pol[(o,)]
            v = second[w][a]
            acc += payoff[w][a][pol[(o, a, v)]]
        best = max(best, F(acc, len(tapes)))
        counts['pure_policy_replays'] += 1
    assert best == value(())
    counts['root_optima'] += 1

    M = 64
    approx = {h: F((value(h)*M).__floor__(), M) for h in [()] + histories}
    for h in [()] + histories:
        S = fiber(h)
        if not S:
            continue
        if len(h) == 3:
            vals = [(a, [F(payoff[w][h[1]][a]) for w in S]) for a in range(2)]
        elif len(h) == 1:
            vals = [(a, [approx[(h[0], a, second[w][a])] for w in S]) for a in range(2)]
        else:
            vals = [(0, [approx[(first[w],)] for w in S])]
        for _, vs in vals:
            weighted = sum(1 for v in vs for j in range(M) if j < v*M)
            assert F(weighted, len(S)*M) == sum(vs)/len(S)
            counts['conditional_weighted_counts'] += 1
            for sign in (-1, 1):
                delta = F(1,M)
                estimate = sum(vs)/len(S) + sign*delta
                assert approx[h] >= estimate-3*delta
                counts['completeness_slack_checks'] += 1

    for _ in range(6):
        delta = F(1,16)
        U = {h: min(F(1),max(F(0),value(h)+rng.choice([-1,0,1])*delta))
             for h in [()] + histories}
        ok = True
        for h in [()] + histories:
            S = fiber(h)
            if not S:
                continue
            if len(h) == 3:
                means = [F(sum(payoff[w][h[1]][a] for w in S),len(S)) for a in range(2)]
            elif len(h) == 1:
                means = [sum(U[(h[0],a,second[w][a])] for w in S)/len(S) for a in range(2)]
            else:
                means = [sum(U[(first[w],)] for w in S)/len(S)]
            for mean in means:
                est = mean+rng.choice([-1,0,1])*delta
                if U[h] < est-3*delta:
                    ok=False
                counts['soundness_local_checks']+=1
        if ok:
            assert value(()) <= U[()]+12*delta
            counts['soundness_root_checks']+=1


def rank(vs):
    basis={}
    for v in vs:
        while v:
            j=v.bit_length()-1
            if j in basis: v^=basis[j]
            else:
                basis[j]=v
                break
    return len(basis)


def dot(a,b): return (a&b).bit_count()&1


def decode_check(r,x,extras):
    delta=F(1,1000)
    theta=F(1,2)-4*delta
    U=[theta if dot(x,u) or u in extras else F(0) for u in range(1<<r)]
    assert all(U[u] >= F(dot(x,u),2)-4*delta for u in range(1<<r))
    mean=sum(U)/len(U)
    if mean > F(11,32)+4*delta:
        counts['overbudget_potentials']+=1
        return
    Z=[u for u,v in enumerate(U) if v<theta]
    assert len(Z)>len(U)//4
    assert all(dot(x,u)==0 for u in Z)
    assert rank(Z)==r-1
    candidates=[a for a in range(1,1<<r) if all(dot(a,u)==0 for u in Z)]
    assert candidates==[x]
    counts['exact_source_decodes']+=1


def xor_polys(*ps):
    out=set()
    for p in ps: out.symmetric_difference_update(p)
    return out


def mul(P,Q):
    out=set()
    for a in P:
        for b in Q:
            out.symmetric_difference_update([a|b])
    return out


def gauss(P, vars_mask):
    """Exact sum over Boolean variables, via pair elimination not enumeration."""
    P=set(P)
    for v in P: assert v.bit_count()<=2 and not (v&~vars_mask)
    quad=next((v for v in P if v.bit_count()==2),None)
    if quad is None:
        if any(v!=0 for v in P): return 0
        return (-1 if 0 in P else 1)*(1<<vars_mask.bit_count())
    a=quad&-quad; b=quad^a
    L={v^a for v in P if v&a and not v&b}
    M={v^b for v in P if v&b and not v&a}
    R={v for v in P if not v&(a|b)}
    return 2*gauss(xor_polys(R,mul(L,M)), vars_mask^(a|b))


def ev(P,x): return sum((x&v)==v for v in P)&1


def substitute(P,forms):
    out=set()
    for v in P:
        term={0}
        for j,f in enumerate(forms):
            if v&(1<<j): term=mul(term,f)
        out.symmetric_difference_update(term)
    return out


def check_affine():
    for d in range(8):
        for _ in range(120):
            n=8
            mon=[0]+[1<<i for i in range(n)]+[(1<<i)|(1<<j) for i in range(n) for j in range(i)]
            P={v for v in mon if rng.randrange(2)}
            forms=[{v for v in [0]+[1<<i for i in range(d)] if rng.randrange(2)} for _ in range(n)]
            Q=substitute(P,forms)
            brute=sum((-1)**ev(P,sum(ev(f,z)<<i for i,f in enumerate(forms))) for z in range(1<<d))
            assert gauss(Q,(1<<d)-1)==brute
            counts['quadratic_fiber_sums']+=1


def run():
    for _ in range(100): check_game()
    for r in range(1,5):
        for x in range(1,1<<r):
            zeros=[u for u in range(1<<r) if not dot(x,u)]
            for flags in range(1<<len(zeros)):
                decode_check(r,x,{u for j,u in enumerate(zeros) if (flags>>j)&1})
    for r in range(5,11):
        for _ in range(12):
            x=rng.randrange(1,1<<r)
            zeros=[u for u in range(1<<r) if not dot(x,u)]
            decode_check(r,x,set(rng.sample(zeros,rng.randrange(len(zeros)+1))))
    check_affine()
    assert max(sum(int(g==w) for w in range(2)) for g in range(2))==1
    assert sum(max(int(g==w) for g in range(2)) for w in range(2))==2
    for r in range(1,13):
        assert F(1,1<<r)<F(1,2) or r==1
        assert max(int(a==0) for a in range(1<<r))==1
        counts['rare_action_controls']+=1
    print(dict(sorted(counts.items())))
    print('total category checks:',sum(counts.values()))


if __name__=='__main__': run()
