"""Finite controls for M49-BMV; standard library only."""
from fractions import Fraction as F
from itertools import product, combinations
from random import Random

checks=0
def check(condition):
    global checks
    assert condition
    checks += 1

def cnf_threshold(bits, k):
    if k <= 0: return True
    if k > len(bits): return False
    return all(any(bits[i] for i in s) for s in combinations(range(len(bits)), len(bits)-k+1))

def exact_2x2(a):
    # maximum over row mix of min of the two affine column payoffs
    p=[F(0),F(1)]
    den=a[0][0]-a[1][0]-a[0][1]+a[1][1]
    if den:
        x=(a[1][1]-a[1][0])/den
        if 0<=x<=1: p.append(x)
    return max(min(x*a[0][j]+(1-x)*a[1][j] for j in range(2)) for x in p)

def empirical(a,L):
    return max(min((k*a[0][j]+(L-k)*a[1][j])/L for j in range(2)) for k in range(L+1))

def threshold_game(a,L,M,k):
    # exists row list forall column CNF threshold on unary child values
    for row in product(range(2),repeat=L):
        if all(cnf_threshold([a[i][j]>=F(t,M) for i in row for t in range(1,M+1)],k*L) for j in range(2)):
            return True
    return False

def floor_grid(v,M): return F((v*M).__floor__(),M)

for n in range(9):
    for bits in product((0,1),repeat=n):
        for k in range(n+2): check(cnf_threshold(bits,k)==(sum(bits)>=k))
for vals in product((F(0),F(1,4),F(1,2),F(3,4),F(1)),repeat=4):
    a=[vals[:2],vals[2:]]
    v=exact_2x2(a)
    for L in (1,2,3,4,8,16):
        w=empirical(a,L)
        check(w<=v)
        check(v-w<=F(1,L))
        if L<=2:
            for k in range(5): check(threshold_game(a,L,4,k)==(w>=F(k,4)))
# Random two-round games: exact backward minimax versus discretized empirical recursion.
rng=Random(49)
for _ in range(300):
    children=[]
    for __ in range(4):
        v=[F(rng.randrange(17),16) for ___ in range(4)]
        children.append([v[:2],v[2:]])
    v=[exact_2x2(a) for a in children]
    w=[floor_grid(empirical(a,16),16) for a in children]
    root=exact_2x2([v[:2],v[2:]])
    approx=floor_grid(empirical([w[:2],w[2:]],16),16)
    check(0<=root-approx<=F(4,16))
# Matching pennies: no pure winning policy, yet mixed value 1/2.
a=[(F(1),F(0)),(F(0),F(1))]
check(empirical(a,1)==0 and exact_2x2(a)==F(1,2))
# Strong mixed win without pure win: 3x3 complement of identity.
a=[[int(i!=j) for j in range(3)] for i in range(3)]
check(max(min(row) for row in a)==0)
check(min(F(sum(a[i][j] for i in range(3)),3) for j in range(3))==F(2,3))
# Root OR identity, cache Cauchy controls on arbitrary predictors.
for a,b in product((0,1),repeat=2):check((1-2*a)*(1-2*b)==1+2*a+2*b-4*(a|b))
for n in range(1,5):
    m=1<<n
    for _ in range(50):
        G=3; cache=[rng.randrange(G) for _ in range(m)]
        f=[[sum((-1)**(((x&y).bit_count()&1)^rng.randrange(2)) for y in range(m)) for x in range(m)] for v in range(G)]
        lhs=sum(f[cache[x]][x] for x in range(m))
        rhs=m*sum(sum(z*z for z in v) for v in f)
        check(lhs*lhs<=rhs)
print(f'{checks:,} finite assertions passed')
