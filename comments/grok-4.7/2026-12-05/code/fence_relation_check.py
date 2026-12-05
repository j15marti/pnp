"""FENCE-1 checker (Grok 4.7, 2026-12-05).
Endpoint relation of a comparison path v0..vL with fixed orientation pattern sigma
(sigma_i = sign(v_i - v_{i-1}) in {+1,-1}) and unary sets U_i on internal vertices.
Claims tested exhaustively/randomly against brute force:
 (i)  sigma monotone up  => R = {(a,e): e > m(a)}, m nondecreasing  (down symmetric)
 (ii) sigma has interior extremum => R = A x E (product of unary sets)
 (iii) probe: UNION over non-monotone sigma with fixed first/last edge and
      sigma-dependent unary sets U_i[(s_i,s_{i+1})] -- is it still a product?
"""
import itertools, random

def brute(L, sig, U, x):
    """U[i] callable(i, value) -> bool for internal i=1..L-1."""
    R = set()
    for a in range(1, x+1):
        # forward reachable sets with explicit enumeration
        S = {a}
        for i in range(1, L):
            S = {w for w in range(1, x+1) if U(i, w) and any((w > p) if sig[i-1] > 0 else (w < p) for p in S)}
        for e in range(1, x+1):
            if any((e > p) if sig[L-1] > 0 else (e < p) for p in S):
                R.add((a, e))
    return R

def is_product(R, x):
    A = {a for a, _ in R}; E = {e for _, e in R}
    return R == {(a, e) for a in A for e in E}

def is_threshold(R, x, up):
    for a in range(1, x+1):
        col = sorted(e for (aa, e) in R if aa == a)
        if up:
            if col and col != list(range(col[0], x+1)): return False
        else:
            if col and col != list(range(1, col[-1]+1)): return False
    # monotone threshold in a
    th = []
    for a in range(1, x+1):
        col = [e for (aa, e) in R if aa == a]
        th.append((min(col) if up else max(col)) if col else (x+1 if up else 0))
    if up:
        # empty columns must form a suffix (m(a) = infinity for large a)
        return all(th[i] <= th[i+1] for i in range(x-1))
    return all(th[i] <= th[i+1] or th[i+1] == 0 and all(t == 0 for t in th[i+1:]) for i in range(x-1)) and \
           all(th[i] == 0 or th[i] <= th[i+1] for i in range(x-1) if th[i+1] != 0)

def min_closed(R):
    return all((min(a, b), min(c, d)) in R for (a, c) in R for (b, d) in R)

def main():
    rnd = random.Random(20261205)
    stats = dict(fixed=0, mono=0, extremum=0, union_tests=0, union_nonproduct=0)
    example = None
    for x in range(2, 6):
        for L in range(1, 6):
            for sig in itertools.product([1, -1], repeat=L):
                for trial in range(12 if L > 1 else 1):
                    sets = {(i, w): rnd.random() < 0.6 for i in range(1, L) for w in range(1, x+1)}
                    U = lambda i, w: sets[(i, w)]
                    R = brute(L, sig, U, x); stats['fixed'] += 1
                    if all(s == 1 for s in sig):
                        assert is_threshold(R, x, True) and min_closed(R); stats['mono'] += 1
                    elif all(s == -1 for s in sig):
                        assert min_closed(R); stats['mono'] += 1
                        # down: e < M(a) with M nondecreasing
                        for a in range(1, x+1):
                            col = sorted(e for (aa, e) in R if aa == a)
                            assert not col or col == list(range(1, col[-1]+1))
                    else:
                        assert is_product(R, x), (x, L, sig); stats['extremum'] += 1
    # (iii) union probe with sigma-dependent unary sets
    for x in range(2, 6):
        for L in range(3, 7):
            for trial in range(150):
                sets = {(i, s, t, w): rnd.random() < 0.55 for i in range(1, L) for s in (1, -1) for t in (1, -1) for w in range(1, x+1)}
                for f in (1, -1):
                    for l in (1, -1):
                        R = set()
                        for mid in itertools.product([1, -1], repeat=L-2):
                            sig = (f,) + mid + (l,)
                            if len(set(sig)) == 1: continue
                            U = lambda i, w, sig=sig: sets[(i, sig[i-1], sig[i], w)]
                            R |= brute(L, sig, U, x)
                        stats['union_tests'] += 1
                        if not is_product(R, x):
                            stats['union_nonproduct'] += 1
                            if example is None or (x, L) < (example[0], example[1]):
                                example = (x, L, f, l, sorted(R))
    print(stats)
    if example: print('smallest union non-product example (x,L,first,last,R):', example)

if __name__ == '__main__':
    main()

def closure_probe():
    """For union relations that are not products: are they min-closed or max-closed?"""
    rnd = random.Random(7)
    neither = 0; tot = 0; ex = None
    for x in range(2, 6):
        for L in range(3, 7):
            for trial in range(150):
                sets = {(i, s, t, w): rnd.random() < 0.55 for i in range(1, L) for s in (1, -1) for t in (1, -1) for w in range(1, x+1)}
                for f in (1, -1):
                    for l in (1, -1):
                        R = set()
                        for mid in itertools.product([1, -1], repeat=L-2):
                            sig = (f,) + mid + (l,)
                            if len(set(sig)) == 1: continue
                            U = lambda i, w, sig=sig: sets[(i, sig[i-1], sig[i], w)]
                            R |= brute(L, sig, U, x)
                        if is_product(R, x): continue
                        tot += 1
                        mx = all((max(a, b), max(c, d)) in R for (a, c) in R for (b, d) in R)
                        if not min_closed(R) and not mx:
                            neither += 1
                            if ex is None or (x, L) < (ex[0], ex[1]): ex = (x, L, f, l, sorted(R))
    print({'nonproduct_unions': tot, 'neither_min_nor_max_closed': neither})
    if ex: print('smallest neither example (x,L,first,last,R):', ex)

if __name__ == '__main__':
    closure_probe()
