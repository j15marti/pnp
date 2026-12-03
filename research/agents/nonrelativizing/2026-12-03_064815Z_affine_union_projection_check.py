"""AUP-1: finite checks; Python 3, standard library only."""
from random import Random
from collections import defaultdict

def fiber_count(rows, x, m, w):
    basis = {}
    for mask, rhs in rows:
        rhs ^= (mask & x).bit_count() & 1
        a = mask >> m
        while a:
            pivot = a.bit_length()-1
            if pivot not in basis:
                basis[pivot] = (a, rhs)
                break
            b,c = basis[pivot]
            a ^= b
            rhs ^= c
        else:
            if rhs:
                return 0
    return 1 << (w-len(basis))

def union_fiber_count(flats, x, m, w):
    total = 0
    for subset in range(1, 1 << len(flats)):
        rows = [row for j,flat in enumerate(flats) if subset >> j & 1 for row in flat]
        total += (1 if subset.bit_count() & 1 else -1)*fiber_count(rows,x,m,w)
    return total

def sparse_zero(terms):
    groups = defaultdict(int)
    for p,c in terms:
        groups[p] += c
    if not groups:
        return True
    carry = 0
    exponents = sorted(groups)
    for i,p in enumerate(exponents):
        carry += groups[p]
        if i+1 == len(exponents):
            return carry == 0
        gap = exponents[i+1]-p
        if carry:
            if gap >= abs(carry).bit_length() or carry % (1<<gap):
                return False
            carry //= 1<<gap
    raise AssertionError

def holds(rows,a):
    return all(((a & mask).bit_count() & 1) == rhs for mask,rhs in rows)

def disj(x,r):
    return all((x >> (2*i) & 3) != 3 for i in range(r))

def selector_flats(r,two_blocks,complement=False):
    l = r.bit_length()-1
    bmask = 1 << (2*r)
    def select(i,offset):
        return [(1 << (offset+j), i >> j & 1) for j in range(l)]
    out = []
    for i in range(r):
        zm = [(bmask,0)] + select(i,2*r+1)
        wm = [(bmask,1)] + (select(i,2*r+1+l) if two_blocks else [])
        a,b = 1 << (2*i), 1 << (2*i+1)
        if not complement:
            out.extend([zm+[(a,0)],zm+[(b,0)],wm+[(a,1),(b,1)]])
        else:
            assert two_blocks
            out.extend([zm+[(a,1),(b,1)],wm+[(a,0)],wm+[(b,0)]])
    return out

def subspaces(n):
    spaces = {frozenset([0])}
    level = spaces
    for _ in range(n):
        new = set()
        for s in level:
            for a in range(1<<n):
                if a not in s:
                    new.add(s | frozenset(v^a for v in s))
        spaces |= new
        level = new
    return spaces

def main():
    rng = Random(174901)
    counts = intersections = 0
    for _ in range(500):
        m,w = rng.randrange(5),rng.randrange(5)
        flats = [[(rng.randrange(1<<(m+w)),rng.randrange(2)) for _ in range(rng.randrange(7))] for _ in range(rng.randrange(7))]
        for x in range(1<<m):
            expected = sum(any(holds(f,x|(z<<m)) for f in flats) for z in range(1<<w))
            assert union_fiber_count(flats,x,m,w)==expected
            counts += 1
            intersections += (1<<len(flats))-1
    one = two = terminal = 0
    for r in (1,2,4,8):
        m = 2*r+1
        for x in range(1<<m):
            if r==8 and rng.randrange(128):
                continue
            target = disj(x,r) ^ bool(x>>(2*r)&1)
            p = selector_flats(r,False)
            assert all(any(holds(f,x|(z<<m)) for f in p) for z in range(r))==target
            one += 1
            p = selector_flats(r,True)
            q = selector_flats(r,True,True)
            outcomes = []
            for z in range(r):
                row = []
                for w in range(r):
                    y = x|(z<<m)|(w<<(m+r.bit_length()-1))
                    v = any(holds(f,y) for f in p)
                    assert v != any(holds(f,y) for f in q)
                    row.append(v)
                    terminal += 1
                outcomes.append(any(row))
            assert all(outcomes)==target
            two += 1
    flat_checks = 0
    for r in (1,2,3):
        n = 2*r
        good = {x for x in range(1<<n) if disj(x,r)}
        assert len(good)==3**r
        maximum = 0
        for s in subspaces(n):
            unseen = set(range(1<<n))
            while unseen:
                a = next(iter(unseen))
                coset = {v^a for v in s}
                unseen -= coset
                if coset <= good:
                    assert len(coset)<=2**r
                    maximum = max(maximum,len(coset))
                    flat_checks += 1
        assert maximum==2**r
    sparse_checks = 0
    for _ in range(5000):
        terms = [(rng.randrange(100),rng.choice([-1,0,1])) for _ in range(rng.randrange(60))]
        assert sparse_zero(terms)==(sum(c*(1<<p) for p,c in terms)==0)
        sparse_checks += 1
    for p in (0,10**6,10**100):
        assert sparse_zero([(p,1),(p,1),(p+1,-1)])
        assert not sparse_zero([(p,1),(p+10**100,-1)])
        assert sparse_zero([(0,1),(0,-1),(p,1),(p,-1)])
        sparse_checks += 3
    print('sparse signed power comparisons:',sparse_checks)
    print('random union fiber counts:',counts,'intersection systems:',intersections)
    print('one block:',one,'two blocks:',two,'terminal complement checks:',terminal)
    print('contained affine flat checks:',flat_checks,'failures: 0')

if __name__=='__main__':
    main()
