from itertools import product, combinations
from random import Random

# Literal: (variable index, value making literal true).
def sat(clause, assignment):
    return any(assignment[i] == value for i, value in clause)

def construct(k, l, m, clauses):
    n = k+l+m
    q = n+len(clauses)
    assert q >= 1
    occ = [[] for _ in range(n)]
    rows = []
    cursor = q
    for clause in clauses:
        rr = []
        for i, _ in clause:
            rr.append(cursor); occ[i].append(cursor); cursor += 1
        rows.append(rr)
    param = cursor
    core = param+k+l
    groups = []
    for i in range(n):
        extra = sum(1<<r for r in occ[i])
        if i < k+l: extra |= 1<<(param+i)
        groups.append([1<<i, (1<<i)|extra])
    for j, clause in enumerate(clauses):
        options = []
        for values in product(range(2), repeat=len(clause)):
            if any(a == v for a, (_,v) in zip(values,clause)):
                options.append((1<<(n+j)) | sum(a<<r for a,r in zip(values,rows[j])))
        groups.append(options)
    columns = [c for g in groups for c in g]
    columns += [1<<i for i in range(q,core)]
    for j in range(3*q):
        unit = 1<<(core+j)
        columns.append(unit)
        if j%q < k: columns.append(unit | (1<<(param+j%q)))
    tag = ((1<<(q+1))-1)<<(core+3*q)
    columns += [1<<i for i in range(core+3*q,core+4*q+1)]
    anchors = [tag | (((1<<q)-1)<<(core+j*q)) for j in range(3)]
    return q, param, core, groups, columns, tag, anchors

def xor_all(xs):
    ans = 0
    for x in xs: ans ^= x
    return ans

def rank(xs):
    basis = {}
    for x in xs:
        while x:
            j=x.bit_length()-1
            if j not in basis: basis[j]=x; break
            x ^= basis[j]
    return len(basis)

def check(k,l,m,clauses,full=False):
    q,param,core,groups,cols,tag,anchors=construct(k,l,m,clauses)
    assert rank(cols)==core+4*q+1
    reachable={xor_all(choice) for choice in product(*groups)}
    truth=[]
    checks=0
    for u in range(1<<k):
        row=[]
        for v in range(1<<l):
            target=((1<<q)-1)|((u|(v<<k))<<param)
            actual=target in reachable
            expected=any(all(sat(c,tuple((u|(v<<k)|(w<<(k+l)))>>i&1 for i in range(k+l+m))) for c in clauses) for w in range(1<<m))
            assert actual==expected
            row.append(actual); checks+=1
        truth.append(all(row))
    if full:
        sparse={xor_all(choice) for j in range(q+1) for choice in combinations(cols,j)}
        assert all(a not in sparse for a in anchors)
        feasible_centers=set.intersection(*[{a^r for r in sparse} for a in anchors])
        expected_centers={tag|(u<<param) for u in range(1<<k)}
        assert feasible_centers==expected_centers
        for v in range(1<<l):
            target=tag|((1<<q)-1)|(v<<(param+k))
            assert target not in sparse
        got=any(all((c^tag^((1<<q)-1)^(v<<(param+k))) in sparse for v in range(1<<l)) for c in feasible_centers)
        assert got==any(truth)
    return checks,any(truth)

rng=Random(49011)
checks=0; positives=0
for _ in range(512):
    clauses=[tuple((rng.randrange(3),rng.randrange(2)) for _ in range(rng.randrange(1,4))) for _ in range(rng.randrange(0,4))]
    c,yes=check(1,1,1,clauses)
    checks+=c; positives+=yes
# Full raw-column enumeration, including dummy, anchor and tag columns.
full_cases=[(1,0,0,[]),(0,1,0,[]),(1,0,0,[((0,0),)]),(1,0,0,[((0,1),)]),(0,1,0,[((0,1),)]),(1,1,0,[]),(1,1,0,[((0,1),(1,0))]),(0,1,1,[((0,1),(1,1))])]
for args in full_cases: check(*args,full=True)
marker_checks=0
for q in range(1,5):
    blocks=[((1<<q)-1)<<(i*q) for i in range(3)]
    for w in range(1<<(3*q)):
        for tagdist in range(q+2):
            ok=all((w^b).bit_count()+tagdist<=q for b in blocks)
            assert ok==(w==0 and tagdist==0)
            marker_checks+=1
print(f'group/truth checks={checks}; positive QBFs={positives}/512; full sparse-column controls={len(full_cases)}; anchor marker checks={marker_checks}; failures=0')
