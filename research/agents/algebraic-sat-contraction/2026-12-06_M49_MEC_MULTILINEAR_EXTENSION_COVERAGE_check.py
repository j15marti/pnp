from itertools import permutations, product, combinations
from fractions import Fraction as F
from math import factorial, comb
from collections import Counter

checks = Counter()
def check(ok, category):
    assert ok, category
    checks[category] += 1

def rank_mod(a, p):
    a = [list(row) for row in a]
    r = 0
    for j in range(len(a[0])):
        i = next((i for i in range(r, len(a)) if a[i][j] % p), None)
        if i is None: continue
        a[r], a[i] = a[i], a[r]
        scale = pow(a[r][j] % p, -1, p)
        a[r] = [(x * scale) % p for x in a[r]]
        for i in range(r+1, len(a)):
            if a[i][j] % p:
                u = a[i][j] % p
                a[i] = [(x-u*y) % p for x,y in zip(a[i],a[r])]
        r += 1
        if r == len(a): break
    return r

def mle(table, z, p):
    total = 0
    for a, f in enumerate(table):
        w = f
        for i, t in enumerate(z): w = w*(t if a>>i&1 else 1-t)%p
        total = (total+w)%p
    return total

# Every truth table through 3 variables, all cube points, and counting at 1/2.
for n in range(1,4):
    p = 17
    for table in product((0,1), repeat=2**n):
        for a in range(2**n):
            check(mle(table, [(a>>i)&1 for i in range(n)],p)==table[a], 'cube')
        check(mle(table,[pow(2,-1,p)]*n,p)*2**n%p==sum(table),'count')

# Expand matching-indicator MLE exactly into monomials, including signs.
for k in range(1,4):
    coeff = Counter(); expected = set()
    for perm in permutations(range(k)):
        base = sum(1<<(i*k+j) for i,j in enumerate(perm)); expected.add(base)
        other = [i for i in range(k*k) if not base>>i&1]
        for mask in range(1<<len(other)):
            mon = base | sum(1<<other[i] for i in range(len(other)) if mask>>i&1)
            coeff[mon] += (-1)**mask.bit_count()
    for mon in range(1<<(k*k)):
        if mon.bit_count() <= k:
            check(coeff[mon]==int(mon in expected),'homogeneous')

# Boolean evaluation matrices are rank-equivalent to coefficient matrices.
def row_set(a, rows, k):
    s = set()
    for i in range(rows):
        row = (a>>(i*k))&((1<<k)-1)
        if row.bit_count()!=1: return None
        j=row.bit_length()-1
        if j in s: return None
        s.add(j)
    return frozenset(s)
for k in range(2,5):
    for r in range(1,k):
        # For k=4 avoid a large 4096-column rectangular matrix: keep all valid
        # partial assignments and one representative invalid row/column.
        left=[row_set(a,r,k) for a in range(1<<(r*k))]
        right=[row_set(a,k-r,k) for a in range(1<<((k-r)*k))]
        left=[x for x in left if x is not None]+[None]
        right=[x for x in right if x is not None]+[None]
        matrix=[[int(x is not None and y is not None and not x&y) for y in right] for x in left]
        check(rank_mod(matrix,3)==comb(k,r),'row_rank_F3')
        check(rank_mod(matrix,2)==comb(k,r),'row_rank_F2')

# Evaluate all valid top partial permutations with late 1/2,2/3 column challenges.
# Direct product over each bottom entry, independently summed over permutations.
for m in range(1,5):
    k=2*m
    for x in product((0,1),repeat=m):
        # complement contains 2*i+1 iff x_i=1
        complement=[2*i+int(bit) for i,bit in enumerate(x)]
        for u in product((0,1),repeat=m):
            mask={2*i+1 for i,bit in enumerate(u) if bit}
            t=[F(2,3) if j in mask else F(1,2) for j in range(k)]
            direct=F(0)
            for perm in permutations(complement):
                term=F(1)
                for chosen in perm:
                    for j in range(k): term*=t[j] if j==chosen else 1-t[j]
                direct+=term
            normalizer=F(factorial(m))
            for tj in t: normalizer*=(1-tj)**m
            ratio=direct/normalizer
            check(ratio==2**sum(a*b for a,b in zip(x,u)),'late_mask')
            check(ratio.denominator==1 and ratio.numerator.bit_count()==1,'integer_decode')

# Hostile controls: finite-field point agreement need not be formal identity.
check(all((x**3-x)%3==0 for x in range(3)), 'field_alias')
check(pow(2,2,3)!=2,'boolean_gate_arithmetization')
print(dict(checks)); print('total',sum(checks.values()),'failures 0')
