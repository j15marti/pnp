"""Exact quadratic frontier DP, independent exhaustive small-instance checks."""
from random import Random
from collections import Counter
from itertools import combinations

def parity(a): return a.bit_count() & 1
def ev(p,x): return sum((x & m)==m for m in p)&1
def vec(qs,x): return sum(ev(p,x)<<j for j,p in enumerate(qs))

def basis(xs):
    b={}
    for x in xs:
        while x:
            i=x.bit_length()-1
            if i in b: x^=b[i]
            else: b[i]=x; break
    return list(b.values())

def span(bs):
    a=[0]
    for b in bs: a += [x^b for x in a]
    return a

def affine_solve(cols,rhs):
    # Solve xor of selected columns == rhs; carry source combinations.
    piv={}; ker=[]
    for j,c in enumerate(cols):
        z=1<<j
        while c:
            i=c.bit_length()-1
            if i in piv: a,b=piv[i]; c^=a; z^=b
            else: piv[i]=(c,z); break
        if not c: ker.append(z)
    z=0
    while rhs:
        i=rhs.bit_length()-1
        if i not in piv: return None
        a,b=piv[i]; rhs^=a; z^=b
    return z,ker

def poly_on_flat(f,base,ker):
    # Interpolate a trusted degree <=2 polynomial on affine coordinates.
    c=f(base); p={0} if c else set(); vals=[]
    for i,b in enumerate(ker):
        a=f(base^b); vals.append(a)
        if a^c: p.add(1<<i)
    for i,j in combinations(range(len(ker)),2):
        if f(base^ker[i]^ker[j])^vals[i]^vals[j]^c:
            p.add((1<<i)|(1<<j))
    return p

def gauss(p,n):
    # Sum (-1)^p over all n bits via exact pair eliminations.
    p=set(p); pairs=0
    while True:
        pair=next((m for m in p if m.bit_count()==2),None)
        if pair is None: break
        u=pair & -pair; v=pair^u; L=set(); K=set(); rem=set()
        for m in p:
            if m==pair: continue
            if m&u: L.add(m^u)
            elif m&v: K.add(m^v)
            else: rem.add(m)
        for a in L:
            for b in K:
                c=a|b
                if c in rem: rem.remove(c)
                else: rem.add(c)
        p=rem; pairs+=1
    if any(m!=0 for m in p): return 0
    return (-1 if 0 in p else 1) * (1<<(n-pairs))

def fwht(v):
    v=list(v); h=1
    while h<len(v):
        for i in range(0,len(v),2*h):
            for j in range(i,i+h):
                a,b=v[j],v[j+h]; v[j]=a+b; v[j+h]=a-b
        h*=2
    return v

def compile_game(qs, H, n, free, blocks, stats):
    d=len(qs); D=1<<d
    # Full-position syndrome packed at bit j*n+v for polynomial j, future variable v.
    cuts=[free]
    for _,sz in blocks: cuts.append(cuts[-1]+sz)
    assert cuts[-1]==n
    def mask_future(c):
        return sum(((1<<n)-(1<<c))<<(j*n) for j in range(d))
    def col(i,c):
        return sum(1<<(j*n+v) for j,p in enumerate(qs) for v in range(c,n)
                   if (1<<i)|(1<<v) in p)
    # Parentheses explicit: the membership above tests the bitwise OR mask.
    banks=[span(basis(col(i,c) for i in range(c))) for c in cuts]
    child={0:list(H)}
    for step in reversed(range(len(blocks))):
        kind,sz=blocks[step]; a,b=cuts[step:step+2]
        columns=[col(i,b) for i in range(a,b)]
        shifted=[fwht([int(v if kind=='E' else not v) for v in child[t]]) for t in banks[step+1]]
        parent={}
        for s in banks[step]:
            flag=[False]*D
            def increment(y):
                yy=y<<a; val=0
                for j,p in enumerate(qs):
                    pp={m for m in p if m and not(m & ~(((1<<b)-1)^((1<<a)-1)))}
                    v=ev(pp,yy)^parity((s>>(j*n))&yy&((1<<n)-1))
                    val|=v<<j
                return val
            for t,wt in zip(banks[step+1],shifted):
                stats['interface_pairs']+=1
                sol=affine_solve(columns,t^(s&mask_future(b)))
                if sol is None: continue
                z,ker=sol
                qhat=[]
                for alpha in range(D):
                    pp=poly_on_flat(lambda y:parity(alpha&increment(y)),z,ker)
                    qhat.append(gauss(pp,len(ker)))
                brute=Counter(increment(y) for y in range(1<<sz)
                              if (s&mask_future(b))^xorcols(columns,y)==t)
                assert qhat==fwht([brute[i] for i in range(D)])
                stats['gauss_checks']+=D
                ans=fwht([a*b for a,b in zip(qhat,wt)])
                for c,v in enumerate(ans):
                    assert v%D==0 and v>=0
                    check=sum(cnt*(child[t][c^inc] if kind=='E' else not child[t][c^inc]) for inc,cnt in brute.items())
                    assert v//D==check
                    flag[c]|=v>0
                    stats['convolution_checks']+=1
            parent[s]=[int(x if kind=='E' else not x) for x in flag]
        child=parent
    def evaluate(x):
        s=xorcols([col(i,free) for i in range(free)],x)
        c=vec(qs,x) # future zero; includes constants and past terms
        return child[s][c]
    return evaluate,[len(b).bit_length()-1 for b in banks]

def xorcols(cols,x):
    v=0
    for i,c in enumerate(cols):
        if (x>>i)&1: v^=c
    return v

def direct(qs,H,blocks,offset,x):
    if not blocks: return H[vec(qs,x)]
    k,sz=blocks[0]
    vals=[direct(qs,H,blocks[1:],offset+sz,x|(y<<offset)) for y in range(1<<sz)]
    return int(any(vals) if k=='E' else all(vals))

def main():
    rng=Random(20261203); stats=Counter()
    for _ in range(450):
        n=rng.randrange(1,9); d=rng.randrange(1,4); free=rng.randrange(n)
        rem=n-free; blocks=[]
        while rem:
            sz=rng.randrange(1,min(3,rem)+1); blocks.append((rng.choice('EA'),sz)); rem-=sz
        mon=[0]+[1<<i for i in range(n)]+[(1<<i)|(1<<j) for i,j in combinations(range(n),2)]
        qs=[{m for m in mon if rng.random()<0.24} for _ in range(d)]
        H=[rng.randrange(2) for _ in range(1<<d)]
        f,r=compile_game(qs,H,n,free,blocks,stats)
        for x in range(1<<free):
            assert f(x)==direct(qs,H,blocks,free,x)
            stats['game_checks']+=1
        stats['games']+=1
    # Exact distinct suffix residual lower bound and decision-only escape.
    for r in range(1,10):
        residuals={tuple(parity(x&y) for y in range(1<<r)) for x in range(1<<r)}
        assert len(residuals)==1<<r
        assert all(any(parity(x&y) for y in range(1<<r))==bool(x) for x in range(1<<r))
        stats['rank_controls']+=1
    print(dict(stats)); print('zero discrepancies')
if __name__=='__main__': main()
