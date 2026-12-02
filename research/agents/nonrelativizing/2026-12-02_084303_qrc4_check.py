from itertools import product
from random import Random

def evaluate(table, k):
    vals = list(table)
    for j in range(k-1, -1, -1):
        combine = any if j % 2 == 0 else all
        vals = [int(combine(vals[i:i+2])) for i in range(0, len(vals), 2)]
    return vals[0]

def merged(tables, claims, k):
    n = len(tables)
    starts = [1-b for b in claims]
    blocks = [[i for i in range(n) if starts[i] <= j < starts[i]+k]
              for j in range(k+1)]
    path = [[] for _ in range(n)]
    def rec(j):
        if j == k+1:
            for i, tab in enumerate(tables):
                idx = 0
                for b in path[i]: idx = 2*idx+b
                if tab[idx] != claims[i]: return False
            return True
        results=[]
        for bits in product((0,1), repeat=len(blocks[j])):
            for i,b in zip(blocks[j],bits): path[i].append(b)
            results.append(rec(j+1))
            for i in blocks[j]: path[i].pop()
        return (any if j%2 == 0 else all)(results)
    return int(rec(0))

def main():
    pairs=adaptive=0
    rng=Random(328)
    for k in (1,2,3):
        pool=list(product((0,1), repeat=2**k))
        cases=list(product(pool,repeat=2)) if k<3 else [(rng.choice(pool),rng.choice(pool)) for _ in range(256)]
        for tabs in cases:
            actual=tuple(evaluate(t,k) for t in tabs)
            for bits in product((0,1),repeat=2):
                assert merged(tabs,bits,k)==int(bits==actual)
                pairs+=1
        for _ in range(128):
            root,left,right=(rng.choice(pool) for _ in range(3))
            a=evaluate(root,k)
            b=evaluate((left,right)[a],k)
            for cap in (1,2):
                for out in (0,1):
                    exists=False
                    if cap==2:
                        for a0,b0 in product((0,1),repeat=2):
                            if (a0^b0)==out and merged((root,(left,right)[a0]),(a0,b0),k):
                                exists=True
                    assert exists==(cap==2 and (a^b)==out)
                    adaptive+=1
    print(f'{pairs} fixed-transcript checks; {adaptive} adaptive bounded-exit checks; 0 discrepancies')

if __name__ == '__main__': main()
