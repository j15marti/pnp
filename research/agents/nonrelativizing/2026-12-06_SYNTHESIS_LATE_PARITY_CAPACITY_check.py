from itertools import product
import random

def parity(x): return x.bit_count() & 1

def span(rows):
    out={0}
    for a in rows: out |= {a^b for b in out}
    return out

def check():
    N=4; masks=range(1<<N); full=(1<<(1<<N))-1
    chars=[sum(parity(a&z)<<z for z in masks) for a in masks]
    simple=[0,full]+[u for j in range(N) for u in (chars[1<<j],full^chars[1<<j])]
    def good(fiber):
        return all(any(((t^g)&fiber)==0 for g in simple) for t in chars)
    assert not any(good(f) and good(full^f) for f in range(1<<16))
    K=span([0b0111,0b1000])
    assert all(min((a^b).bit_count() for b in K)<=1 for a in masks)
    checks=0
    for N in (2,3,4):
        Z=range(1<<N); full=(1<<(1<<N))-1
        chars=[sum(parity(a&z)<<z for z in Z) for a in Z]
        for h in Z:
            H=span([h]); D=set()
            for j in range(N):
                for k in range(N):
                    for truth in range(16):
                        D.add(sum(((truth >> (2*parity(h&z)+parity((1<<(j if not parity(h&z) else k))&z)))&1)<<z for z in Z))
            for a in Z:
                if min((a^u).bit_count() for u in H)<=2: continue
                for f in D:
                    for g in D:
                        assert (f^g^chars[a]).bit_count()==(1<<(N-1)); checks+=1
    rng=random.Random(49); cases=0
    for N in (3,4,5):
        Z=list(range(1<<N)); n=N-1
        for _ in range(100):
            while True:
                A=[rng.choice(Z) for i in range(n)]
                C=span(A)
                if len(C)==1<<n: break
            H=span([rng.choice(Z)])
            U={h^b for h in H for b in [0]+[1<<j for j in range(N)]}
            L=max(sum((a^w) in U for a in C) for w in Z)
            s=rng.randrange(0,3); cache=[rng.randrange(1<<s) for z in Z]
            h=max(H); num=0
            for a in C:
                for c in range(1<<s):
                    for hv in (0,1):
                        fiber=[z for z in Z if cache[z]==c and parity(h&z)==hv]
                        num+=max(sum(abs(sum((-1)**parity(a&z) for z in fiber if parity((1<<j)&z)==b)) for b in (0,1)) for j in range(N))
            den=len(Z)*len(C)
            assert num*num*len(C)<=(1<<s)*L*den*den
            cases+=1
    print("One-bit nonlinear cache partitions tested: 65536; valid: 0")
    print("Two-bit linear cache covering radius: 1")
    print("Orthogonality assertions:",checks)
    print("Nonlinear cache/list-capacity controls:",cases)

if __name__=="__main__": check()
