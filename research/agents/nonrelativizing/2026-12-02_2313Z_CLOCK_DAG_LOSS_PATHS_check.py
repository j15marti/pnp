"""Exact finite tests for DAG loss-path bound. No SAT-performance claims."""
from itertools import product
from functools import lru_cache


def reset_map(x, j, out):
    return x if x & (1 << j) else (x | (1 << j)) & ~out[j]


def check():
    graphs = states = edges_checked = schedule_checks = 0
    for m in range(1, 6):
        arcs = [(i,j) for i in range(m) for j in range(i+1,m)]
        for bits in product((0,1), repeat=len(arcs)):
            out = [0]*m
            for (i,j), b in zip(arcs,bits):
                if b: out[i] |= 1 << j
            w = [0]*m
            for j in reversed(range(m)):
                w[j] = 1 + sum(w[i] for i in range(m) if out[j] >> i & 1)
            def phi(x):
                return sum(w[j] for j in range(m) if not (x >> j & 1))
            @lru_cache(None)
            def longest(x):
                best = 0
                for j in range(m):
                    y = reset_map(x,j,out)
                    if y != x:
                        assert phi(y) < phi(x)
                        best = max(best,1+longest(y))
                return best
            for x in range(1<<m):
                states += 1
                assert longest(x) == phi(x)
                z = x; n = 0
                while z != (1<<m)-1:
                    j = max(i for i in range(m) if not(z>>i&1))
                    y = reset_map(z,j,out)
                    assert phi(y) == phi(z)-1
                    z = y; n += 1; schedule_checks += 1
                assert n == phi(x)
                for j in range(m):
                    y = reset_map(x,j,out)
                    assert reset_map(y,j,out)==y
                    for i in range(m):
                        if x>>i&1 and not(y>>i&1):
                            assert out[j]>>i&1
                        edges_checked += 1
            graphs += 1
    print(f'ordered_DAGs={graphs}, initial_states={states}, loss_checks={edges_checked}, priority_events={schedule_checks}, discrepancies=0')


if __name__ == '__main__':
    check()
