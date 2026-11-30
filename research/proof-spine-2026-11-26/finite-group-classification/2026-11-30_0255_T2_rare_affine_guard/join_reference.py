"""Exact three-factor affine-guard join, independent of guard rank."""
from collections import Counter
from itertools import product
import random


def join3(columns, fixed, factors, rhs):
    """columns[x] is a packed binary guard column; factors=(variables, words).
    Private scopes are disjoint and fixed covers the complementary variables.
    Each support word is an original Boolean assignment, counted exactly once.
    The caller must establish these cell premises and disjointness across cells.
    """
    for x, value in fixed.items():
        if value:
            rhs ^= columns[x]
    maps = []
    for variables, words in factors:
        counts = Counter()
        for word in words:
            tag = 0
            for j, x in enumerate(variables):
                if word >> j & 1:
                    tag ^= columns[x]
            counts[tag] += 1
        maps.append(counts)
    a, b, c = sorted(maps, key=len)
    return sum(na * nb * c.get(rhs ^ u ^ v, 0)
               for u, na in a.items() for v, nb in b.items())


def test():
    rng = random.Random(89140)
    for _ in range(400):
        b = rng.randrange(0, 65)
        cols = [rng.getrandbits(b) for _ in range(10)]
        fixed = {9: rng.randrange(2)}
        fs = [(list(range(i, i+3)), rng.sample(range(8), rng.randrange(1, 9)))
              for i in (0, 3, 6)]
        words = list(product(*(w for _, w in fs)))
        tags = []
        for w in words:
            tag = cols[9] if fixed[9] else 0
            for (variables, _), word in zip(fs, w):
                for j, x in enumerate(variables):
                    if word >> j & 1:
                        tag ^= cols[x]
            tags.append(tag)
        for rhs in (rng.choice(tags), rng.getrandbits(b)):
            assert join3(cols, fixed, fs, rhs) == tags.count(rhs)
    print('800 exhaustive guard comparisons passed')


if __name__ == '__main__':
    test()
