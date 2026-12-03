#!/usr/bin/env python3
"""Exhaustive tests of monotone coalition gluing for 3 components / 2 moves.
No SAT oracle or timing inference. Local scopes are allowed to include unused inputs.
"""
from itertools import product
from fractions import Fraction


def eval_game(table, owners):
    """Bit tables indexed by assignments with first chronological bit least significant."""
    values = [(table >> a) & 1 for a in range(1 << len(owners))]
    for owner in reversed(owners):
        half = len(values) // 2
        op = (lambda a,b:a|b) if owner else (lambda a,b:a&b)
        values = [op(values[i], values[i+half]) for i in range(half)]
    return values[0]


def monotone_tables(r):
    for a in range(1 << (1 << r)):
        if all(not ((a >> z)&1) or ((a >> (z | (1<<i)))&1)
               for z in range(1<<r) for i in range(r)):
            yield a


def coalitions(a, r):
    full = (1 << r) - 1
    W = [z for z in range(1<<r) if (a>>z)&1 and
         all(not ((a>>(z^(1<<i)))&1) for i in range(r) if z&(1<<i))]
    B = [z for z in range(1<<r) if not ((a>>(full^z))&1) and
         all((a>>(full^(z^(1<<i))))&1 for i in range(r) if z&(1<<i))]
    return W,B


def safe(scopes, owners, W, B):
    return all((scope & c).bit_count() <= 1
               for scope, owner in zip(scopes,owners) for c in (W if owner else B))


def expand_local(table, variables, n):
    return sum(((table >> sum(((z>>v)&1)<<j for j,v in enumerate(variables)))&1)<<z
               for z in range(1<<n))


def exhaustive():
    r,n=3,2
    aggs=[(a,*coalitions(a,r)) for a in monotone_tables(r)]
    systems,good,bad,checks,counterexamples=0,0,0,0,0
    for scopes in product(range(1<<r),repeat=n):
        localvars=[tuple(v for v in range(n) if scopes[v]&(1<<i)) for i in range(r)]
        for owners in product(range(2),repeat=n): # E=1, U=0
            banks=[]
            for vs in localvars:
                localowners=tuple(owners[v] for v in vs)
                banks.append([(expand_local(f,vs,n),eval_game(f,localowners))
                              for f in range(1<<(1<<len(vs)))])
            # enumerate local payoff choices once; accumulate global truth tables and summaries
            data=[]
            for fs in product(*banks):
                loc=sum(b<<i for i,(_,b) in enumerate(fs))
                labels=[sum(((f>>z)&1)<<i for i,(f,_) in enumerate(fs)) for z in range(1<<n)]
                data.append((loc,labels))
            for a,W,B in aggs:
                systems+=1
                criterion=safe(scopes,owners,W,B)
                mismatches=0
                for loc,labels in data:
                    globaltable=sum(((a>>label)&1)<<z for z,label in enumerate(labels))
                    globalvalue=eval_game(globaltable,owners)
                    expected=(a>>loc)&1
                    checks+=1
                    if globalvalue!=expected:
                        mismatches+=1
                        assert not criterion,(a,scopes,owners,loc,labels)
                if criterion:
                    good+=1
                    assert not mismatches
                else:
                    bad+=1
                    assert mismatches,(a,scopes,owners)
                    counterexamples+=mismatches
    print(dict(aggregators=len(aggs),scope_prefix_aggregator_systems=systems,
               compatible=good,incompatible=bad,game_comparisons=checks,
               mismatches_in_incompatible_systems=counterexamples,discrepancies=0))


def resource_tests():
    count=0
    for k in range(2,21):
        for a in range(2,21):
            for gamma in (Fraction(1,100),Fraction(1,20),Fraction(1,10),Fraction(1,2)):
                for lam in (Fraction(0),Fraction(1,10),Fraction(1,2)):
                    score=lam+1+(k*a-1)*gamma
                    tau=lam+1+(a-1)*gamma
                    sig=a*gamma
                    assert score==tau+(k-1)*sig
                    assert (score<k)==(gamma<(k-1-lam)/(k*a-1))
                    count+=1
    print(dict(exact_rational_resource_comparisons=count,discrepancies=0))


if __name__=='__main__':
    exhaustive()
    resource_tests()


def pair_hardness_tests():
    # All CNFs built from the 8 nonempty non-tautological clauses on 2 variables.
    clauses = [(s,) for s in (-2,-1,1,2)] + [(s,t) for s in (-1,1) for t in (-2,2)]
    def sat(clauses, assignment):
        return all(any(bool(assignment[abs(l)-1])==(l>0) for l in c) for c in clauses)
    n=2
    count=0
    for flags in product(range(2),repeat=len(clauses)):
        formula=[c for c,b in zip(clauses,flags) if b]
        actual=any(sat(formula,a) for a in product(range(2),repeat=n))
        def rail(l,z): return z[2*(abs(l)-1)+(l<0)]
        def aggregate(i,j,z):
            P=all(z[2*v] or z[2*v+1] for v in range(n)) and all(any(rail(l,z) for l in c) for c in formula)
            Q=any(z[2*v] and z[2*v+1] for v in range(n))
            return (i and j and P) or Q
        pivotal=any(aggregate(1,1,z) and not aggregate(0,1,z) and not aggregate(1,0,z)
                    for z in product(range(2),repeat=2*n))
        assert actual==pivotal
        count+=1
    print(dict(pair_hardness_CNF_tests=count,discrepancies=0))

if __name__=='__main__':
    pair_hardness_tests()
