#!/usr/bin/env python3
"""Exhaustive near-identity range-avoidance checks, binary cyclic CA width 2."""
from itertools import product

def step(row, rule):
    w = len(row)
    return tuple((rule >> (4*row[(j-1)%w]+2*row[j]+row[(j+1)%w])) & 1 for j in range(w))

def valid(a, init, rule, target, steps):
    w = len(init)
    rows = [a[i*w:(i+1)*w] for i in range(steps+1)]
    return rows[0] == init and all(rows[i+1] == step(rows[i],rule) for i in range(steps)) and rows[-1][0] == target

def main():
    cases = evaluations = yes = no = 0
    for w, steps in [(2,2),(3,1)]:
        A = w*(steps+1)
        inputs = list(product((0,1),repeat=A))
        outputs = set(product((0,1),repeat=A+1))
        for rule in range(256):
            for init in product((0,1),repeat=w):
                row = init
                for _ in range(steps): row=step(row,rule)
                for target in (0,1):
                    accepted = [a for a in inputs if valid(a,init,rule,target,steps)]
                    assert len(accepted) == int(row[0]==target)
                    image = {(1,)*(A+1) if valid(a,init,rule,target,steps) else (0,)+a for a in inputs}
                    assert len(image)==2**A
                    easy=(1,)+(0,)*A
                    assert easy not in image
                    least=min(outputs-image)
                    expected=(0,)+accepted[0] if accepted else easy
                    assert least == expected
                    assert least[0] == int(not accepted)
                    cases+=1; evaluations+=len(inputs); yes+=bool(accepted); no+=not accepted
    print(f'cases={cases} range_evaluations={evaluations} yes={yes} no={no} discrepancies=0')
if __name__=='__main__': main()
