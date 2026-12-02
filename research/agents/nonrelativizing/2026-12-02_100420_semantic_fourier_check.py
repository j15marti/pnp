"""Exact Fourier span from affine decision tree leaves; seeded finite check."""
import random
from collections import Counter

def parity(x): return x.bit_count() & 1

def rref(eq, n):
    rows = [[a,b] for a,b in eq]
    piv=[]; j=0
    for c in range(n):
        i=next((i for i in range(j,len(rows)) if (rows[i][0]>>c)&1),None)
        if i is None: continue
        rows[j],rows[i]=rows[i],rows[j]
        a,b=rows[j]
        for i in range(len(rows)):
            if i!=j and (rows[i][0]>>c)&1:
                rows[i][0]^=a; rows[i][1]^=b
        piv.append(c); j+=1
    if any(a==0 and b for a,b in rows): return None
    base=sum(rows[i][1]<<c for i,c in enumerate(piv))
    directions=[]
    for c in range(n):
        if c not in piv:
            directions.append((1<<c)^sum(((rows[i][0]>>c)&1)<<p for i,p in enumerate(piv)))
    return base,directions

def span(rows):
    bank={}
    for a in rows:
        while a:
            p=a.bit_length()-1
            if p in bank: a^=bank[p]
            else: bank[p]=a; break
    return list(bank.values())

def orth(rows,n): return rref([(a,0) for a in rows],n)[1]

def charsum(eq,z,n):
    sol=rref(eq,n)
    if sol is None: return 0
    a,V=sol
    if any(parity(z&v) for v in V): return 0
    return (-1 if parity(z&a) else 1)*(1<<len(V))

def leaves(tree,n,eq=()):
    if isinstance(tree,int):
        sol=rref(eq,n)
        if sol is not None:
            a,V=sol
            yield (a,V,1-2*tree)
        return
    a,b,c=tree
    yield from leaves(b,n,eq+((a,0),))
    yield from leaves(c,n,eq+((a,1),))

def mass(L,eq,n):
    # 2^(2n) times normalized Fourier mass on an affine frequency set.
    total=0
    for a,V,s in L:
        for b,W,t in L:
            total += s*t*(1<<(len(V)+len(W)))*charsum(list(eq)+[(v,0) for v in V+W],a^b,n)
    return total

def discover(L,n):
    rows=[]
    while len(rows)<n:
        inside=[(v,0) for v in orth(rows,n)]
        def outside(eq): return mass(L,eq,n)-mass(L,list(eq)+inside,n)
        if outside([])==0: break
        eq=[]; a=0
        for j in range(n):
            if outside(eq+[(1<<j,0)])>0: eq.append((1<<j,0))
            else: eq.append((1<<j,1)); a|=1<<j
        assert outside(eq)>0
        assert len(span(rows+[a]))==len(rows)+1
        rows.append(a)
    return rows

def ev(tree,x):
    while not isinstance(tree,int):
        a,b,c=tree; tree=c if parity(a&x) else b
    return 1-2*tree

def random_tree(rng,n,d):
    if not d or rng.random()<.25: return rng.randrange(2)
    return (rng.randrange(1<<n),random_tree(rng,n,d-1),random_tree(rng,n,d-1))

def main():
    rng=random.Random(20261202); counts=Counter()
    for _ in range(200):
        n=rng.randrange(1,8); tree=random_tree(rng,n,rng.randrange(1,5)); L=list(leaves(tree,n))
        vals=[ev(tree,x) for x in range(1<<n)]
        coeff=[sum(v*(-1 if parity(x&w) else 1) for x,v in enumerate(vals)) for w in range(1<<n)]
        assert mass(L,[],n)==1<<(2*n)
        for _ in range(5):
            eq=[(rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(n+1))]
            want=sum(c*c for w,c in enumerate(coeff) if all(parity(w&a)==b for a,b in eq))
            assert mass(L,eq,n)==want; counts['mass_checks']+=1
        rows=discover(L,n); exact=span([w for w,c in enumerate(coeff) if c]); assert len(rows)==len(exact)==len(span(rows+exact))
        counts['span_checks']+=1
        for u in range(1<<n):
            assert all(not parity(u&a) for a in rows)==all(vals[x]==vals[x^u] for x in range(1<<n))
            counts['period_checks']+=1
        counts['nonempty_leaves']+=len(L)
    # Redundant bank: query every coordinate on an all-zero tree.
    def redundant(i,n): return 0 if i==n else (1<<i,redundant(i+1,n),redundant(i+1,n))
    n=5; assert discover(list(leaves(redundant(0,n),n)),n)==[]
    print(dict(counts)); print('zero discrepancies; redundant-bank control passed')
if __name__=='__main__': main()
