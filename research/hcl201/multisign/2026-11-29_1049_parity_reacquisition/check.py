"""Standalone exact finite replay for RLB-017 parity reacquisition. Python 3."""
import functools, math, random, itertools
def D(n,q): return sum(math.comb(n,i) for i in range(q+1))
def optimal(n,S,y,q):
    @functools.lru_cache(None)
    def go(S,q):
        if not S: return 0
        if len({(x&y).bit_count()%2 for x in S})==1: return len(S)
        if not q: return 0
        return max(go(tuple(x for x in S if x>>j&1),q-1)+go(tuple(x for x in S if not x>>j&1),q-1) for j in range(n))
    return go(tuple(S),q)
def fiber(n,S):
    counts=[]
    for q in range(n+1):
        c=sum(optimal(n,S,y,q) for y in range(1<<n))
        assert c<=min(len(S)*(1<<n),D(n,q)*(1<<n))
        counts.append(c)
    return counts
def main():
    fs={m:fiber(3,tuple(i for i in range(8) if m>>i&1)) for m in range(1,256)}
    for m in range(256):
        for q in range(4):
            assert sum(fs.get(v,[0]*4)[q] for v in (m,255^m))<=min(64,16*D(3,q))
    rng=random.Random(23)
    for _ in range(100):
        fiber(4,tuple(i for i in range(16) if rng.getrandbits(1)) or (0,))
    code=[v for v in range(128) if functools.reduce(int.__xor__,(i+1 for i in range(7) if v>>i&1),0)==0]
    ds=[min((v^y).bit_count() for v in code) for y in range(128)]
    assert len(code)==16 and ds.count(0)==16 and ds.count(1)==112
    print("PASS: 255 n=3 fibers, 256 nonlinear one-bit caches, 100 n=4 fibers, 16160 query/depth cases, Hamming calibration")
if __name__=="__main__":main()
