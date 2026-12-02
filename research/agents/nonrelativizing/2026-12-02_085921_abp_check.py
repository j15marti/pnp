from itertools import combinations, product
from math import comb
from fractions import Fraction
from random import Random

def greedy(relation, a):
    used=set(); steps=[]
    for xs,ys in sorted(relation.items()):
        fresh=set(xs)-used
        if len(fresh)>=a:
            steps.append((xs,ys,len(fresh)))
            used.update(xs)
    return steps, used

def check():
    rng=Random(20261202)
    cases=prefixes=table_tests=0
    for M in (4,6,8):
        for q in range(1,min(M,5)+1):
            a=(3*q+3)//4; e=q//4; b=q-a+1
            tuples=list(combinations(range(M),q))
            for _ in range(120):
                rel={xs:tuple(rng.randrange(2) for _ in xs) for xs in tuples if rng.randrange(3)!=0}
                steps,U=greedy(rel,a)
                assert all(len(set(xs)&U)>=b for xs in rel)
                beta=Fraction(len(rel),len(tuples))
                assert beta<=comb(q,b)*Fraction(len(U),M)**b
                bound=Fraction(1)
                for J,(_,_,fresh) in enumerate(steps,1):
                    bound*=Fraction(sum(comb(fresh,i) for i in range(min(e,fresh)+1)),2**fresh)
                    passing=0
                    for f in product((0,1),repeat=M):
                        passing+=all(sum(f[x]!=y for x,y in zip(xs,ys))<=e for xs,ys,_ in steps[:J])
                        table_tests+=1
                    assert Fraction(passing,2**M)<=bound
                    prefixes+=1
                cases+=1
    print(dict(relations=cases,greedy_prefixes=prefixes,truth_table_checks=table_tests,discrepancies=0))

if __name__=='__main__': check()
