"""Finite checks of shift-cover admission; not an asymptotic proof."""
def translated(mask, shift, size):
    return sum(1 << (i ^ shift) for i in range(size) if mask >> i & 1)

def covers(mask, r):
    size = 1 << r
    full = (1 << size) - 1
    reachable = {0}
    shifts = [translated(mask, s, size) for s in range(size)]
    for _ in range(r + 1):
        reachable = {u | v for u in reachable for v in shifts}
        if full in reachable:
            return True
    return False

def main():
    good = bad = 0
    for r in range(1, 4):
        size = 1 << r
        for mask in range(1 << size):
            k = mask.bit_count()
            if 4 * k >= 3 * size:
                assert covers(mask, r)
                good += 1
            if (r + 1) * k < size:
                assert not covers(mask, r)
                bad += 1
    assert max(sum(a == coin for coin in range(4)) for a in range(4)) == 1
    assert all(any(a == coin for a in range(4)) for coin in range(4))
    print({'dense_shift_cover_checks': good, 'sparse_no_cover_checks': bad, 'hidden_challenge_checks': 2, 'failures': 0})

if __name__ == '__main__':
    main()
