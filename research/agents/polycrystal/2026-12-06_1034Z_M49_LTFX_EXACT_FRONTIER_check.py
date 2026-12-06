#!/usr/bin/env python3
"""M49-LTFX: exact integer checks for late-tag memory/AND frontier."""
import itertools, json, random, collections, time, resource

def p(x): return x.bit_count() & 1

def rev(x): return ((x&1)<<2)|(x&2)|((x&4)>>2)
def Q(x):
    a,b,c=(x>>i&1 for i in range(3))
    return a*b | (a*c)<<1 | (b*c)<<2

def rank(vs):
    basis={}
    for x in vs:
        while x:
            i=x.bit_length()-1
            if i in basis: x^=basis[i]
            else: basis[i]=x; break
    return len(basis)

def arank(F):
    F=list(F)
    return rank(x^F[0] for x in F[1:]) if F else 0

def compatible(x,y,u,v):
    b=rev(x^u)
    return p(b&(y^v)) == int(b==7)

def all_graphs():
    def rec(x,F):
        if x==8:
            if F: yield tuple(a|(b<<3) for a,b in F)
            return
        yield from rec(x+1,F)
        for y in range(8):
            if all(compatible(x,y,u,v) for u,v in F):
                yield from rec(x+1,F+[(x,y)])
    return rec(0,[])

def main():
    start=time.perf_counter(); rng=random.Random(491208)
    hist=collections.Counter(); local_equality=collections.Counter(); checks=0; plane_checks=0; full=[]; planes=[]; local=[]
    for F in all_graphs():
        m=len(F); d=arank(F); hist[m,d]+=1; local.append(F)
        assert m**4 <= 1<<(d+6)
        if m**4==1<<(d+6): local_equality[m,d]+=1; assert (m,d) in [(4,2),(8,6)]
        if m>=5:
            assert d==min(m-1,6)
            assert arank([(a&7)|(rev((a>>3)^Q(a&7))<<3) for a in F])==3
            for sub in itertools.combinations(F,4): assert arank(sub)==3; plane_checks+=1
        if m==8: full.append(F)
        if (m,d)==(4,2): planes.append(F)
        checks+=1
    # For product subsets, independently check the claimed dimension/size and equality classification.
    prodchecks=0; eqchecks=0
    def product_check(F,J):
        nonlocal prodchecks,eqchecks
        d=arank(F);m=len(F); assert m**4<=1<<(d+6*J)
        if m**4==1<<(d+6*J):
            sizes=[]
            for j in range(J):
                A={x>>(6*j)&63 for x in F};sizes.append(len(A))
                assert (len(A),arank(A)) in [(4,2),(8,6)]
            assert m==__import__('math').prod(sizes);eqchecks+=1
        prodchecks+=1
    for pair in [(planes[0],planes[1]),(planes[-1],planes[0])]:
        P=[a|(b<<6) for a,b in itertools.product(*pair)]
        for mask in range(1,1<<len(P)):
            product_check([v for i,v in enumerate(P) if mask>>i&1],2)
    for J in (2,3,4):
        for _ in range(2000):
            choices=[rng.choice(local) for _ in range(J)]
            P=[sum(v<<(6*i) for i,v in enumerate(row)) for row in itertools.product(*choices)]
            k=rng.randint(1,len(P));product_check(rng.sample(P,k),J)
        # exact endpoint and interior constructions using products of full graphs and affine planes
        for r in range(J+1):
            choices=[rng.choice(full) for _ in range(r)]+[rng.choice(planes) for _ in range(J-r)]
            P=[sum(v<<(6*i) for i,v in enumerate(row)) for row in itertools.product(*choices)]
            product_check(P,J); assert len(P)==1<<(2*J+r);assert arank(P)==2*J+4*r
    out={'claim':'M49-LTFX','local_graphs':checks,'local_rank_histogram':{f'{m},{d}':v for (m,d),v in sorted(hist.items())},'local_equality':{f'{m},{d}':v for (m,d),v in sorted(local_equality.items())},'large_graph_four_point_independence':plane_checks,'product_subset_checks':prodchecks,'product_equality_checks':eqchecks,'seed':491208,'wall_seconds':time.perf_counter()-start,'peak_rss_KiB_linux':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,'physical_CM':'not measured'}
    print(json.dumps(out,indent=2))
if __name__=='__main__':main()
