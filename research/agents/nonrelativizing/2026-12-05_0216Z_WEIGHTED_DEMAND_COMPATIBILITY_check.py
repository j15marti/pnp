"""Finite validation of demand-mode algebraic joins and weighted scheduling.
Not a complexity benchmark; subspaces are explicitly enumerated for small cases.
"""
import random, math, itertools
from fractions import Fraction
from dataclasses import dataclass

@dataclass
class Node:
    left: object = None
    right: object = None
    U: object = None
    B: object = None
    bits: object = None
    counts: int = 0
    k: int = 0

def span(bs):
    out={0}
    for b in bs: out |= {x^b for x in out}
    return out

def basis(vs, initial=()):
    out=list(initial); s=span(out)
    for v in sorted(vs):
        if v not in s:
            out.append(v); s |= {x^v for x in s}
    return out

def label(x,bs):
    return sum(((x&b).bit_count()&1)<<i for i,b in enumerate(bs))

def vector_label(b, base, value):
    # Given a functional's values on base, evaluate at b in span(base).
    for mask in range(1<<len(base)):
        v=0
        for j,a in enumerate(base):
            if (mask>>j)&1: v ^= a
        if v==b: return (mask&value).bit_count()&1
    raise AssertionError('missing span vector')

def restriction(target,base,value):
    return sum(vector_label(b,base,value)<<j for j,b in enumerate(target))

def join_spans(a,b): return {x^y for x in a for y in b}

def make_tree(rng,d,m):
    nodes=[]
    for _ in range(m):
        U=span(rng.randrange(1<<d) for _ in range(rng.randrange(1,4)))
        nodes.append(Node(U=U,bits=[rng.randrange(2) for _ in range(len(U))]))
    while len(nodes)>1:
        i=rng.randrange(len(nodes)-1); L,R=nodes[i:i+2]
        nodes[i:i+2]=[Node(L,R,join_spans(L.U,R.U))]
    return nodes[0]

def annotate(node,outside):
    node.B=basis(node.U & outside)
    if node.left:
        L,R=node.left,node.right
        annotate(L,join_spans(outside,R.U)); annotate(R,join_spans(outside,L.U))
        joint=join_spans(span(L.B),span(R.B))
        assert set(node.B)<=joint
        node.k=len(basis(joint))-len(node.B)

def nodes(v):
    yield v
    if v.left: yield from nodes(v.left); yield from nodes(v.right)

def valid(v,x):
    if v.left: return valid(v.left,x) and valid(v.right,x)
    return v.bits[label(x,basis(v.U))]

def oracle_table(v,d):
    table=[0]*(1<<len(v.B))
    for x in range(1<<d):
        if valid(v,x): table[label(x,v.B)]=1
    return table

def demand(v,s):
    v.counts+=1
    if not v.left:
        base=basis(v.U,v.B)
        return int(any(v.bits[restriction(basis(v.U),base,s|(j<<len(v.B)))] for j in range(1<<(len(base)-len(v.B)))))
    base=basis(join_spans(span(v.left.B),span(v.right.B)),v.B)
    assert len(base)-len(v.B)==v.k
    ans=0
    for j in range(1<<v.k):
        val=s|(j<<len(v.B))
        l=demand(v.left,restriction(v.left.B,base,val))
        r=demand(v.right,restriction(v.right.B,base,val))
        ans |= l&r
    return ans

def demand_table(v):
    for u in nodes(v): u.counts=0
    res=[demand(v,s) for s in range(1<<len(v.B))]
    def check(u,visits):
        assert u.counts==visits
        if u.left:
            check(u.left,visits*(1<<u.k)); check(u.right,visits*(1<<u.k))
    check(v,1<<len(v.B))
    return res

# Abstract scheduling: leaves/local steps have externally fixed time, output bits.
# CM below counts retained sibling tables only, peak counts pending tables only.
@dataclass
class Job:
    b: int
    local: int
    L: object=None
    R: object=None
    @property
    def t(self): return self.local+(self.L.t+self.R.t if self.L else 0)

def random_job(rng,m):
    if m==1:return Job(rng.randrange(1,65),rng.randrange(1,100))
    k=rng.randrange(1,m)
    return Job(rng.randrange(1,65),rng.randrange(1,100),random_job(rng,k),random_job(rng,m-k))

def schedules(v):
    if not v.L: return [(0,0)]
    out=[]
    for a,b in itertools.product(schedules(v.L),schedules(v.R)):
        out += [(a[0]+b[0]+v.L.b*v.R.t,max(a[1],v.L.b+b[1])),
                (a[0]+b[0]+v.R.b*v.L.t,max(b[1],v.R.b+a[1]))]
    return out

def ratio_schedule(v):
    if not v.L:return 0,0
    L,R=v.L,v.R
    if L.b*R.t>R.b*L.t:L,R=R,L
    a,b=ratio_schedule(L),ratio_schedule(R)
    return a[0]+b[0]+L.b*R.t,max(a[1],L.b+b[1])

def max_b(v):return max(v.b,max_b(v.L),max_b(v.R)) if v.L else v.b

def main():
    rng=random.Random(20261204)
    checks=entries=0
    for _ in range(500):
        d=rng.randrange(1,7); root=make_tree(rng,d,rng.randrange(1,9)); annotate(root,{0})
        # Verify all regions, including nonzero root-boundary tables.
        for v in nodes(root):
            a=demand_table(v); b=oracle_table(v,d)
            assert a==b
            entries+=len(a); checks+=1
    sched_count=0
    for _ in range(1000):
        v=random_job(rng,rng.randrange(1,9)); all_s=schedules(v); sched_count+=len(all_s)
        cm,peak=ratio_schedule(v)
        assert cm==min(x[0] for x in all_s)
        assert peak<=max_b(v)*math.log2(v.t)+1e-9
    F=lambda c: ((c+2)/(c*c)-c)/2
    assert F(Fraction(6,5))-Fraction(1,2)==Fraction(1,90)
    c=1+0.14*math.log2(7)/2
    assert F(c)>0.5
    print(f'{checks} region tables; {entries} entries; {sched_count} contiguous schedules in 1000 random job trees; zero failures')
    print(f'profile time={c:.12f}, FLMV margin at d=.5={F(c)-.5:.12f}')
if __name__=='__main__':main()
