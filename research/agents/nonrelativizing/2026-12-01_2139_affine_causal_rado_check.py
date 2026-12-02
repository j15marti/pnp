from itertools import combinations,product
import random

def dot(a,b):return (a&b).bit_count()%2

def rank(rows):
    B={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j in B:x^=B[j]
            else:B[j]=x;break
    return len(B)

def sat(C,a,x,z):
    return all(any(dot(r,a)^dot(s,x)^dot(t,z)!=b for r,s,t,b in rows) for rows in C)

def proj(rows):return [s for r,s,t,b in rows]

def futurefree(rows):
    out=[]
    for c in range(1,1<<len(rows)):
        a=x=z=b=0
        for i,(r,s,t,v) in enumerate(rows):
            if c>>i&1:a^=r;x^=s;z^=t;b^=v
        if z==0:out.append((a,x,z,b))
    return out

def core(C):
    ff=[futurefree(c) for c in C]
    forced={i for i,c in enumerate(C) if rank(proj(c))!=rank(proj(ff[i]))}
    E=[i for i in range(len(C)) if i not in forced]
    def rows(I):return [x for i in I for x in proj(C[i])]
    base=rank(rows(forced));best=(-1,0);Ibest=None
    for mask in range(1<<len(E)):
        I={j for i,j in enumerate(E) if mask>>i&1}|forced
        key=(len(I-forced)-rank(rows(I))+base,-len(I))
        if key>best:best=key;Ibest=I
    I=Ibest; J=[i for i in E if i not in I]; R=rows(I); r=rank(R)
    def choose(j,sel):
        if j==len(J):return sel
        for a,x,z,b in ff[J[j]]:
            if rank(R+[v[1] for v in sel]+[x])==r+len(sel)+1:
                ans=choose(j+1,sel+[(a,x,z,b)])
                if ans is not None:return ans
    sel=choose(0,[]);assert sel is not None
    return I,sel

def verify(C,na,nx,nz):
    I,sel=core(C); D=[C[i] for i in sorted(I)]; checks=0
    for a,x in product(range(1<<na),range(1<<nx)):
        y=next((y for y in range(1<<nx) if all(dot(s,y^x)==0 for c in D for r,s,t,b in c) and all(dot(r,a)^dot(s,y)!=b for r,s,t,b in sel)),None)
        assert y is not None
        for z in range(1<<nz):
            assert sat(D,a,x,z)==sat(D,a,y,z)
            assert sat(D,a,x,z)==sat(C,a,y,z)
            checks+=1
    for a in range(1<<na):
        for op in (any,all):
            assert any(op(sat(C,a,x,z) for z in range(1<<nz)) for x in range(1<<nx))==any(op(sat(D,a,x,z) for z in range(1<<nz)) for x in range(1<<nx))
    return checks,len(C)-len(I)

rng=random.Random(20261201);checks=removed=nonempty=0
for _ in range(2000):
    na,nx,nz=2,3,rng.randrange(3)
    C=[[(rng.randrange(1<<na),rng.randrange(1<<nx),rng.randrange(1<<nz),rng.randrange(2)) for j in range(rng.randrange(1,4))] for i in range(rng.randrange(1,7))]
    c,d=verify(C,na,nx,nz);checks+=c;removed+=d;nonempty+=d>0
for n in range(4,7):
    C=[[(0,1<<i,0,0),(0,1<<j,0,0)] for i,j in combinations(range(n),2)]
    I,_=core(C);assert len(I)==len(C) and sat(C,0,(1<<n)-1,0)
for a in product(range(2),repeat=4):
    assert (sum(a)==2)==(sum(a)%3==2)==(sum(a)%2==0 and (a[0]!=a[1] or a[0]!=a[2]))
print('random instances',2000,'pointwise lift checks',checks,'instances with removal',nonempty,'removed constraints',removed,'complete-graph controls',3,'tetrahedral patterns',16)
