from itertools import product, combinations
import random
import networkx as nx

def span(rows):
    s={0}
    for r in rows: s |= {x^r for x in s}
    return frozenset(s)

def rank(rows):
    b={}
    for r in rows:
        while r:
            i=r.bit_length()-1
            if i in b:r ^= b[i]
            else:b[i]=r;break
    return len(b)

def subspaces(m):
    ss={frozenset({0})}; frontier=list(ss)
    while frontier:
        s=frontier.pop()
        for v in range(1,1<<m):
            if v not in s:
                t=s|frozenset(x^v for x in s)
                if t not in ss: ss.add(t);frontier.append(t)
    return sorted(ss,key=len)

def cover(masks,m):
    return min((s.bit_count() for s in range(1<<m) if all(s&v for v in masks)),default=None)

def selector_rank(masks,m,ss):
    for s in ss:
        if all(any(b.bit_count()%2 and not b&~v for b in s) for v in masks):return len(s).bit_length()-1
    return None

def prism(n):return [((i-1)%n,i,(i+1)%n) for i in range(n)]
def sat(a,c):return sum(a[v] for v in c)==1

def witness(n,d):
    # For n=1 mod 3, skip C_d, then cyclic pattern 0,0,1.
    return [int(((i-d)%n)%3==2) for i in range(n)]

def triple(n):
    cs=[tuple(j*n+v for v in c) for j in range(3) for c in prism(n)]
    for j in range(3):
        i=j*n; c=list(cs[i]); c[c.index(i)]=((j-1)%3)*n; cs[i]=tuple(c)
    return cs

def graph(cs):
    n=len(cs);g=nx.Graph();g.add_nodes_from(range(2*n));g.add_edges_from((v,n+i) for i,c in enumerate(cs) for v in c);return g

def main():
    rng=random.Random(49); checks=0
    # Abstract masks: exact minimum-rank feasibility vs independent set-cover search.
    for m in range(1,5):
        ss=subspaces(m)
        for _ in range(300):
            masks=[rng.randrange(1<<m) for _ in range(rng.randrange(1,9))]
            assert cover(masks,m)==selector_rank(masks,m,ss);checks+=1
    print('selector rank/cover systems',checks)
    # Exact affine suffix image cardinalities, with/without readable prefix.
    tests=0
    for _ in range(500):
        n=rng.randrange(1,8);q=rng.randrange(1,10);rows=[rng.randrange(1<<n) for _ in range(q)]
        ys=[tuple((v&a).bit_count()%2 for v in rows) for a in range(1<<n)]
        for j in range(q+1):
            assert len({y[j:] for y in ys})==1<<rank(rows[j:])
            d={}
            for y in ys:d.setdefault(y[:j],set()).add(y[j:])
            assert all(len(v)==1<<(rank(rows)-rank(rows[:j])) for v in d.values());tests+=1
    print('suffix rank and conditional-rank cuts',tests)
    models=0;controls=0
    for n in [4,10,16,22,28,34,40,46,52,58,64]:
        cs=prism(n);g=graph(cs);assert nx.check_planarity(g)[0] and nx.is_connected(g) and all(d==3 for _,d in g.degree())
        assert n%3==1
        good=[]
        for d in range(n):
            a=witness(n,d);assert all(sat(a,c)==(i!=d) for i,c in enumerate(cs));models+=1
            if a[0]==0:good.append(d)
        assert len(good)==n-(n-1)//3
        cs3=triple(n);g3=graph(cs3);assert nx.check_planarity(g3)[0] and nx.is_connected(g3) and all(d==3 for _,d in g3.degree())
        # Every small random clause set admits an extension with zero cross ports.
        for _ in range(100):
            selected=set(rng.sample(range(3*n),rng.randrange(len(good))))
            a=[]
            for j in range(3):a+=witness(n,next(d for d in good if j*n+d not in selected))
            assert all(sat(a,cs3[i]) for i in selected);controls+=1
        # Local open equations enforce y+2*x=1 via recurrence for every starting bit.
        for x,y in product(range(2),repeat=2):
            vals=[x,x,1-2*x];a=[vals[i%3] for i in range(n)]
            assert all(sum(a[v] for v in cs[i])==1 for i in range(1,n))
            assert (a[n-1]+a[1]+y==1)==(2*x+y==1)
    print('prism deletion witnesses',models,'triple small-core controls',controls)
    # Exhaust exact grouped core size in smallest triple (12 vars, 12 clauses).
    cs=triple(4);masks=[]
    for a in product(range(2),repeat=12):masks.append(sum(1<<i for i,c in enumerate(cs) if not sat(a,c)))
    assert all(masks);print('smallest triple exact minimum core',cover(masks,12))
    # Tight output-phase triangular bound: state has un-emitted cached prefix.
    for n in range(1,101):
        for r in range(n+1):assert sum(max(0,n-j-r) for j in range(n))==(n-r)*(n-r+1)//2
    print('triangular schedule checks',sum(n+1 for n in range(1,101)))
if __name__=='__main__':main()
