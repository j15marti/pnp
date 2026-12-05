from itertools import product
from random import Random

UNKNOWN = -1

def evaluate(g, values):
    op, *p = g
    if op == '0': return 0
    if op == '1': return 1
    if op == 'NOT': return 1-values[p[0]]
    if op == 'AND': return values[p[0]] & values[p[1]]
    if op == 'OR': return values[p[0]] | values[p[1]]
    if op == 'XOR': return values[p[0]] ^ values[p[1]]
    raise ValueError(g)

def truth(graph):
    y=[]
    for g in graph: y.append(evaluate(g,y))
    return y

def accepted(graph, mark, target=1):
    if mark[-1] != target: return False
    for j,(op,*parents) in enumerate(graph):
        if mark[j] == UNKNOWN: continue
        unique=list(dict.fromkeys(parents))
        allowed=[(0,1) if mark[k]==UNKNOWN else (mark[k],) for k in unique]
        for vals in product(*allowed):
            loc=dict(zip(unique, vals))
            if evaluate(graph[j],loc)!=mark[j]: return False
    return True

def gadget(bits):
    graph=[]; leaves=[]; hard=[]
    for b in bits:
        j=len(graph); hard.append(j)
        graph += [(str(b),),('NOT',j),('OR',j,j+1)]
        leaves.append(j+2)
    while len(leaves)>1:
        nxt=[]
        for a,b in zip(leaves[::2],leaves[1::2]):
            nxt.append(len(graph)); graph.append(('AND',a,b))
        leaves=nxt
    return graph,hard

def main():
    count=good=full=0
    # Exhaustive all markings for two leaves; all subsets of correct markings for four leaves.
    for n in (1,2):
        for bits in product((0,1),repeat=2**n):
            graph,hard=gadget(bits); y=truth(graph); assert y[-1]==1
            domains=[(-1,0,1) if n==1 else (-1,v) for v in y]
            for mark in product(*domains):
                count+=1
                if accepted(graph,mark):
                    good+=1
                    assert all(v==-1 or v==a for v,a in zip(mark,y))
                    assert tuple(mark[j] for j in hard)==bits
            assert accepted(graph,y); full+=1
    rng=Random(20261205); random_tests=0; accepted_count=0
    for _ in range(10000):
        graph=[]
        for j in range(10):
            op=rng.choice(['0','1']+(['NOT','AND','OR','XOR'] if j else []))
            graph.append((op,) if op in ('0','1') else (op,rng.randrange(j)) if op=='NOT' else (op,rng.randrange(j),rng.randrange(j)))
        y=truth(graph)
        for m in (tuple(y),tuple(rng.choice((-1,v)) for v in y),tuple(rng.choice((-1,0,1)) for v in y)):
            random_tests+=1
            if accepted(graph,m,y[-1]):
                accepted_count+=1
                assert all(v==-1 or v==a for v,a in zip(m,y))
            assert not accepted(graph,m,1-y[-1])
    # Distinct wires f, not f are independent for the local completion rule.
    for b in (0,1):
        g,h=gadget((b,)); assert not accepted(g,(-1,-1,1)); assert accepted(g,truth(g))
    print(dict(gadget_markings=count,accepted_gadget_markings=good,full_controls=full,random_markings=random_tests,accepted_random_markings=accepted_count,discrepancies=0))
if __name__=='__main__': main()
