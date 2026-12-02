"""Exact mixed affine/quadratic contraction checks. Standard library only."""
from fractions import Fraction
from itertools import combinations, product
import random


def parity(x): return x.bit_count() & 1

def xor(*ps):
    r=set()
    for p in ps: r.symmetric_difference_update(p)
    return r

def mul(p,q):
    r=set()
    for a in p:
        for b in q: r.symmetric_difference_update({a|b})
    return r

def ev(p,x): return sum((a&x)==a for a in p)&1

def substitute(p, forms):
    out=set()
    for mon in p:
        term={0}
        for j,f in enumerate(forms):
            if mon>>j&1: term=mul(term,f)
        out=xor(out,term)
    return out

def project(rows,m,n):
    # Row encodes x,y coefficients and RHS in bit m+n.
    rows=list(rows); piv=[]; j=0
    for v in range(m,m+n):
        i=next((i for i in range(j,len(rows)) if rows[i]>>v&1),None)
        if i is None: continue
        rows[i],rows[j]=rows[j],rows[i]
        for i in range(len(rows)):
            if i!=j and rows[i]>>v&1: rows[i]^=rows[j]
        piv.append(v);j+=1
    free=[i for i in range(m,m+n) if i not in piv]
    forms=[{1<<i} for i in range(m)]+[set() for _ in range(n)]
    for i,v in enumerate(free): forms[v]={1<<(m+i)}
    for row,v in zip(rows,piv):
        forms[v]=xor({0} if row>>(m+n)&1 else set(),*(forms[i] for i in list(range(m))+free if row>>i&1))
    guard=[(row&((1<<m)-1), row>>(m+n)&1) for row in rows[j:]]
    return guard,forms,len(free),len(piv)

def gauss(p,m,n):
    # Sum out interacting pairs with E(-1)^(ab+aL+bK)=(-1)^(LK)/2.
    p=set(p); active=set(range(m,m+n)); rank=0
    while True:
        pair=next(((a,b) for a,b in combinations(sorted(active),2) if (1<<a|1<<b) in p),None)
        if pair is None: break
        a,b=pair; A=1<<a;B=1<<b
        L={u^A for u in p if u&A and not u&B}
        K={u^B for u in p if u&B and not u&A}
        p=xor({u for u in p if not u&(A|B)},mul(L,K))
        active-={a,b};rank+=1
    guard=[]
    for a in active:
        A=1<<a; L={u^A for u in p if u&A};p={u for u in p if not u&A}
        assert all(u==0 or u.bit_count()==1 for u in L)
        guard.append((sum(u for u in L if u),int(0 in L)))
    assert all(u<(1<<m) for u in p)
    return guard,p,rank

def one_term(rows,p,m,n):
    guard,forms,free,r=project(rows,m,n)
    g,q,h=gauss(substitute(p,forms),m,free)
    return guard+g,q,r+h

def guard_ok(rows,x): return all(parity(a&x)==b for a,b in rows)

def compressed_exps(exps,coeff):
    # A gap beyond log2(sum |coeff|) cannot alter sign after cancellation.
    g=max(1,sum(map(abs,coeff)).bit_length()); levels=sorted(set(exps)); out={levels[0]:0}
    for a,b in zip(levels,levels[1:]):out[b]=out[a]+min(b-a,g)
    return [out[e] for e in exps]

def sign(x):return (x>0)-(x<0)

def main():
    rng=random.Random(20261202);checks=terms=0
    for _ in range(700):
        m=rng.randrange(0,5);n=rng.randrange(0,6);t=rng.randrange(0,4);s=rng.randrange(0,4);d=m+n
        mon=[0]+[1<<i for i in range(d)]+[(1<<i)|(1<<j) for i,j in combinations(range(d),2)]
        qs=[{u for u in mon if rng.randrange(2)} for _ in range(s)]
        guards=[[rng.randrange(1<<(d+1)) for _ in range(rng.randrange(0,5))] for _ in range(t)]
        H=[rng.randrange(2) for _ in range(1<<(s+t))]
        bank=[]
        for J in range(1<<t):
            # Möbius in guard bits, Walsh in q bits. Numerator denominator 2^s.
            for a in range(1<<s):
                c=sum((-1)**(parity(a&b)+((J^I).bit_count()))*H[(I<<s)|b] for I in range(1<<t) if I&J==I for b in range(1<<s))
                if not c: continue
                rows=[r for j,g in enumerate(guards) if J>>j&1 for r in g]
                p=xor(*(q for j,q in enumerate(qs) if a>>j&1))
                bank.append((c,*one_term(rows,p,m,n)));terms+=1
        for x in range(1<<m):
            total=0
            for y in range(1<<n):
                z=x|(y<<m)
                g=sum(1<<j for j,rows in enumerate(guards) if all(parity((r&((1<<d)-1))&z)==(r>>d) for r in rows))
                b=sum(1<<j for j,q in enumerate(qs) if ev(q,z))
                total+=H[(g<<s)|b]
            value=sum((Fraction(c*(-1)**ev(q,x),1<<(s+e)) for c,g,q,e in bank if guard_ok(g,x)),Fraction())
            assert value==Fraction(total,1<<n),(m,n,t,s,x,value,total)
            checks+=1
    for _ in range(10000):
        t=rng.randrange(1,25);exps=[rng.randrange(0,1000) for _ in range(t)];coeff=[rng.randrange(-100,101) for _ in range(t)]
        cexp=compressed_exps(exps,coeff)
        assert sign(sum(c<<e for c,e in zip(coeff,exps)))==sign(sum(c<<e for c,e in zip(coeff,cexp)))
    # explicit exact cancellation then lower group decides
    exps=[10000,9999,0];coeff=[1,-2,-1]
    assert sign(sum(c<<e for c,e in zip(coeff,compressed_exps(exps,coeff))))==-1
    print(f'700 mixed cases, {checks} exact history/count comparisons, {terms} projected terms, 10001 gap compression checks; zero discrepancies')

if __name__=='__main__': main()
