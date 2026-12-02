"""SGC-1: exact finite checks of signed certificates and common XOR covers.
No SAT solver or probabilistic extrapolation used. Python 3 standard library.
"""
from itertools import product, combinations_with_replacement
from fractions import Fraction
from random import Random


def row(generator, continuation):
    ycount = len(continuation)
    w = [0] * (max(continuation) + 1)
    for v in continuation:
        w[v] += 1
    for y in generator:
        w[continuation[y]] -= 1
    return [Fraction(a, 2*ycount) for a in w]


def exact_margin_checks():
    count = 0
    for gen in product(range(4), repeat=2):
        missing = set(range(4)) - set(gen)
        for dest in product(range(2), repeat=4):
            w = row(gen, dest)
            for labels in product((-1, 1), repeat=2):
                if all(labels[dest[y]] == 1 for y in missing):
                    assert sum(a*b for a,b in zip(w, labels)) >= Fraction(1,4)
                    count += 1
    return count


def graph_checks():
    rng = Random(20261202)
    networks = candidates = certificates = 0
    for _ in range(250):
        # Three layers; layer 0 root, layer 1 two states, layer 2 two terminals.
        # State 0 in each layer is good. Valid replies from good states always
        # lead to state 0. Bad replies may lead anywhere.
        widths = (1,2,2)
        rows = []
        for j in range(2):
            layer=[]
            for i in range(widths[j]):
                gen=[rng.randrange(4) for _ in range(2)]
                dest=[rng.randrange(2) for _ in range(4)]
                if i==0:
                    for y in set(range(4))-set(gen): dest[y]=0
                layer.append(row(gen,dest))
            rows.append(layer)
        term=(1,rng.choice((-1,1)))
        def score(w, nxt): return sum(a*b for a,b in zip(w,nxt))
        def sign(v): return 1 if v>=0 else -1
        mid=tuple(sign(score(w,term)) for w in rows[1])
        root=sign(score(rows[0][0],mid))
        assert root==1 and mid[0]==1
        for a,b,c in product((-1,1),repeat=3):
            margins=[a*score(rows[0][0],(b,c))]+[v*score(w,term) for v,w in zip((b,c),rows[1])]
            candidates+=1
            if all(m> -Fraction(1,4) for m in margins):
                assert a==1 and b==1
                certificates+=1
            if a==-1 or b==-1: assert min(margins)<=-Fraction(1,4)
        networks+=1
    return networks,candidates,certificates


def cover_checks():
    # Eight-point random tape; two arbitrary dense sets each with at most
    # one missing tape. A common bank of two shifts covers both. A set of
    # at most one accepting tape cannot be covered with two shifts.
    U=set(range(8)); dense=[U]+[U-{i} for i in U]
    banks=list(combinations_with_replacement(range(8),2))
    def covers(A, bank): return {x^z for x in A for z in bank}==U
    checked=0
    for A,B in product(dense,repeat=2):
        assert any(covers(A,b) and covers(B,b) for b in banks)
        checked+=1
    for A in [set()]+[{i} for i in U]:
        assert not any(covers(A,b) for b in banks)
        checked+=1
    return checked


if __name__=='__main__':
    print('exact local margins:',exact_margin_checks())
    print('networks, candidate labels, valid certificates:',graph_checks())
    print('common cover cases:',cover_checks())
    print('all checks passed')
