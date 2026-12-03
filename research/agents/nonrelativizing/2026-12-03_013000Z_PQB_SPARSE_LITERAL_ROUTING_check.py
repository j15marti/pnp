from itertools import product
from random import Random


def bitonic_sort(records):
    """Data-independent compare-exchange schedule, padded to power of two."""
    if not records:
        return []
    n = 1 << (len(records)-1).bit_length()
    sentinel = (10**9,)*len(records[0])
    a = list(records) + [sentinel]*(n-len(records))
    size = 2
    while size <= n:
        stride = size//2
        while stride:
            for i in range(n):
                j = i ^ stride
                if j > i and ((a[i] > a[j]) == ((i & size) == 0)):
                    a[i], a[j] = a[j], a[i]
            stride //= 2
        size *= 2
    return a[:len(records)]


def routing_valid(dictionary, requests):
    # source (clause, position, 0, variable, sign); read (..,1,..)
    src = [(c,k,0,v,s) for c,cl in enumerate(dictionary) for k,(v,s) in enumerate(cl)]
    merged = bitonic_sort(src + [(c,k,1,v,s) for _,c,k,v,s in requests])
    previous = None
    for c,k,kind,v,s in merged:
        if kind == 0:
            previous = (c,k,v,s)
        elif previous != (c,k,v,s):
            return False
    literals = bitonic_sort([(bank,v,s) for bank,_,_,v,s in requests])
    return all(a[:2] != b[:2] or a[2] == b[2] for a,b in zip(literals,literals[1:]))


def sparse_feasible(dictionary, queries, z, b):
    active = [q for q,yes in zip(queries,z) if yes]
    if not active:
        return True
    if b == 0:
        return False
    for labels in product(range(b), repeat=len(active)):
        slots = [(label,c) for label,q in zip(labels,active) for c in q]
        for selected in product(*(range(len(dictionary[c])) for _,c in slots)):
            requests = [(label,c,k,*dictionary[c][k]) for (label,c),k in zip(slots,selected)]
            if routing_valid(dictionary,requests):
                return True
    return False


def brute_feasible(dictionary, queries, z, b, n):
    models = list(product((0,1),repeat=n))
    active = [q for q,yes in zip(queries,z) if yes]
    covers = [sum(1<<i for i,q in enumerate(active) if all(any(w[v]==s for v,s in dictionary[c]) for c in q)) for w in models]
    target = (1<<len(active))-1
    reachable = {0}
    for _ in range(b):
        reachable |= {a|c for a in reachable for c in covers}
    return target in reachable


def main():
    rng = Random(723)
    count = 0
    for _ in range(350):
        n = rng.randrange(1,5)
        dictionary = [tuple((rng.randrange(n),rng.randrange(2)) for _ in range(rng.randrange(0,4))) for _ in range(rng.randrange(1,6))]
        J = rng.randrange(1,5)
        queries = [tuple(rng.randrange(len(dictionary)) for _ in range(rng.randrange(0,4))) for _ in range(J)]
        for z in product((0,1),repeat=J):
            for b in range(4):
                assert sparse_feasible(dictionary,queries,z,b)==brute_feasible(dictionary,queries,z,b,n), (dictionary,queries,z,b)
                count += 1
    # Every labeled graph on 5 vertices. For a fixed coloring, the
    # signed edge literals are consistent within each color iff proper.
    graph_count = coloring_count = 0
    n=5
    edges=[(i,j) for i in range(n) for j in range(i+1,n)]
    for mask in range(1<<len(edges)):
        active=[e for k,e in enumerate(edges) if (mask>>k)&1]
        dictionary=[((k,s),) for k in range(len(active)) for s in (0,1)]
        for labels in product(range(3),repeat=n):
            requests=[(labels[v],2*k+s,0,k,s) for k,e in enumerate(active) for s,v in enumerate(e)]
            assert routing_valid(dictionary,requests)==all(labels[i]!=labels[j] for i,j in active)
            coloring_count+=1
        graph_count+=1
    # Incorrect dictionary lookup and contradictory signs are rejected.
    d=[((0,0),(1,1)),((0,1),)]
    assert not routing_valid(d,[(0,0,0,1,0)])
    assert not routing_valid(d,[(0,0,9,0,0)])
    assert not routing_valid(d,[(0,0,0,0,0),(0,1,0,0,1)])
    assert routing_valid(d,[(0,0,0,0,0),(1,1,0,0,1)])
    print(f'{count} bank-feasibility comparisons; {graph_count} graphs; {coloring_count} coloring comparisons; 4 hostile controls; zero discrepancies')


if __name__ == '__main__':
    main()
