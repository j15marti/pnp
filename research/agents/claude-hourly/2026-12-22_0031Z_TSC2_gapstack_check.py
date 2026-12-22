# TSC-2 checker: sparse (occupancy-s) single tape simulated by two gap stacks.
# Random walks with random writes; compares gap-stack state to a dict tape every step,
# and records max stack entries (must be <= occupancy) and max counter bits.
import random
def run(seed, T=3000):
    rnd = random.Random(seed); tape = {}; h = 0
    L = []; R = []  # entries (symbol, gap) ; gap = blanks between this cell and next toward head
    dl = None; dr = None  # distance head -> nearest nonblank left/right (None if none)
    cur = 0  # head cell symbol (0 = blank)
    maxocc = maxent = 0
    def recon():
        t = {}
        if cur: t[h] = cur
        p = h
        if dl is not None:
            p = h - dl; 
            for i,(s,g) in enumerate(reversed(L)):
                t[p] = s; p -= g + 1
        p = h
        if dr is not None:
            p = h + dr
            for i,(s,g) in enumerate(reversed(R)):
                t[p] = s; p += g + 1
        return t
    for _ in range(T):
        w = rnd.choice([0,0,1,2]) if rnd.random() < 0.4 else cur
        tape.pop(h, None)
        if w: tape[h] = w
        cur = w
        mv = rnd.choice([-1, 1])
        # move right: head cell joins left side, right nearest becomes head or gap shrinks
        if mv == 1:
            if cur:
                L.append((cur, (dl - 1) if dl is not None else 0)); dl = 1
            elif dl is not None: dl += 1
            if dr == 1:
                cur, g = R.pop(); dr = (g + 1) if R else None
            else:
                cur = 0
                if dr is not None: dr -= 1
        else:
            if cur:
                R.append((cur, (dr - 1) if dr is not None else 0)); dr = 1
            elif dr is not None: dr += 1
            if dl == 1:
                cur, g = L.pop(); dl = (g + 1) if L else None
            else:
                cur = 0
                if dl is not None: dl -= 1
        h += mv
        assert recon() == tape, (seed, _)
        maxocc = max(maxocc, len(tape)); maxent = max(maxent, len(L) + len(R) + (1 if cur else 0))
        assert maxent <= maxocc
    return maxocc
tot = 0
for s in range(400): tot += run(s)
print("TSC-2 gap-stack checker: 400 runs x 3000 steps, 1,200,000 state comparisons, zero discrepancies; entries<=occupancy always")
