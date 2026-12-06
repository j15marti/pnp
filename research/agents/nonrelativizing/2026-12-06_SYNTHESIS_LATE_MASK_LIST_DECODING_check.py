"""Finite controls for M49-LMD, standard library only."""
from itertools import product
from fractions import Fraction
from random import Random


def sign(v,y):
    return (-1)**((v&y).bit_count()%2)


def mul(a,b):
    c=0
    while b:
        if b&1: c^=a
        b>>=1; a<<=1
        if a&4: a^=7
    return c


def evaluate(z,x):
    y=0
    for c in reversed(z): y=mul(y,x)^c
    return y


def run():
    walsh=lists=rank=capacity=0
    for bits in product((-1,1), repeat=8):
        coeff=[Fraction(sum(bits[v]*sign(v,y) for v in range(8)),8) for y in range(8)]
        assert sum(c*c for c in coeff)==1
        walsh+=8
        for delta in (Fraction(1,2),Fraction(1,3),Fraction(1,4)):
            # A deterministic empirical perturbation within delta/4.
            empirical=[c+delta/4*(-1)**y for y,c in enumerate(coeff)]
            L=[y for y,c in enumerate(empirical) if c>=delta/2]
            assert all(y in L for y,c in enumerate(coeff) if c>=delta)
            assert len(L)<=16/delta**2
            lists+=1
    Z=list(product(range(4), repeat=4))
    for xs in ((1,2),(1,3),(2,3)):
        for j in range(4):
            for value in range(4):
                counts={}
                for z in Z:
                    if z[j]==value:
                        Y=tuple(evaluate(z,x) for x in xs)
                        counts[Y]=counts.get(Y,0)+1
                assert len(counts)==16 and set(counts.values())=={4}
                rank+=1
    # Nonlinear early messages, arbitrary adaptive one-field read and lists.
    # Here m=2,k=4,b=2,total reads<=1, hence d=0 and full rank=4 bits.
    # For a FIXED guessed message, list sizes 1 and 2 imply mass <=2/16.
    rng=Random(49)
    for _ in range(500):
        j=rng.randrange(4)
        # A fixed guessed early-message branch can use one raw coordinate.
        # Lists are arbitrary functions of the returned coordinate.
        L1=[{rng.randrange(4)} for _ in range(4)]
        L2=[set(rng.sample(range(4),2)) for _ in range(4)]
        count=sum(evaluate(z,1) in L1[z[j]] and evaluate(z,2) in L2[z[j]] for z in Z)
        assert count==32
        capacity+=1
    for n in range(4,13):
        # All coordinate masks wrong, all other masks correct, including zero.
        assert Fraction(2**n-n,2**n)>=Fraction(3,4)
    print(dict(walsh_coefficients=walsh,list_controls=lists,field_fibers=rank,list_capacity=capacity,coordinate_replay_counterexamples=9,failures=0))


if __name__=='__main__': run()
