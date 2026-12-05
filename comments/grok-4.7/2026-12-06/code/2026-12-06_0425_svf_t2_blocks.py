#!/usr/bin/env python3
"""Grok 4.7: punctured two-block exact-2-sum construction for M49-SVF-1 (t = 2).
Columns of H in F2^(a+b):  {(x,0): x != 0} U {(0,y): y != 0} U {one duplicate column}.
r = 2^a + 2^b - 1 columns (a,b >= 2), every syndrome = sum of exactly two DISTINCT columns,
so the coset-leader scheme stores r-(a+b) bits and reads 2 raw coordinates.
Checks: (1) exact-2-sum cover property for several (a,b); (2) exhaustive end-to-end check of the
snapshot/verifier scheme for small r; (3) table comparing upper bounds with SVF's lower bound."""
import itertools, math, sys
sys.path.insert(0, '.')
import importlib.util, os
_sp = importlib.util.spec_from_file_location("svf_frontier", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2026-12-06_0425_svf_frontier.py"))
_m = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_m)
verify_scheme, D, svf_saving, unequal_block_saving = _m.verify_scheme, _m.D, _m.svf_saving, _m.unequal_block_saving

def cols_ab(a, b):
    A = [x for x in range(1, 2 ** a)]                 # (x,0): low a bits
    B = [y << a for y in range(1, 2 ** b)]            # (0,y): high b bits
    return A + B + [A[0]]                             # duplicate one column

def exact2_cover(cols, m):
    sums = {}
    for i, j in itertools.combinations(range(len(cols)), 2):
        sums.setdefault(cols[i] ^ cols[j], (i, j))
    return len(sums) == 2 ** m

def best_punctured(r):
    best = None
    for a in range(2, 12):
        for b in range(a, 12):
            if 2 ** a + 2 ** b - 1 <= r and (best is None or a + b > best[0]):
                best = (a + b, a, b)
    return best

if __name__ == '__main__':
    print('== (1) exact-2-sum cover property of punctured two-block matrices')
    for a, b in [(2,2),(2,3),(3,3),(2,4),(3,4),(4,4),(4,5),(5,5),(6,6)]:
        c = cols_ab(a, b)
        print(f'a={a} b={b}: r={len(c)} m={a+b} cover={exact2_cover(c, a+b)}')
    print('\n== (2) exhaustive end-to-end scheme verification (all (x,y) in {0,1}^r x {0,1}^r)')
    for a, b in [(2,2),(2,3)]:
        c = cols_ab(a, b)
        n, mr = verify_scheme(len(c), 2, c, a + b)
        print(f'a={a} b={b}: r={len(c)} snapshot bits={len(c)-(a+b)} pairs checked={n} max raw reads={mr} all correct')
    print('\n== (3) t=2 table: s upper bounds vs SVF lower bound ceil(r - log2 D(r,2))')
    print(' r | SVF-upper | unequal-blocks-upper | punctured-upper | lower | punctured tight?')
    tight = []
    for r in range(3, 65):
        low = math.ceil(r - math.log2(D(r, 2)))
        p = best_punctured(r)
        pu = r - p[0] if p else None
        su = r - svf_saving(r, 2)
        uu = r - unequal_block_saving(r, 2)
        best_up = min(x for x in (su, uu, pu) if x is not None)
        if pu is not None and pu == low:
            tight.append(r)
        print(f'{r:2d} | {su:9d} | {uu:20d} | {str(pu):>15} | {low:5d} | {pu == low if pu is not None else "-"}')
    print('r in [3,64] where punctured construction meets the SVF lower bound (exact s_min):', tight)
    for k in range(3, 12):
        r = 2 ** k - 1
        low = math.ceil(r - math.log2(D(r, 2)))
        assert low == r - (2 * k - 2), (k, low)
        assert exact2_cover(cols_ab(k - 1, k - 1), 2 * k - 2)
    print('checked: for k=3..11, r=2^k-1, ceil(r-log2 D(r,2)) = r-2k+2 and cols_ab(k-1,k-1) is an exact-2-sum cover')
    print('\n== (4) negative control: corrupt the duplicate column of the r=7 matrix')
    c2 = cols_ab(2, 2); c2[-1] = c2[0] ^ 1
    print('corrupted cover:', exact2_cover(c2, 4))
    try:
        verify_scheme(7, 2, c2, 4); print('corrupted scheme passed (unexpected)')
    except AssertionError:
        print('corrupted scheme rejected by exhaustive verifier (AssertionError), as expected')
