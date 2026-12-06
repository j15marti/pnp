from math import comb
from random import Random

rng = Random(49)
checks = dict(lucas=0, residue_degree=0, congruence=0, leaf=0, threshold=0, randomized=0, affine_cut=0)

def degree(values):
    a = list(values)
    m = len(a).bit_length()-1
    assert len(a) == 1 << m
    for i in range(m):
        for x in range(1 << m):
            if x & (1 << i):
                a[x] ^= a[x ^ (1 << i)]
    return max((x.bit_count() for x, v in enumerate(a) if v), default=0)

for m in range(1, 11):
    for j in range(m.bit_length()):
        r = 1 << j
        f = [(x.bit_count() >> j) & 1 for x in range(1 << m)]
        assert degree(f) == r
        for x in range(1 << m):
            assert f[x] == comb(x.bit_count(), r) % 2
            checks['lucas'] += 1

# A random counting query: sum of arbitrary Boolean predicates on at most d
# input coordinates. This includes asymmetric predicates and negative literals.
for m in range(1, 8):
    for d in range(1, min(m, 4)+1):
        for _ in range(10):
            terms = []
            for _ in range(rng.randrange(1, 18)):
                idx = rng.sample(range(m), d)
                table = rng.getrandbits(1 << d)
                terms.append((idx, table))
            counts = [sum((table >> sum(((x >> i) & 1) << j for j, i in enumerate(idx))) & 1
                          for idx, table in terms) for x in range(1 << m)]
            for k in range(1, 5):
                for r in range(1 << k):
                    f = [int(c % (1 << k) == r) for c in counts]
                    assert degree(f) <= d*((1 << k)-1)
                    checks['residue_degree'] += 1

for a in range(25):
    for v in range(1, 9):
        b = a + (1 << v)
        for j in range(1, min(b, 64)+1):
            assert (comb(b,j)-comb(a,j)) % (1 << max(0,v-(j.bit_length()-1))) == 0
            checks['congruence'] += 1
for v in range(1, 9):
    for k in range(1, v+2):
        j = 1 << (v-k+1)
        c = comb(1 << v, j)
        assert c % (1 << k) == 1 << (k-1)
        checks['congruence'] += 1

# The accepting leaf of an exact AND-all protocol is the singleton all-ones.
# Greedily build a fixed-source transcript of random affine parity predicates;
# add raw coordinates if needed. Test degree and total charge on actual path.
for m in range(1, 10):
    for _ in range(30):
        full = (1 << m)-1
        fiber = set(range(1 << m))
        factors = []
        for mask in [rng.randrange(1, 1 << m) for _ in range(m)] + [1 << i for i in range(m)]:
            target = (full & mask).bit_count() & 1
            factors.append(mask)
            fiber = {x for x in fiber if ((x & mask).bit_count() & 1) == target}
            if fiber == {full}:
                break
        assert fiber == {full}
        f = [int(x in fiber) for x in range(1 << m)]
        assert degree(f) == m <= len(factors)
        checks['leaf'] += 1

# Same-source affine-cell reduction for a nonlinear retained state.
# Each AND operand is an XOR of input coordinates and previous gate values.
for m in range(1, 9):
    for _ in range(30):
        full = (1 << m)-1
        signals = [[(x >> i) & 1 for x in range(1 << m)] for i in range(m)]
        fiber = set(range(1 << m))
        g = rng.randrange(0, m+1)
        s = rng.randrange(0, m+1)
        def affine():
            mask = rng.randrange(1 << len(signals))
            flip = rng.randrange(2)
            return [flip ^ (sum(signals[i][x] for i in range(len(signals))
                               if (mask >> i) & 1) & 1) for x in range(1 << m)]
        for _ in range(g):
            u, v = affine(), affine()
            fiber = {x for x in fiber if u[x] == u[full]}
            signals.append([a & b for a, b in zip(u, v)])
        for _ in range(s):
            u = affine()
            fiber = {x for x in fiber if u[x] == u[full]}
        dim = len(fiber).bit_length()-1
        assert len(fiber) == 1 << dim
        assert dim >= m-g-s
        assert all((a ^ b ^ full) in fiber for a in fiber for b in fiber)
        charge = 0
        # Asymmetric nonlinear count of pairwise products; use mod 4.
        for _ in range(3):
            if len(fiber) == 1:
                break
            pairs = [(rng.randrange(m), rng.randrange(m)) for _ in range(5)]
            def reply(x):
                return sum(((x >> i) & 1)*((x >> j) & 1) for i,j in pairs) % 4
            target = reply(full)
            fiber = {x for x in fiber if reply(x) == target}
            charge += 2*(4-1)
        for i in range(m):
            if len(fiber) == 1:
                break
            fiber = {x for x in fiber if (x >> i) & 1}
            charge += 1
        assert fiber == {full}
        assert g+s+charge >= m
        checks['affine_cut'] += 1

# Threshold padding reduction to the variable high bit of a count.
for n in range(1, 8):
    M = 1 << n
    for count in range(M+1):
        for K in range(1, M+1):
            assert (((count+M-K) >> n) & 1) == (count >= K)
            checks['threshold'] += 1

# Random linear parity tests approximate AND-all, disproving an unrestricted
# bounded-error extension of exact degree lower bounds.
for m in range(1, 9):
    full = (1 << m)-1
    for x in range(1 << m):
        num = sum(((mask & (full ^ x)).bit_count() & 1) == 0 for mask in range(1 << m))
        assert num == ((1 << m) if x == full else (1 << (m-1)))
        checks['randomized'] += 1
print(checks, 'total', sum(checks.values()), 'all passed')
