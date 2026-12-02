from itertools import product
from collections import Counter
from random import Random

R = Random(20261202)

def vecs(q, r): return list(product(range(q), repeat=r))
def add(x,y,q): return tuple((a+b)%q for a,b in zip(x,y))
def sub(x,y,q): return tuple((a-b)%q for a,b in zip(x,y))
def lin(A,x,q): return tuple(sum(a*b for a,b in zip(row,x))%q for row in A)
def span(cols,q,r):
    S={(0,)*r}
    for c in cols: S={add(x,tuple(k*v%q for v in c),q) for x in S for k in range(q)}
    return S

def subset_sums(cols,q,r):
    S={(0,)*r}
    for c in cols: S |= {add(x,c,q) for x in S}
    return S

def fiber_counts(q,U,H,A,f,E,x):
    Z={lin(A,u,q) for u in U}
    assert len(U)%len(Z)==0
    fiber=len(U)//len(Z)
    hc=Counter(lin(A,h,q) for h in H)
    ec=Counter(lin(A,a,q) for e in E if (a:=sub(e,x,q)) in U and a not in H)
    count=0
    for z in Z:
        a=fiber-hc[z]; b=ec[z]
        assert 0<=b<=a
        count+= a-b if f[add(lin(A,x,q),z,q)] else b
    return count

def test():
    comparisons=0; cases=0
    for q in (2,3):
        for _ in range(400):
            r=R.randint(1,4); t=R.randint(0,4); V=vecs(q,r)
            cols=[R.choice(V) for _ in range(R.randint(0,7))]
            U=span(cols,q,r); S=subset_sums(cols,q,r); H=U-S
            A=[R.choice(V) for _ in range(t)]
            f={z:R.randrange(2) for z in vecs(q,t)}
            E=set(R.sample(V,R.randint(0,len(V))))
            for x in V:
                c=fiber_counts(q,U,H,A,f,E,x)
                expected=sum(f[lin(A,y,q)]^(y in E) for a in S for y in [add(x,a,q)])
                assert c==expected
                assert (c>0)==any(f[lin(A,add(x,a,q),q)]^(add(x,a,q) in E) for a in S)
                assert (c==len(S))==all(f[lin(A,add(x,a,q),q)]^(add(x,a,q) in E) for a in S)
                comparisons+=1
            cases+=1
    # K distinct fibers, each contains exactly one input exception; the block
    # has one hole in GF(3)^2 times a full a-dimensional ternary space.
    controls=0
    for a in range(4):
        for v in range(1,4):
            q=3; u=2+a; r=u+v; zero=(0,)*v
            cols=[(1,0),(0,1),(1,1),(1,2)]
            cols=[c+(0,)*a for c in cols]
            for i in range(2,u):
                c=tuple(int(j==i) for j in range(u)); cols.extend([c,c])
            S=subset_sums(cols,q,u); H=set(vecs(q,u))-S
            assert len(H)==3**a
            selected=vecs(q,v)[::2]; K=len(selected)
            # resulting winning fiber = -S, otherwise empty
            errors=sum(min(len(S),len(H)) for _ in selected)
            assert errors==K*3**a
            assert len({sub((0,)*u,s,q) for s in S})==len(S)
            controls+=1
    print(f'{cases} randomized instances, {comparisons} full-state exact count/polarity comparisons, {controls} product-obstruction controls, zero discrepancies')

if __name__=='__main__': test()
