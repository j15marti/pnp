"""FEP-1 probe: endpoint relations of comparison paths, union over all internal
sign patterns (signs in {-1,0,+1}, equality allowed) with ONLY the first and last
edge signs fixed, and sign-dependent unary sets U_i[(s_i, s_{i+1})].
Question: is R always closed under the coordinatewise median (majority) polymorphism?"""
import itertools, random

def rel(L, sig, U, x):
    R = set()
    for a in range(1, x+1):
        S = {a}
        for i in range(1, L):
            s = sig[i-1]
            S = {w for w in range(1, x+1) if U(i, w) and any((w > p) - (w < p) == s for p in S)}
        for e in range(1, x+1):
            if any((e > p) - (e < p) == sig[L-1] for p in S):
                R.add((a, e))
    return R

def med(a, b, c): return sorted((a, b, c))[1]

def median_closed(R):
    P = list(R)
    for p in P:
        for q in P:
            for r in P:
                if (med(p[0], q[0], r[0]), med(p[1], q[1], r[1])) not in R:
                    return False, (p, q, r)
    return True, None

def run(signs, seed, label):
    rnd = random.Random(seed)
    tot = bad = 0; ex = None
    for x in range(2, 6):
        for L in range(1, 6):
            for trial in range(60 if L > 1 else 3):
                sets = {(i, s, t, w): rnd.random() < 0.6 for i in range(1, L) for s in signs for t in signs for w in range(1, x+1)}
                for f in signs:
                    for l in signs:
                        R = set()
                        mids = itertools.product(signs, repeat=max(L-2, 0)) if L >= 2 else [()]
                        for mid in mids:
                            sig = (f,) + tuple(mid) + (l,) if L >= 2 else (f,)
                            if L == 1 and f != l: continue
                            R |= rel(L, sig, lambda i, w, sig=sig: sets[(i, sig[i-1], sig[i], w)], x)
                        if not R: continue
                        tot += 1
                        ok, w = median_closed(R)
                        if not ok:
                            bad += 1
                            if ex is None or (x, L) < (ex[0], ex[1]): ex = (x, L, f, l, sorted(R), w)
    print(label, {'relations': tot, 'not_median_closed': bad})
    if ex: print('  smallest failure (x,L,first,last,R,witness):', ex)
    return bad

if __name__ == '__main__':
    run((1, -1), 11, 'strict signs only (no equality):')
    run((1, 0, -1), 12, 'signs with equality, endpoint edge signs fixed:')

def run_refined(seed, label):
    """Guess per end: (edge sign, first NONZERO sign from that end); all-zero paths separate."""
    signs = (1, 0, -1)
    rnd = random.Random(seed)
    tot = bad = 0; ex = None; failures_by_end = {}
    for x in range(2, 6):
        for L in range(1, 6):
            for trial in range(60 if L > 1 else 3):
                sets = {(i, s, t, w): rnd.random() < 0.6 for i in range(1, L) for s in signs for t in signs for w in range(1, x+1)}
                groups = {}
                for sig in itertools.product(signs, repeat=L):
                    nz = [s for s in sig if s]
                    key = (sig[0], sig[-1], nz[0] if nz else 0, nz[-1] if nz else 0)
                    groups.setdefault(key, []).append(sig)
                for key, sigs in groups.items():
                    R = set()
                    for sig in sigs:
                        R |= rel(L, sig, lambda i, w, sig=sig: sets[(i, sig[i-1], sig[i], w)], x)
                    if not R: continue
                    tot += 1
                    ok, w = median_closed(R)
                    if not ok:
                        bad += 1; failures_by_end[key] = failures_by_end.get(key, 0) + 1
                        if ex is None or (x, L) < (ex[0], ex[1]): ex = (x, L, key, sorted(R), w)
    print(label, {'relations': tot, 'not_median_closed': bad, 'fail_keys': failures_by_end})
    if ex: print('  smallest failure (x,L,key,R,witness):', ex)

if __name__ == '__main__':
    run_refined(13, 'equality allowed, guess (edge sign, first nonzero sign) at each end:')
