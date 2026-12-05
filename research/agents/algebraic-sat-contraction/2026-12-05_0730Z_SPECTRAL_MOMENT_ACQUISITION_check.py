"""Exact integer checks of prefix Fourier moments; no external dependencies."""
from itertools import product
from random import Random


def parity(x): return x.bit_count() & 1


def span(vs):
    s = {0}
    for v in vs: s |= {x ^ v for x in s}
    return s


def count(d, rows):
    pivots = {}
    for a, b in rows:
        while a:
            p = a.bit_length() - 1
            if p not in pivots:
                pivots[p] = (a, b)
                break
            q, c = pivots[p]
            a, b = a ^ q, b ^ c
        else:
            if b: return 0
    return 1 << (d - len(pivots))


def prefix_moment(d, events, pre, t):
    # Event = (independent kernel basis, one point). Prefix fixes low bits.
    p = [(1 << j, b) for j, b in enumerate(pre)]
    total = 0
    for ids in product(range(len(events)), repeat=t):
        rows, shift, w = p.copy(), 0, 1
        for i in ids:
            vs, v = events[i]
            rows.extend((q, 0) for q in vs)
            shift ^= v
            w <<= len(vs)
        total += w * (count(d, rows + [(shift, 0)]) - count(d, rows + [(shift, 1)]))
    if not any(pre):
        total -= sum(1 << len(vs) for vs, _ in events) ** t
    return total


def direct(d, events):
    points = [{z ^ v for z in span(vs)} for vs, v in events]
    B = [sum(y in e for e in points) for y in range(1 << d)]
    C = [sum(b * (-1 if parity(a & y) else 1) for y, b in enumerate(B)) for a in range(1 << d)]
    return B, C


def acquire(d, events, k):
    theta = sum(1 << len(vs) for vs, _ in events) - (1 << d)
    assert theta >= 0
    def potential(pre):
        return prefix_moment(d, events, pre, 2*k+2) - theta**2 * prefix_moment(d, events, pre, 2*k)
    pre = ()
    if potential(pre) <= 0: return None
    for _ in range(d):
        pre = pre + ((0,) if potential(pre + (0,)) > 0 else (1,))
        assert potential(pre) > 0
    return sum(b << j for j,b in enumerate(pre))


def energy_search(d, events):
    theta = sum(1 << len(vs) for vs, _ in events) - (1 << d)
    assert theta >= 0
    stack = [()]
    while stack:
        pre = stack.pop()
        if prefix_moment(d, events, pre, 2) <= theta**2: continue
        if len(pre) == d: return sum(b << j for j,b in enumerate(pre))
        stack.extend([pre+(1,),pre+(0,)])
    return None


def main():
    rng=Random(20261204)
    prefix_checks=energy_checks=moment_checks=0
    for _ in range(100):
        d=rng.randint(2,6)
        events=[]
        for _ in range(rng.randint(2,5)):
            vs=[]
            for _ in range(rng.randrange(d+1)):
                choices=list(set(range(1<<d))-span(vs))
                if choices: vs.append(rng.choice(choices))
            events.append((vs,rng.randrange(1<<d)))
        B,C=direct(d,events)
        for length in range(d+1):
            for pre in [tuple(rng.randrange(2) for _ in range(length)),(0,)*length]:
                for t in (2,4):
                    expected=sum(C[a]**t for a in range(1,1<<d) if all((a>>j)&1==b for j,b in enumerate(pre)))
                    assert prefix_moment(d,events,pre,t)==expected
                    prefix_checks+=1
        theta=C[0]-(1<<d)
        if theta>=0:
            a=energy_search(d,events)
            assert (a is not None)==(max(map(abs,C[1:]))>theta)
            if a is not None: assert abs(C[a])>theta and min(B)==0
            energy_checks+=1
            a=acquire(d,events,1)
            assert (a is not None)==(sum(c**4-theta**2*c*c for c in C[1:])>0)
            if a is not None: assert abs(C[a])>theta and min(B)==0
            moment_checks+=1
    # Analytic counterfamily spectrum: two 1/2, three 1/4, three 1/4-delta
    # and 2^(r+2)-4 additional coefficients of magnitude delta.
    counter_checks=0
    for k in range(1,9):
        found=False
        for r in range(1,100):
            scale=1<<(r+2); a=scale//2; b=scale//4; theta=a-1
            def M(t): return 2*a**t+3*b**t+3*(b-1)**t+(scale-4)
            if M(2*k+2)<=theta**2*M(2*k):
                found=True
                assert a>theta
                print(f'fixed-moment failure k={k}: auxiliary bits r={r}')
                break
        assert found
        counter_checks+=1
    cycle=[1,2,4,3,6,7,5]
    pairs=[(a,cycle[(i+1)%7]) for i,a in enumerate(cycle)]
    assert len({a^b for a,b in pairs})==7
    assert [sum(y in (a,b) for a,b in pairs) for y in range(8)]==[0]+[2]*7
    # Check every affine flat in one block (deduplicated).
    spaces={frozenset(span(vs)) for j in range(4) for vs in product(range(8),repeat=j)}
    flats={frozenset(y^v for y in s) for s in spaces for v in range(8)}
    assert all((2*sum(y!=0 for y in f)<len(f))==(f=={0}) for f in flats)
    print(f'F8 amplifier affine flats={len(flats)}; zero failures')
    print(f'prefix moments={prefix_checks}; complete energy searches={energy_checks}; moment-guided acquisitions={moment_checks}; fixed-moment counterfamilies={counter_checks}; zero failures')

if __name__=='__main__': main()
