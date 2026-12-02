#!/usr/bin/env python3
"""BPH-1 reproducible checks."""
from collections import Counter
from itertools import combinations
from hashlib import sha256

def construct(L):
    assert L >= 2
    x = [[j*L+i+1 for i in range(L)] for j in range(3)]
    z = [[3*L+j*(L-1)+i+1 for i in range(L-1)] for j in range(3)]
    clauses = []
    for j in range(3):
        for i in range(L-1):
            clauses += [(-x[j][i],x[j][i+1],z[j][i]),
                        (-x[j][i],x[j][i+1],-z[j][i])]
    clauses += [tuple(row[0] for row in x)]
    for j in range(3):
        clauses += [(x[j][0],-x[j][L-1],-x[(j+1)%3][L-1])]
    for i in range(L-1):
        clauses += [tuple(row[i] for row in z),tuple(-row[i] for row in z)]
    n = 6*L-3
    assert len(clauses)==8*L-4
    assert len(set(map(frozenset,clauses)))==len(clauses)
    assert all(len(set(map(abs,c)))==3 for c in clauses)
    assert Counter(v for c in clauses for v in c)==Counter({v:2 for i in range(1,n+1) for v in (i,-i)})
    start = sum(1<<(v-1) for v in z[0])
    return n,clauses,x,start

def unsat(clauses,bits):
    return {i for i,c in enumerate(clauses) if not any(bool(bits & (1<<(abs(v)-1)))==(v>0) for v in c)}

def pseudoforest(n,clauses,bits):
    endpoints={i:[] for i in range(1,n+1)}
    for j,c in enumerate(clauses):
        for v in c:
            if bool(bits & (1<<(abs(v)-1)))==(v>0): endpoints[abs(v)].append(j)
    parent=list(range(len(clauses)))
    def find(i):
        while parent[i]!=i:
            i=parent[i]
        return i
    for ends in endpoints.values():
        assert len(ends)==2
        a,b=map(find,ends);parent[a]=b
    verts=Counter(find(i) for i in range(len(clauses)))
    edges=Counter(find(v[0]) for v in endpoints.values())
    return all(edges[i]<=size for i,size in verts.items())

def main():
    checks=path_checks=0
    for L in (2,3,4,5,8,16,32,64,128):
        n,clauses,x,start=construct(L)
        seed=6*(L-1)
        assert unsat(clauses,start)=={seed}
        assert pseudoforest(n,clauses,start)
        if L<=5:
            for d in range(L):
                for subset in combinations(range(n),d):
                    a=start ^ sum(1<<i for i in subset)
                    assert unsat(clauses,a)
                    checks+=1
        for row in x:
            a=start
            for j,v in enumerate(reversed(row),1):
                a ^= 1<<(v-1)
                assert unsat(clauses,a)==({seed} if j<L else set())
                assert pseudoforest(n,clauses,a)
                path_checks+=1
        dimacs=f'p cnf {n} {len(clauses)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in clauses)
        print(f'L={L:3} n={n:3} m={len(clauses):4} distance={L:3} SHA256={sha256(dimacs.encode()).hexdigest()} bytes={len(dimacs)}')
    print(f'Exhaustive subradius assignments: {checks}; plateau path states: {path_checks}; discrepancies: 0')

if __name__=='__main__': main()
