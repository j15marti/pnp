"""Finite checks of interactive early leakage (IEL). No asymptotic proof claim."""
import itertools, math
from fractions import Fraction

def sign(x,y): return (-1)**((x&y).bit_count()%2)
def parity(x,y): return (x&y).bit_count()%2

def subset(m):
    for b in range(1,1<<m): yield [i for i in range(m) if b>>i&1]

# Every nonempty rectangle, degree <= 1 signed decision-tree decoders.
checks=0
for n in (1,2,3):
    N=1<<n
    for F in subset(N):
        for B in subset(N):
            for q in (0,1):
                D=sum(math.comb(n,i) for i in range(q+1))
                # Optimize separately for every y; constant and signed single bit.
                total=0
                for y in B:
                    vals=[abs(sum(sign(x,y^z) for x in F)) for z in ([0] if q==0 else [0]+[1<<i for i in range(n)])]
                    total+=max(vals)
                corr=Fraction(total,len(F)*len(B))
                bound=Fraction(D*N,len(F)*len(B))
                assert corr*corr<=bound
                if corr==1: assert len(F)*len(B)<=D*N
                checks+=1
# Tight leakage/space construction: reveal first l mask bits, store suffix X
# and prefix parity in retained state, no later raw probes.
for n in range(1,8):
    for l in range(n+1):
        for x,y in itertools.product(range(1<<n),repeat=2):
            mask=(1<<l)-1
            state=(x>>l,parity(x,y&mask))
            assert state[1]^parity(state[0],y>>l)==parity(x,y)
            checks+=1
# Interactive transcript partition: Alice sends first bit, Bob responds with
# seed bit at that index. Each transcript rectangle and product probability.
for n in range(2,7):
    N=1<<n
    leaves={}
    for x,y in itertools.product(range(N),repeat=2):
        a=x&1; b=(y>>a)&1
        leaves.setdefault((a,b),set()).add((x,y))
    for pairs in leaves.values():
        A={x for x,y in pairs}; B={y for x,y in pairs}
        assert pairs==set(itertools.product(A,B)); checks+=1
# Tiny challenge distributions with nonzero bias: every nonempty fiber and
# seed subset, optimize depth-0 and depth-1 decoders, use actual max bias.
n=3; N=1<<n
for support in ([0,1,2,4],[0,1,2,3,4,5,6],[1,2,3,4,5]):
    delta=max(Fraction(abs(sum(sign(v,y) for y in support)),len(support)) for v in range(1,N))
    for F in subset(N):
        for inds in subset(len(support)):
            B=[support[i] for i in inds]
            p=Fraction(len(B),len(support))
            for q in (0,1):
                D=sum(math.comb(n,i) for i in range(q+1))
                total=sum(max(abs(sum(sign(x,y^z) for x in F)) for z in ([0] if q==0 else [0]+[1<<i for i in range(n)])) for y in B)
                corr=Fraction(total,len(F)*len(B))
                assert corr*corr<=D*(Fraction(1,len(F))+delta)/p
                checks+=1
print('IEL finite assertions passed:',checks)
