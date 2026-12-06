from itertools import product
from random import Random
from collections import Counter

def rank(rows):
    piv={}
    for x in rows:
        while x:
            p=x.bit_length()-1
            if p in piv:x^=piv[p]
            else:piv[p]=x;break
    return len(piv)

def form(a,x):return (a&x).bit_count()&1

def modular(n,g,gate,tests,h):
    N=n+g; mask=(1<<N)-1; one=1<<N; total=0
    def rec(i,rows,coef):
        nonlocal total
        if coef%(1<<h)==0:return
        if i==g:
            r=rank([a&mask for a in rows]);ra=rank([a^one for a in rows])
            if r==ra: total=(total+coef*(1<<(N-r)))%(1<<h)
            return
        a,b=gate[i];z=1<<(n+i)
        rec(i+1,rows,coef)
        rec(i+1,rows+[z],-coef)
        rec(i+1,rows+[a,b],-coef)
        rec(i+1,rows+[z,a,b],2*coef)
    rec(0,tests,1);return total

def check(n,g,gate,out,stats):
    m=n-g; M=1<<m; N=1<<n
    cnt=Counter()
    for x in range(N):
        z=x|(1<<(n+g))
        for i,(a,b) in enumerate(gate):z|=(form(a,z)&form(b,z))<<(n+i)
        y=sum(form(a,z)<<j for j,a in enumerate(out));cnt[y]+=1
    D=[1-cnt[y] for y in range(N)];d=D.count(1)
    A=[a&((1<<(n+g))-1) for pair in gate for a in pair]
    O=[a&((1<<(n+g))-1) for a in out]
    full=rank(A)==2*g and rank(A+O)==n+g
    assert not full or d>0
    assert not d or d>=M//2
    if d<M and d:assert full
    stats['circuits']+=1
    if not full:return
    stats['full_rank']+=1
    J=[];rows=A[:]
    for i,r in enumerate(O):
        if rank(rows+[r])>len(rows):J.append(i);rows.append(r)
    assert len(J)==m
    mass=[0]*M;par=[0]*M;sign=[0]*M;absval=[0]*M
    for y,v in enumerate(D):
        u=sum(((y>>j)&1)<<i for i,j in enumerate(J))
        mass[u]+=v;absval[u]+=abs(v)
        if v&1:par[u]^=y
    assert all(a&1 for a in mass)
    sign=[(1-a)//2%2 for a in mass]
    for u in range(M):
        a=par[0];b=sign[0]
        for i in range(m):
            if u>>i&1:a^=par[0]^par[1<<i];b^=sign[0]^sign[1<<i]
        assert a==par[u] and b==sign[u]
    if n<=6 and stats['full_rank']%29==0:
        for u in [0]+[1<<i for i in range(m)]:
            tests=[out[j]^((1^((u>>i)&1))<<(n+g)) for i,j in enumerate(J)]
            assert (2**g-modular(n,g,gate,tests,2))%4==mass[u]%4
            stats['modular']+=1
            for j in range(n):
                if j not in J:
                    assert (2**(g-1)-modular(n,g,gate,tests+[out[j]],1))%2==(par[u]>>j)&1
                    stats['modular']+=1
    E=[0]*N
    for u in range(M):E[par[u]]=1-2*sign[u]
    good=sum(a==1 for a in absval)
    assert 2*(M-good)<=2*d-M
    assert sum(abs(a-b) for a,b in zip(D,E))<=2*(2*d-M)
    if 2*d*2<3*M:assert D==E
    if 4*d==3*M and D!=E:stats['ratio_1.5_nonflat']+=1;stats.setdefault('example',(n,g,gate,out,d))
    if d<M:
        if sum(E)==0:
            plus=[y for y,v in enumerate(E) if v==1]
            assert 2*sum(D[y]==1 for y in plus)>=2*M-2*d
        else:stats["constant_sign_near"]+=1
        stats['near']+=1

def main():
    rng=Random(492126);stats=Counter()
    n=2;g=1
    forms=[x|(c<<3) for x in range(4) for c in range(2)]
    for a,b in product(forms,repeat=2):
        for out in product(range(16),repeat=2):check(n,g,[(a,b)],out,stats)
    for n in range(3,9):
        for g in range(1,n):
            for _ in range(250):
                gate=[tuple(rng.randrange(1<<(n+i))|(rng.randrange(2)<<(n+g)) for _ in range(2)) for i in range(g)]
                out=[rng.randrange(1<<(n+g+1)) for _ in range(n)]
                check(n,g,gate,out,stats)
    n=3;g=1;check(n,g,[(2,4)],[1|8,2,0],stats)
    assert rank([2,4,1|8,2,0])==3
    print(dict(stats))
if __name__=='__main__':main()
