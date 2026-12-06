from itertools import product, permutations, combinations
from random import Random
from math import ceil, isqrt
from fractions import Fraction

rng=Random(49)
counts={}
def check(name, ok):
    assert ok,name
    counts[name]=counts.get(name,0)+1

def longest(seq, ranks, sign):
    chains=[]
    for i,x in enumerate(seq):
        best=[]
        for j,y in enumerate(seq[:i]):
            if sign*(ranks[x]-ranks[y])>0 and len(chains[j])>len(best): best=chains[j]
        chains.append(best+[x])
    return max(chains,key=len,default=[])

def common(orders):
    seq=list(orders[0])
    for order in orders[1:]:
        ranks={v:i for i,v in enumerate(order)}
        seq=max((longest(seq,ranks,1),longest(seq,ranks,-1)),key=len)
    return seq

def aligned(seq, orders):
    for order in orders:
        rank={v:i for i,v in enumerate(order)}
        d=[rank[b]-rank[a] for a,b in zip(seq,seq[1:])]
        if not (all(x>0 for x in d) or all(x<0 for x in d)): return False
    return True

for n in range(1,8):
    for perm in permutations(range(n)):
        orders=[tuple(range(n)),perm]
        seq=common(orders)
        check('ES exhaustive permutations',aligned(seq,orders) and len(seq)>=ceil(n**.5))
for k in range(2,5):
    for n in (5,12,25,50):
        for _ in range(30):
            orders=[rng.sample(range(n),n) for j in range(k)]
            seq=common(orders)
            check('multiple orders',aligned(seq,orders) and len(seq)**(2**(k-1))>=n)

# Tight construction, check pairwise compatibility maximum by dynamic programming
for k,d in ((2,2),(2,3),(2,4),(3,2),(3,3),(4,2)):
    signs=list(product((-1,1),repeat=k-1))
    pts=list(product(range(d),repeat=len(signs)))
    orders=[pts]+[sorted(pts,key=lambda x:tuple(x[i]*signs[i][j] for i in range(len(signs)))) for j in range(k-1)]
    ranks=[{x:i for i,x in enumerate(o)} for o in orders[1:]]
    for orient in signs:
        dp=[]
        for i,x in enumerate(pts):
            dp.append(1+max((dp[j] for j,y in enumerate(pts[:i]) if all(s*(r[x]-r[y])>0 for r,s in zip(ranks,orient))),default=0))
        check('tight orientation subsequence',max(dp)==d)

# Direct clause lift, original all 2-variable clauses unsatisfiable. Use only
# consistent chosen selectors; test arbitrary injections and unused host bits.
clauses=[((0,a),(1,b)) for a,b in product((0,1),repeat=2)]
for H in (2,3,4,5):
    for injection in permutations(range(H),2):
        selectors=[tuple(injection[v] for v,sg in C) for C in clauses]
        for host in product((0,1),repeat=H):
            orig=tuple(host[i] for i in injection)
            for C,chosen in zip(clauses,selectors):
                for ids in permutations(range(H),2):
                    actual=(ids!=chosen) or any(host[i]==sg for i,(_,sg) in zip(ids,C))
                    expected=True if ids!=chosen else any(orig[v]==sg for v,sg in C)
                    check('injection restriction',actual==expected)
            check('unsat on every injection',not all(any(orig[v]==sg for v,sg in C) for C in clauses))

# Matrix pass expansion and reversal over F_5, with two internal states.
P=5
def matmul(A,B): return [[sum(x*y for x,y in zip(row,col))%P for col in zip(*B)] for row in A]
def tr(A):return [list(r) for r in zip(*A)]
def kron(A,B):return [[A[i][j]*B[k][l]%P for j in range(len(A[0])) for l in range(len(B[0]))] for i in range(len(A)) for k in range(len(B))]
def mulall(mats):
    A=[[1,0],[0,1]]
    for m in mats:A=matmul(A,m)
    return A
for r in (1,2,3):
    for n in (2,3,4):
        for _ in range(20):
            passes=[[ [[rng.randrange(P) for j in range(2)] for i in range(2)] for t in range(n)] for q in range(r)]
            products=[mulall(p) for p in passes]
            full=mulall(products)[0][1]
            exp=sum(__import__('math').prod(products[j][s[j]][s[j+1]] for j in range(r)) for v in product(range(2),repeat=r-1) for s in [(0,)+v+(1,)])%P
            check('pass boundary expansion',full==exp)
            for p,A in zip(passes,products):check('reverse transpose',mulall([tr(m) for m in p[::-1]])==tr(A))
            if r>=2:
                K=kron(products[0],products[1]); M=kron([[1,0],[0,1]],[[1,0],[0,1]])
                for A,B in zip(passes[0],passes[1]):M=matmul(M,kron(A,B))
                check('pointwise product tensor',K==M)
print(counts)
print('Total assertions:',sum(counts.values()))
