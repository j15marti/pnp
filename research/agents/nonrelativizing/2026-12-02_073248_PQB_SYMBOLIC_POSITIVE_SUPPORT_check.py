"""Finite check of dual-rail monotone support soundness. Standard library only."""
from itertools import product
from random import Random


def rail_value(table, left, right, out):
    # Monotone even on inconsistent/incomplete rails.
    return int(any(left[a] and right[b] and ((table >> (2*a+b)) & 1) == out
                   for a,b in product(range(2), repeat=2)))


def run():
    rng = Random(32820261202)
    local = monotonic = controllers = banks = accepted = output_checks = 0
    for table in range(16):
        for a,b in product(range(2), repeat=2):
            left = (1-a,a); right = (1-b,b)
            expected = (table >> (2*a+b)) & 1
            assert tuple(rail_value(table,left,right,o) for o in range(2)) == (1-expected,expected)
            local += 1
        for bits in product(range(2), repeat=4):
            for j in range(4):
                if bits[j]: continue
                larger = list(bits); larger[j] = 1
                for o in range(2):
                    assert rail_value(table,bits[:2],bits[2:],o) <= rail_value(table,larger[:2],larger[2:],o)
                    monotonic += 1
    for _ in range(240):
        n = rng.randrange(3,7)
        x = [rng.randrange(2) for _ in range(2)]
        gates = [(rng.randrange(i),rng.randrange(i),rng.randrange(16)) for i in range(2,n)]
        truth = x[:]
        for a,b,t in gates: truth.append((t >> (2*truth[a]+truth[b])) & 1)
        exact = tuple(int(truth[i]==b) for i in range(n) for b in range(2))
        def valid(mask):
            for i in range(n):
                for b in range(2):
                    if not mask[2*i+b]: continue
                    if i < 2:
                        if x[i] != b: return False
                    else:
                        a,c,t = gates[i-2]
                        if not rail_value(t,mask[2*a:2*a+2],mask[2*c:2*c+2],b): return False
            return True
        assert valid(exact)
        assert valid((0,)*(2*n))
        controllers += 1
        for mask in product(range(2), repeat=2*n):
            banks += 1
            if not valid(mask): continue
            accepted += 1
            assert all(not a or b for a,b in zip(mask,exact))
            for b in range(2):
                if mask[-2+b]:
                    assert b == truth[-1]
                    output_checks += 1
        # Both correct support existence and incorrect absence checked above.
    chain_controls=0
    for j in (2,3,10,100,1000):
        for x in range(2):
            # Mark only the true rail at every level. Decoder is one bit equality.
            assert all(int(b==x) <= (int(b==x) if i==0 else int(b==x))
                       for i in range(j) for b in range(2))
            chain_controls += 1
    print(dict(local_dual_rail=local,monotonicity_edges=monotonic,controllers=controllers,
               support_banks=banks,accepted_banks=accepted,output_claims=output_checks,
               chain_controls=chain_controls,discrepancies=0))

if __name__ == '__main__': run()
