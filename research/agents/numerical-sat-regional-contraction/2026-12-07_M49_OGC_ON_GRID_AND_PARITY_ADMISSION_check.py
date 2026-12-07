from itertools import product

def rank(rows):
    piv={}
    for r in rows:
        while r:
            j=r.bit_length()-1
            if j in piv:r^=piv[j]
            else:piv[j]=r;break
    return len(piv)

def idx(u,w,M):return u+M*w
def row(x,y,z,M):
    return (1<<idx(x,x^z,M))^(1<<idx(y,x^y,M))^(1<<idx(z,y^z,M))^(1<<idx(x^y^z,0,M))

for d in range(1,6):
    M=1<<d
    rows=[row(x,y,z,M) for x,y,z in product(range(M),repeat=3)]
    r=rank(rows); ro=rank(v>>M for v in rows)
    dim=M-r+ro; ker=M*M-M-ro
    assert dim==1+d+d*(d-1)//2 and ker==M-1
    print(d,len(rows),r,ro,dim,ker)

# Tetrahedral identity for arbitrary E-valued directed edge table.
import random
rng=random.Random(49)
M=16
f=[rng.randrange(2) for _ in range(M)]
E=[[rng.randrange(4) for _ in range(M)] for _ in range(M)]
for x in range(M):E[x][x]=f[x]
def T(x,y,z):return f[x^y^z]^E[x][z]^E[y][x]^E[z][y]
def S(x,y):return f[x]^f[y]^E[x][y]^E[y][x]
count=0
for x,y,z,w in product(range(M),repeat=4):
    left=T(x,y,z)^T(x,w,y)^T(x,z,w)^T(y,w,z)^S(x,y)^S(x,z)^S(x,w)^S(y,z)^S(y,w)^S(z,w)
    right=f[x]^f[y]^f[z]^f[w]^f[x^y^z]^f[x^y^w]^f[x^z^w]^f[y^z^w]
    assert left==right
    count+=1
print('tetrahedral identities',count)

M=8;g=[int(i==7) for i in range(M)]
def H(u,w):return g[u]^g[u^w]
assert all(H(x,x^z)^H(y,x^y)^H(z,y^z)==0 for x,y,z in product(range(M),repeat=3))
for u,w,s,t in product(range(M),repeat=4):
    if H(u,w)^H(u^s,w^t)^H(u^t,w^s^t)^H(u^s^t,w^s):
        print('non-grid failure (u,w,s,t)',u,w,s,t);break
else:raise AssertionError('not a strict weakening')

def deg(tt):
    a=tt[:];d=(len(a)-1).bit_length()
    for i in range(d):
        for x in range(len(a)):
            if x>>i&1:a[x]^=a[x^(1<<i)]
    return max((i.bit_count() for i,b in enumerate(a) if b),default=-1)
checks=0
for n,m in [(0,1),(0,2),(1,1),(1,2),(2,1)]:
    L=n+1;r=(1<<(L*m).bit_length())-1;k=r-L*m;D=n+L*m+k
    for fmask in range(1<<(1<<(n+m))):
        f=[(fmask>>i)&1 for i in range(1<<(n+m))]
        yes=any(sum(f[x+(y<<n)] for y in range(1<<m))%2 for x in range(1<<n))
        h=[]
        for a in range(1<<D):
            x=a&((1<<n)-1);y=sum((((a>>(n+L*j))&((1<<L)-1))==((1<<L)-1))<<j for j in range(m));z=a>>(n+L*m)
            h.append(f[x+(y<<n)]*int(z==(1<<k)-1))
        assert (deg(h)>=r)==yes
        checks+=1
print('exhaustive amplified parity degree controls',checks)
