"""Exhaustive semantic check of the checkpoint-separation lemma.
Macro transitions evaluate a supplied tiny truth table; NOT a runtime simulation.
State=(bad,mode), mode=0 skip, mode=1 test. Clock index supplies x.
"""
from itertools import product

def check(n):
    m=1<<n
    states=list(product(range(2),repeat=2))
    count=0
    for mask in range(1<<m):
        D=[(mask>>x)&1 for x in range(m)]
        def step(i,s):
            bad,mode=s; x=i//2
            if i%2==0: return bad,D[x]
            return bad | (mode & (1-D[x])),0
        T=2*m
        forward=[{(0,0)}]
        for i in range(T): forward.append({step(i,s) for s in forward[-1]})
        safe=[set() for _ in range(T+1)]
        safe[T]={s for s in states if s[0]==0}
        for i in reversed(range(T)): safe[i]={s for s in states if step(i,s) in safe[i+1]}
        assert forward[T] <= safe[T]
        for x in range(m):
            i=2*x+1; test=(0,1)
            assert (test in forward[i]) == bool(D[x])
            assert (test in safe[i]) == bool(D[x])
            count+=1
        # Both extremal inductive invariants agree at every test state.
        for i in range(T):
            assert forward[i] <= safe[i]
            assert {step(i,s) for s in forward[i]} <= forward[i+1]
            assert {step(i,s) for s in safe[i]} <= safe[i+1]
    return (1<<m),count
if __name__=='__main__':
    results=[check(n) for n in range(4)]
    print(results, 'total tables',sum(r[0] for r in results), 'total checkpoints',sum(r[1] for r in results))
