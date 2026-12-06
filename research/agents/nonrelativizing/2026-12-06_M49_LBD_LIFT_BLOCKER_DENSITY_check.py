#!/usr/bin/env python3
"""Finite checker for M49-LBD. Standard library only. Not an asymptotic proof."""
from itertools import product
from random import Random
from collections import Counter, defaultdict
from fractions import Fraction


def span(cols):
    out={0}
    for c in cols:
        out |= {v^c for v in out}
    return out


def parity(a): return a.bit_count()&1

def eval_circuit(n, operands, outputs, x):
    state=x
    for i,(a,b) in enumerate(operands):
        u=parity(a[0]&state)^a[1]
        v=parity(b[0]&state)^b[1]
        state|=(u&v)<<(n+i)
    return sum((parity(a&state)^b)<<i for i,(a,b) in enumerate(outputs))


def odd_blocks(x,m):
    return [((x>>(3*j))&7)|((1^parity((x>>(3*j))&7))<<3) for j in range(m)]


def check(n, ops, outputs, stats):
    g,k=len(ops),len(outputs)
    rows=[a for pair in ops for a in pair]+outputs
    c=sum(b<<i for i,(a,b) in enumerate(rows))
    cols=[sum(((a>>j)&1)<<i for i,(a,b) in enumerate(rows)) for j in range(n+g)]
    imA=span(cols[:n]); imAC=span(cols)
    r=len(imA).bit_length()-1; h=(len(imAC).bit_length()-1)-r; d=n-r
    # Relax z to free bits; each member of c+im[A C] is one relaxed (w,t).
    base=Counter(); accepted=Counter()
    for v in imAC:
        wt=v^c
        w=wt&((1<<(2*g))-1); t=wt>>(2*g)
        base[t]+=1
        vtrue=v
        for j in range(g):
            if ((w>>(2*j))&3)==3: vtrue^=cols[n+j]
        if vtrue in imA: accepted[t]+=1
    fibers=defaultdict(list)
    for x in range(1<<n): fibers[eval_circuit(n,ops,outputs,x)].append(x)
    counts=Counter({t:len(xs) for t,xs in fibers.items()})
    assert counts==Counter({t:v*(1<<d) for t,v in accepted.items()})
    assert len(set(base.values()))==1
    P=len(base); L=next(iter(base.values()))*(1<<d)
    assert P*L==1<<(n+h)
    assert sum(accepted.values())*(1<<d)==1<<n
    assert len(fibers)*(1<<h)>=P
    for t,M in counts.items():
        # 2^-h <= P*M/2^n <= 2^h
        assert P*M*(1<<h)>=1<<n
        assert P*M<=1<<(n+h)
        assert M*(1<<(2*h))>=L
    # Expected rejection trials conditional on actual transcript, incl first draw.
    expect=sum(Fraction(M,1<<n)*Fraction(L,M) for M in counts.values())
    assert expect==Fraction(len(fibers)*L,1<<n) and expect<=1<<h
    stats['circuits']+=1; stats['fibers']+=len(fibers); stats['h_zero']+=h==0
    stats['h_hist'][h]+=1
    if n%3: return
    m=n//3
    for j in range(m):
        # Conditional four source witnesses in same t, one zero in each position.
        prod_counts=0; witness_prob=Fraction(0); error=0; bad_mass=0
        for t,xs in fibers.items():
            M=len(xs)
            Z=[sum(not((odd_blocks(x,m)[j]>>i)&1) for x in xs) for i in range(4)]
            q=1
            for z in Z: q*=z
            prod_counts+=q
            witness_prob+=Fraction(q,(1<<n)*M**3)
            error+=min(Z)
            if q: bad_mass+=M
        stats['block_tests']+=1
        if prod_counts:
            stats['incompatible_blocks']+=1
            # Uniform t in affine envelope; 4 independent relaxed fiber points.
            base_blocker_prob=Fraction(prod_counts,P*L**4)
            assert base_blocker_prob>=Fraction(1,1<<(8*h+8))
            assert witness_prob>=(1<<h)*base_blocker_prob
            assert witness_prob>=Fraction(1,1<<(7*h+8))
            assert Fraction(error,1<<n)>=witness_prob
            assert Fraction(error,1<<n)>=Fraction(1,1<<(7*h+8))
            assert Fraction(bad_mass,1<<n)>=witness_prob
            stats['max_h_bad']=max(stats['max_h_bad'],h)


def random_circuit(n,g,k,rng):
    ops=[]
    for j in range(g):
        ops.append(tuple((rng.randrange(1<<(n+j)),rng.randrange(2)) for _ in range(2)))
    out=[(rng.randrange(1<<(n+g)),rng.randrange(2)) for _ in range(k)]
    return ops,out


def rare_collision(k):
    # flag f1,f2,f3, followed by k data bits. Pad to complete odd blocks.
    n=((k+3+2)//3)*3
    ops=[]
    # first AND f1 & !f2; then !f3; then !data bits
    literals=[(1,0)]+[(1<<i,1) for i in range(1,k+3)]
    a=literals[0]
    for b in literals[1:]:
        ops.append((a,b)); a=(1<<(n+len(ops)-1),0)
    outputs=[(1^a[0],0)]+[(1<<i,0) for i in range(1,n)]
    return n,ops,outputs


def main():
    rng=Random(49317)
    stats=Counter(); stats['h_hist']=Counter()
    for n in (3,6):
        for g in range(4):
            for k in range(1,5):
                for _ in range(30):
                    ops,outs=random_circuit(n,g,k,rng); check(n,ops,outs,stats)
    rare=[]
    for k in range(7):
        n,ops,outs=rare_collision(k); g=len(ops)
        rows=[a for pair in ops for a in pair]+outs
        cols=[sum(((a>>j)&1)<<i for i,(a,b) in enumerate(rows)) for j in range(n+g)]
        h=len(span(cols)).bit_length()-len(span(cols[:n])).bit_length()
        fibers=defaultdict(list)
        for x in range(1<<n): fibers[eval_circuit(n,ops,outs,x)].append(x)
        err=sum(min(sum(not((odd_blocks(x,n//3)[0]>>i)&1) for x in xs) for i in range(4)) for xs in fibers.values())
        assert h==g==k+2
        assert Fraction(err,1<<n)==Fraction(1,1<<(h+1))
        rare.append((k,h,str(Fraction(err,1<<n))))
    print(dict(stats)); print('Rare collision (k,h,optimal error):',rare)
    print('PASS')


if __name__=='__main__': main()
