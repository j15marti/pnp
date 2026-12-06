from itertools import product
from random import Random

def rank(rows):
    piv = {}
    for x in rows:
        while x:
            j = x.bit_length()-1
            if j in piv:
                x ^= piv[j]
            else:
                piv[j] = x
                break
    return len(piv)

def main():
    checks = [0,0,0,0]
    # Enumerate every discard set for small independent LIFO stacks.
    for h in range(1,6):
        for m in range(1,4):
            n = h*m
            life = [2*(h-i)-1 for i in range(h) for _ in range(m)]
            best = [10**9]*(n+1)
            for mask in range(1<<n):
                p = mask.bit_count()
                area = sum(v for i,v in enumerate(life) if not (mask>>i)&1)
                best[p] = min(best[p],area)
                checks[0] += 1
            for p in range(n+1):
                lower = sum(max(0,m*t-p) for t in range(1,h+1))+sum(max(0,m*t-p) for t in range(1,h))
                a,b = divmod(p,m); H = h-a
                closed = m*H*H-b*(2*H-1)
                assert best[p] == lower == closed
                checks[1] += 1
    # Arbitrary nonlinear caches on a 3-bit source. Exact raw-bit recovery
    # uses an adaptive decision tree: a query splits the current fiber.
    from functools import lru_cache
    @lru_cache(None)
    def rec(fiber,q):
        if len(fiber)<=1: return True
        if q==0: return False
        return any(all(rec(tuple(x for x in fiber if (x>>i)&1==b),q-1) for b in (0,1)) for i in range(3))
    for s in (0,1,2):
        for cache in product(range(1<<s),repeat=8):
            fibers = [tuple(x for x in range(8) if cache[x]==j) for j in range(1<<s)]
            for q in range(4):
                if all(rec(f,q) for f in fibers): assert s+q>=3
                checks[2]+=1
    # Linear correlated output blocks: distinct outputs equal 2^rank.
    rng = Random(49)
    for _ in range(1000):
        d=rng.randrange(1,7); h=rng.randrange(1,7); m=rng.randrange(1,4)
        blocks=[[rng.randrange(1<<d) for _ in range(m)] for _ in range(h)]
        for i in range(h):
            for j in range(i,h):
                rows=sum(blocks[i:j+1],[])
                vals={tuple((r&u).bit_count()%2 for r in rows) for u in range(1<<d)}
                assert len(vals)==1<<rank(rows)
                checks[3]+=1
    print('discard sets, frontier cases, nonlinear cache cases, linear interval cases:',checks,'total:',sum(checks))
if __name__=='__main__': main()
