import itertools, random
rng = random.Random(20261202)
def bits(n): return itertools.product((0,1), repeat=n)
def project(c,U): return tuple(c[i] for i in U)
checks = 0
for _ in range(300):
    S=rng.randrange(2,8); H=rng.randrange(1,5)
    # Arbitrary local Boolean functions, including repeated dependency addresses.
    deps=[[(rng.randrange(S),rng.randrange(S)) for i in range(S)] for t in range(H)]
    rules=[[rng.randrange(16) for i in range(S)] for t in range(H)]
    U=[tuple(rng.randrange(S) for _ in range(rng.randrange(1,min(4,S)+1))) for t in range(H+1)]
    init=tuple(rng.randrange(2) for i in range(S))
    def local(t,i,c):
        a,b=deps[t][i]; return (rules[t][i]>>(2*c[a]+c[b]))&1
    def trans(t,c):return tuple(local(t,i,c) for i in range(S))
    for t in range(H):
        A={v for v in bits(len(U[t])) if rng.randrange(2)}
        B={v for v in bits(len(U[t+1])) if rng.randrange(2)}
        full=all(project(c,U[t]) not in A or project(trans(t,c),U[t+1]) in B for c in bits(S))
        V=sorted(set(U[t])|{j for i in U[t+1] for j in deps[t][i]})
        sparse=True
        for vals in bits(len(V)):
            c=dict(zip(V,vals)); old=project(c,U[t]); new=tuple(local(t,i,c) for i in U[t+1])
            if old in A and new not in B: sparse=False; break
        assert full==sparse
        checks+=1
    # Least abstract reachable set compared with explicit full-state enumeration.
    A={project(init,U[0])}
    for t in range(H):
        V=sorted(set(U[t])|{j for i in U[t+1] for j in deps[t][i]})
        sparse=set()
        for vals in bits(len(V)):
            c=dict(zip(V,vals))
            if project(c,U[t]) in A: sparse.add(tuple(local(t,i,c) for i in U[t+1]))
        full={project(trans(t,c),U[t+1]) for c in bits(S) if project(c,U[t]) in A}
        assert sparse==full; A=sparse; checks+=1
sens=0
for n in range(2,10):
    clauses=[[(0,1)]]+ [[(i,0),(i+1,1)] for i in range(n-1)] + [[(n-1,0)]]
    def sat(C):return any(all(any(x[i]==b for i,b in cl) for cl in C) for x in bits(n))
    assert not sat(clauses)
    for j in range(len(clauses)):
        C=[cl[:] for cl in clauses]; i,b=C[j][0]; C[j][0]=(i,1-b)
        assert sat(C);sens+=1
print(f'{checks} exact local/full comparisons, {sens} sensitive-clause sign flips; zero discrepancies')
