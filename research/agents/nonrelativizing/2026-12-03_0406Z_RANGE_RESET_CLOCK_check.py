"""Exact finite tests of reset-clock contraction; exhaustive first-hit search is a test oracle, not a fast SAT implementation."""
from itertools import product
from random import Random

def jump(T,x,h):
    while h:
        if h&1: x=T[x]
        T=tuple(T[y] for y in T)
        h//=2
    return x

def accelerated(T,selector,targets,x,H):
    def hit(s):
        for t in range(min(H,len(T))):
            z=jump(T,s,t)
            if selector[z]>=0: return t+1, targets[selector[z]]
        return None
    edges={z:hit(z) for z in targets}
    if H==0: return x
    e=hit(x)
    if e is None or e[0]>H: return jump(T,x,H)
    cost,x=e; H-=cost
    seen={}
    while H:
        if x in seen:
            cycle=seen[x]-H
            assert cycle>0
            H%=cycle
            seen.clear()
            if not H: break
        seen[x]=H
        e=edges[x]
        if e is None or e[0]>H: return jump(T,x,H)
        cost,x=e; H-=cost
    return x

def main():
    count=0
    for T in product(range(3),repeat=3):
        for target in range(3):
            for mask in range(8):
                sel=tuple(0 if mask>>x&1 else -1 for x in range(3))
                F=tuple(target if sel[x]>=0 else T[x] for x in range(3))
                for x in range(3):
                    for H in (0,1,2,3,4,7,16,2**80+13):
                        assert accelerated(T,sel,(target,),x,H)==jump(F,x,H)
                        count+=1
    print('exhaustive endpoints',count)
    rng=Random(421); count=0
    for _ in range(1000):
        n=rng.randrange(2,20); T=tuple(rng.randrange(n) for _ in range(n))
        targets=tuple(rng.sample(range(n),rng.randrange(1,n+1)))
        sel=tuple(rng.randrange(-1,len(targets)) for _ in range(n))
        F=tuple(targets[sel[x]] if sel[x]>=0 else T[x] for x in range(n))
        for H in (0,1,n,2*n,2**101+17):
            x=rng.randrange(n)
            assert accelerated(T,sel,targets,x,H)==jump(F,x,H)
            count+=1
    print('random endpoints',count)
    count=0
    for m in (1,2,3):
        M=1<<m
        T=tuple((x-1)%M if x<M else M+(x-M+1)%M for x in range(2*M))
        for mask in range(1,1<<M):
            sel=tuple(0 if x<M and mask>>x&1 else -1 for x in range(2*M))
            expected=M+mask.bit_length()-1
            F=tuple(M if sel[x]>=0 else T[x] for x in range(2*M))
            assert accelerated(T,sel,(M,),M-1,M)==expected==jump(F,M-1,M)
            count+=1
    print('lexicographic maximum truth tables',count)
    print('all checks passed')

if __name__=='__main__': main()
