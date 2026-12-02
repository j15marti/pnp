from itertools import product
from random import Random
from fractions import Fraction as F

def image(A, R, n):
    return sum(1 << j for j in range(n) if any(A >> i & 1 and R >> (i*n+j) & 1 for i in range(n)))

def no_path(A, B, rels, n):
    for R in rels:
        A = image(A,R,n)
    return not (A & B)

def cut_game(A, B, rels, n, depth, family):
    if depth == 0 or len(rels) <= 1:
        return no_path(A,B,rels,n)
    j = len(rels)//2
    full = (1<<n)-1
    return any(cut_game(A,full^C,rels[:j],n,depth-1,family) and
               cut_game(C,B,rels[j:],n,depth-1,family) for C in family)

def cut_tests():
    exact=restricted=0
    for R,S,A,B in product(range(16),range(16),range(4),range(4)):
        truth=no_path(A,B,[R,S],2)
        assert cut_game(A,B,[R,S],2,1,range(4)) == truth
        exact += 1
        for mask in range(16):
            family=[C for C in range(4) if mask>>C&1]
            val=cut_game(A,B,[R,S],2,1,family)
            assert not val or truth
            restricted += 1
    rng=Random(20261202)
    for _ in range(500):
        rels=[rng.randrange(512) for _ in range(4)]
        A,B=[rng.randrange(8) for _ in range(2)]
        assert cut_game(A,B,rels,3,2,range(8))==no_path(A,B,rels,3)
        exact += 1
    return exact,restricted

def affine_tests():
    tests=0
    for m in (1,2):
        points=[u | (v<<m) | (((u&v).bit_count()%2)<<(2*m)) for u,v in product(range(1<<m),repeat=2)]
        maxsize=0
        for mask in range(1,1<<len(points)):
            # An affine space has power-of-two size and an XOR-closed translate.
            count=mask.bit_count()
            if count & (count-1): continue
            A=[x for i,x in enumerate(points) if mask>>i&1]
            U={a^A[0] for a in A}
            tests+=1
            if all(x^y in U for x in U for y in U):
                maxsize=max(maxsize,count)
                assert count <= 1<<m
        assert maxsize==1<<m
    return tests

def optimize_tests():
    rng=Random(19)
    for _ in range(1000):
        r=rng.randrange(1,11); tau,d,lam,a=[F(rng.randrange(0,31),10) for _ in range(4)]
        p=F(rng.randrange(4,33),4)
        # Optimize max(a,d+(tau-chi)/r,p*d,p*(chi+lam)).
        for P in (F(1),p):
            chi=max(F(0),min(tau,(tau+r*d-r*P*lam)/(1+r*P)))
            actual=max(a,d+(tau-chi)/r,P*d,P*(chi+lam))
            bound=max(a,d,P*d,P*lam,(tau+r*d+lam)/(r+1/P))
            assert actual==bound,(r,tau,d,lam,a,P,actual,bound)
    return 2000

if __name__=='__main__':
    a,b=cut_tests()
    print('Exact cut games:',a,'; restricted family soundness:',b)
    print('Affine candidate spaces:',affine_tests())
    print('Exact optimizer comparisons:',optimize_tests())
    print('All assertions passed.')
