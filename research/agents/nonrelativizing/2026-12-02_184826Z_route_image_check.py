from itertools import product
from math import comb

# A route on four seeds emits one of four active addresses and an abstention
# or binary label. Each distinct image point uses its first accepting seed.
M = 4
options = tuple(product(range(M), (-1, 0, 1)))
tables = tuple(product((0, 1), repeat=M))
routes = comparisons = hist_checks = sound_checks = conflict_routes = 0
for route in product(options, repeat=4):
    first = {}
    conflicting = False
    for y, b in route:
        if b == -1:
            continue
        if y in first and first[y] != b:
            conflicting = True
        first.setdefault(y, b)
    K = len(first)
    hist = [0] * (K + 1)
    sound = 0
    for f in tables:
        e = sum(f[y] != b for y, b in first.items())
        hist[e] += 1
        truth = all(b == -1 or f[y] == b for y, b in route)
        sound += truth
        if truth:
            assert e == 0
        comparisons += 1
    assert hist == [comb(K, e) * (1 << (M - K)) for e in range(K + 1)]
    hist_checks += 1
    assert sound == (0 if conflicting else 1 << (M - K))
    sound_checks += 1
    conflict_routes += conflicting
    routes += 1
print(dict(routes=routes, comparisons=comparisons, hist_checks=hist_checks,
           sound_checks=sound_checks, conflict_routes=conflict_routes))
