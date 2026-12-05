"""Finite controls for MBV-1/2/3. Python 3.8+. Not a space benchmark."""
from fractions import Fraction
from itertools import product
from random import Random
from math import prod

def holds(g,x):
    return all(sum(a*b for a,b in zip(row,x))%p==rhs%p for p,row,rhs in g)
def brute(g,v):
    return sum(holds(g,x) for x in product((0,1),repeat=v))
def binary_count(g,v,q):
    basis={}
    def insert(col):
        while col:
            i=col.bit_length()-1
            if i in basis: col^=basis[i]
            else: basis[i]=col; return True
        return False
    for j in range(v):
        insert(sum((row[j]&1)<<i for i,(_,row,_) in enumerate(g)))
    r=len(basis)
    return 0 if insert(sum((rhs&1)<<i for i,(_,_,rhs) in enumerate(g))) else pow(2,v-r,q)
def mul(x,y,q):
    a,b=x;c,d=y
    return ((a*c-b*d)%q,(a*d+b*c-b*d)%q)
def root(e2,e3,q):
    a,b=((1,0),(0,1),(-1,-1))[e3%3]
    if e2%2: a,b=-a,-b
    return a%q,b%q
def mixed_count(g,v,q):
    s0=s1=0
    for t in product(*(range(p) for p,_,_ in g)):
        a2=-sum(ti*rhs for ti,(p,_,rhs) in zip(t,g) if p==2)
        a3=-sum(ti*rhs for ti,(p,_,rhs) in zip(t,g) if p==3)
        u=root(a2,a3,q)
        for j in range(v):
            b2=sum(ti*row[j] for ti,(p,row,_) in zip(t,g) if p==2)
            b3=sum(ti*row[j] for ti,(p,row,_) in zip(t,g) if p==3)
            a,b=root(b2,b3,q)
            u=mul(u,((a+1)%q,b),q)
        s0=(s0+u[0])%q;s1=(s1+u[1])%q
    assert s1==0
    return s0*pow(prod(p for p,_,_ in g),-1,q)%q
def primes():
    i=2
    while True:
        if all(i%d for d in range(2,int(i**.5)+1)): yield i
        i+=1
def identity(gs,cs,v):
    return all(sum(c for g,c in zip(gs,cs) if holds(g,x))==1 for x in product((0,1),repeat=v))
def residue(gs,cs,v,q):
    gs=(*gs,());cs=(*cs,Fraction(-1))
    c=[x.numerator*pow(x.denominator,-1,q)%q for x in cs]
    count=binary_count if all(p==2 for g in gs for p,_,_ in g) else mixed_count
    return sum(c[i]*c[j]*count(g+h,v,q) for i,g in enumerate(gs) for j,h in enumerate(gs))%q
def crt(gs,cs,v):
    W=sum(abs(c.numerator).bit_length()+c.denominator.bit_length()+1 for c in cs)
    H=v+2*W+2*(len(gs)+1).bit_length()+2
    logprod=0
    for q in primes():
        if q in (2,3) or any(c.denominator%q==0 for c in cs): continue
        if residue(gs,cs,v,q): return False
        logprod+=q.bit_length()-1
        if logprod>H: return True
def random_guard(r,v,k,ps):
    g=[]
    for _ in range(k):
        p=r.choice(ps)
        g.append((p,tuple(r.randrange(p) for _ in range(v)),r.randrange(p)))
    return tuple(g)
def unit(v,i,b,p=2):
    return (p,tuple(int(j==i) for j in range(v)),b)
def point_mod(gs,cs,x,q):
    try: weights=[c.numerator*pow(c.denominator,-1,q)%q for c in cs]
    except ValueError: return None
    return (sum(c for g,c in zip(gs,weights) if holds(g,x))-1)%q
def point_prime(gs,cs,x):
    W=sum(abs(c.numerator).bit_length()+c.denominator.bit_length()+1 for c in cs)
    for j,q in enumerate(primes()):
        if j>2*W+(len(gs)+1).bit_length()+2: return None
        if point_mod(gs,cs,x,q): return q
def main():
    r=Random(20261204); binary=mixed=ident=reductions=point=0
    for _ in range(600):
        v=r.randrange(1,9);g=random_guard(r,v,r.randrange(0,8),[2]);n=brute(g,v)
        for q in (5,7,11,101): assert binary_count(g,v,q)==n%q;binary+=1
    for _ in range(500):
        v=r.randrange(1,7);g=random_guard(r,v,r.randrange(0,6),[2,3]);n=brute(g,v)
        for q in (5,7,13): assert mixed_count(g,v,q)==n%q;mixed+=1
    for _ in range(100):
        v=r.randrange(1,5);gs=[random_guard(r,v,r.randrange(0,3),[2,3]) for _ in range(r.randrange(1,5))]
        cs=[Fraction(r.randrange(-5,6),r.randrange(1,9)) for g in gs]
        if _%2==0:
            gs=[(unit(v,0,0),),(unit(v,0,1,3),),*gs,*gs]
            cs=[Fraction(1),Fraction(1),*cs,*[-x for x in cs]]
        assert crt(gs,cs,v)==identity(gs,cs,v);ident+=1
        for x in product((0,1),repeat=v):
            exact=sum(c for g,c in zip(gs,cs) if holds(g,x))-1
            assert (point_prime(gs,cs,x) is not None)==bool(exact)
            for q in (4,6,8,9,10,15,21):
                rem=point_mod(gs,cs,x,q)
                if rem is not None and rem!=0: assert exact!=0
            point+=1
    gs=[(unit(1,0,0),),(unit(1,0,1),)]
    cs=[Fraction(102),Fraction(1)]
    assert residue(gs,cs,1,101)==0 and not identity(gs,cs,1)
    assert not crt(gs,cs,1)
    big=(1<<1024)+1
    assert crt([*gs,gs[0],gs[0]],[Fraction(1),Fraction(1),Fraction(123,big),Fraction(-123,big)],1)
    for _ in range(100):
        n=r.randrange(3,6);v=2*n+2;s=2*n;t=s+1
        clauses=[tuple(r.sample(range(n),3)) for j in range(r.randrange(1,9))]
        def row(entries):
            a=[0]*v
            for i,c in entries:a[i]=(a[i]+c)%3
            return (3,tuple(a),0)
        g=(unit(v,t,0,3),)+tuple(row([(i,1),(n+i,1),(s,-1)]) for i in range(n))+tuple(row([(i,1) for i in C]+[(s,-1)]) for C in clauses)
        H=tuple(unit(v,i,0,3) for i in range(v))
        base=[(unit(v,t,0,3),),(unit(v,t,1,3),),g,H]
        cs=[Fraction(1),Fraction(1),Fraction(1),Fraction(-1)]
        sat=any(all(sum(x[i] for i in C)==1 for C in clauses) for x in product((0,1),repeat=n))
        assert all(holds(G,tuple(int(i==t and j==1) for i in range(v))) for j,G in enumerate(base))
        assert identity(base,cs,v)==(not sat);reductions+=1
    print(f"binary={binary}; mixed={mixed}; CRT={ident}; reduction={reductions}; point={point}; 2 targeted controls; zero failures")
if __name__=="__main__":main()
