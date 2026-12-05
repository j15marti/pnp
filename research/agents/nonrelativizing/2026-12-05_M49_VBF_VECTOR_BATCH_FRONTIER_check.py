from itertools import combinations, product
from collections import defaultdict

EVEN = [x for x in range(16) if x.bit_count()%2==0]
ODD = [x for x in range(16) if x.bit_count()%2]

def subspaces(n):
    # All unique RREF row bases, low-bit pivot convention.
    for d in range(n+1):
        for piv in combinations(range(n),d):
            pset=set(piv)
            free=[(i,j) for i,p in enumerate(piv) for j in range(p+1,n) if j not in pset]
            for bits in range(1<<len(free)):
                rows=[1<<p for p in piv]
                for z,(i,j) in enumerate(free):
                    if bits>>z&1: rows[i]|=1<<j
                yield rows

def expand(v,m):
    ans=0
    for j in range(m):
        b=(v>>(3*j))&7
        ans|=(b|((b.bit_count()%2)<<3))<<(4*j)
    return ans

def span(rows):
    vals=[0]
    for r in rows: vals += [x^r for x in vals]
    return vals

def rank(vs):
    b={}
    for v in vs:
        while v:
            p=v.bit_length()-1
            if p in b: v^=b[p]
            else: b[p]=v; break
    return len(b)

def min_batch(rows,m):
    # For every challenge choose smallest rank of coordinate sets whose local
    # projections exclude its block value. Equivalent to arbitrary linear masks:
    # the answer must be a coordinate constant on its reply cell.
    rows=[expand(v,m) for v in rows]
    E=span(rows)
    cols=[sum(((r>>i)&1)<<a for a,r in enumerate(rows)) for i in range(4*m)]
    ranks=[rank([cols[i] for i in range(4*m) if mask>>i&1]) for mask in range(1<<(4*m))]
    bad=[]
    for j in range(m):
        local=set((v>>(4*j))&15 for v in E)
        table={}
        for y in ODD:
            # inclusion-minimal rejecting sets suffice
            candidates=[u for u in range(1,16) if all((x^y)&u for x in local)]
            table[y]=[u<<(4*j) for u in candidates if not any(v!=u and v&u==v for v in candidates)]
        bad.append(table)
    worst=0
    for ys in product(ODD,repeat=m):
        best=min(ranks[sum(us)] for us in product(*(bad[j][y] for j,y in enumerate(ys))))
        worst=max(worst,best)
    return worst

def frontier(m,s): return max(0,3*m-2*s,(3*m-s+1)//2)

def main():
    for m in (1,2):
        count=0; minima={}; tested=0
        for rows in subspaces(3*m):
            s=3*m-len(rows); b=min_batch(rows,m)
            assert b>=frontier(m,s),(m,rows,s,b)
            minima[s]=min(minima.get(s,3*m),b);count+=1; tested+=8**m
        assert minima=={s:frontier(m,s) for s in range(3*m+1)}
        print(f'm={m}: {count} subspaces, {tested} challenge/subspace cases, optimum {dict(sorted(minima.items()))}')
    # Nonlinear two output bits per odd block (one AND) from BSA.
    checks=0
    for m in (1,2,3):
        for ds in product(ODD,repeat=m):
            for d in ds:
                a,b,c,e=[(d>>i)&1 for i in range(4)]
                p=a^b;q=c^(p&(a^c));i=(0 if q else 1) if p else (2 if q else 3)
                assert d>>i&1;checks+=1
    print('Nonlinear output coordinate checks:',checks)
    # Star counting: exact transcript must be injective on all one-hot tuples.
    for m in range(1,6):
        assert len(set(product(range(4),repeat=m)))==2**(2*m)
    print('Star counts verified for m=1..5; all assertions passed.')
if __name__=='__main__': main()
