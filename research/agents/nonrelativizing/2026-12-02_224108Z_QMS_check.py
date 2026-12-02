from itertools import product
from random import Random

def qeval(vals, starts_exist, depth):
    if depth == 0:
        return bool(vals[0])
    half = len(vals)//2
    combine = any if starts_exist else all
    return combine((qeval(vals[:half], not starts_exist, depth-1),
                    qeval(vals[half:], not starts_exist, depth-1)))

def mux_eval(games, depth):
    # Each game is (truth table, original existential start, desired truth).
    # Slot zero is universal and also chooses challenge index; subsequent
    # alternating slots supply one bit each. The inactive endpoint is ignored.
    def terminal(idx, slots):
        vals, start, desired = games[idx]
        effective = start if desired else not start
        offset = int(effective)  # universal offset 0, existential offset 1
        address = 0
        for bit in slots[offset:offset+depth]:
            address = 2*address+bit
        return bool(vals[address]) == desired
    def rec(slot, idx, slots):
        if slot == depth+1:
            return terminal(idx, slots)
        combine = all if slot % 2 == 0 else any
        return combine(rec(slot+1, idx, slots+(b,)) for b in (0,1))
    return all(rec(0, idx, ()) for idx in range(len(games)))

def canonical(rows, programs):
    missing = [t for t in product((0,1), repeat=rows) if t not in programs]
    if not missing: return None
    expected = min(missing)
    survivors = []
    for t in product((0,1), repeat=rows):
        good = all(any(d[a] != t[a] for a in range(rows)) and
                   (tp >= t or any(dp == tp for dp in programs))
                   for d in programs for tp in product((0,1), repeat=rows))
        if good: survivors.append(t)
    assert survivors == [expected]
    return expected

def main():
    prefix_checks=0; mixed_checks=0; canon_checks=0
    rng=Random(20261202)
    for r in range(4):
        tables=list(product((0,1), repeat=2**r))
        for vals in tables:
            for start, desired in product((False,True),repeat=2):
                expected=qeval(vals,start,r)==desired
                assert mux_eval([(vals,start,desired)],r)==expected
                prefix_checks+=1
        for _ in range(500):
            games=[(rng.choice(tables),bool(rng.randrange(2)),bool(rng.randrange(2))) for j in range(3)]
            assert mux_eval(games,r)==all(qeval(v,s,r)==b for v,s,b in games)
            mixed_checks+=1
    for rows in (2,4):
        pool=list(product((0,1),repeat=rows))
        for mask in range(1, (1<<len(pool))-1):
            programs=[v for i,v in enumerate(pool) if mask>>i&1]
            # All 14 nonempty proper subsets at rows=2; deterministic sample at 4.
            if rows==4 and mask % 127: continue
            assert canonical(rows,programs) is not None
            canon_checks+=1
    print(f'{prefix_checks=} {mixed_checks=} {canon_checks=} discrepancies=0')

if __name__=='__main__': main()
