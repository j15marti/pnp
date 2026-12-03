#!/usr/bin/env python3
"""Finite checks for exact bounded-horizon semantic reset."""
from itertools import product

def evaluate(q, f, prefix=()):
    if len(prefix)==len(q):return int(f(prefix))
    values=[evaluate(q,f,prefix+(b,)) for b in (0,1)]
    return int(any(values) if q[len(prefix)] else all(values))

def multiplex(q, t, proposed):
    # Original chain occupies layers 0..d-1; dual occupies 1..d.
    # q=1 existential, q=0 universal. Each layer has matching ownership.
    globalq=[]; owners=[]
    for j in range(len(q)+1):
        if j<len(q):globalq.append(q[j]);owners.append((0,j))
        if j>0:globalq.append(1-q[j-1]);owners.append((1,j-1))
    def f(bits):
        active=[0]*len(q)
        for b,(side,i) in zip(bits,owners):
            if side==int(not proposed):active[i]=b
        idx=0
        for bit in active:idx=2*idx+bit
        return int(t[idx]==proposed)
    return evaluate(globalq,f)

def path_exists(cheap,d):
    reach=[False]*len(cheap);reach[0]=True
    for i in range(1,len(cheap)):
        reach[i]=cheap[i] and any(reach[max(0,i-d):i])
    return reach[-1]

def greedy(cheap,d,far):
    i=0
    while i<len(cheap)-1:
        cand=[j for j in range(i+1,min(i+d+1,len(cheap))) if cheap[j]]
        if not cand:return False
        i=cand[-1] if far else cand[0]
    return True

def main():
    games=0;paths=0
    for n in range(1,4):
        for start in (0,1):
            q=[(start+j)%2 for j in range(n)]
            for t in product((0,1),repeat=1<<n):
                def f(bits):
                    idx=0
                    for b in bits:idx=2*idx+b
                    return t[idx]
                truth=evaluate(q,f)
                for b in (0,1):assert multiplex(q,t,b)==(truth==b);games+=1
    for n in range(2,14):
        for mid in product((False,True),repeat=n-2):
            cheap=[True,*mid,True]
            for d in range(1,min(n,6)):
                expected=path_exists(cheap,d)
                assert greedy(cheap,d,False)==expected
                assert greedy(cheap,d,True)==expected
                paths+=1
    print({'paired schedule comparisons':games,'endpoint path patterns':paths,'greedy comparisons':2*paths})
    print('All assertions passed.')
if __name__=='__main__':main()
