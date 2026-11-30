# Independent reproducible exact checker, Python 3.
import itertools as it, math, hashlib, json
from collections import Counter
def S(l,a,b,c):
    return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
def block(x,y,f):
    u,v=f,f+1
    return sum((S(l,f+2+3*i,f+3+3*i,f+4+3*i) for i,l in enumerate([(x,u,u),(y,-u,-u),(-x,v,v),(-y,-v,-v)])),[])
def energy(F,x):
    return sum(not any(((x>>(abs(l)-1))&1)!=(l<0) for l in c) for c in F)
def strict(F,n,ports=()):
    c=Counter(l for a in F for l in a)
    assert all(len(a)==3 and len(set(map(abs,a)))==3 for a in F)
    assert len(set(tuple(sorted(a)) for a in F))==len(F)
    assert all(c[i]==c[-i]==(1 if i in ports else 2) for i in range(1,n+1))
def add(a,b,s=1):return [x+s*y for x,y in it.zip_longest(a,b,fillvalue=0)]
def mul(a,b):
    c=[0]*(len(a)+len(b)-1)
    for i,x in enumerate(a):
        for j,y in enumerate(b):c[i+j]+=x*y
    return c
def power(a,g):
    c=[1]
    while g:
        if g&1:c=mul(c,a)
        g//=2
        if g:a=mul(a,a)
    return c
def moments(a,j):return [sum(v*math.comb(i,k) for i,v in enumerate(a) if i>=k) for k in range(j+1)]
def mm(X,Y):return [[add(mul(X[i][0],Y[0][j]),mul(X[i][1],Y[1][j])) for j in range(2)] for i in range(2)]
def trace(X):return add(X[0][0],X[1][1])
def run():
    F=block(1,2,3);strict(F,16,(1,2))
    H=[[0]*21 for p in range(4)]
    U=[[[[0]*21 for p in range(4)] for b in range(2)] for j in range(14)]
    for p in range(4):
        for z in range(1<<14):
            e=energy(F,p|(z<<2));H[p][e]+=1
            for j in range(14):U[j][(z>>j)&1][p][e]+=1
    A,B=H[0],H[1]
    assert H[3]==A and H[2]==B and A[:5]==[0,1536,6656,6656,1536] and B[:5]==[64,1280,7040,6400,1600]
    D=add(A,B,-1);assert moments(D,20)==[0,0,0,0,-64]+[0]*16
    M=[[A,B],[B,A]];J=[[[0],[1]],[[1],[0]]];I=[[[1],[0]],[[0],[1]]]
    checks=0
    for g in [3,4,8,16]:
        R=I
        for _ in range(g-1):R=mm(R,M)
        for j in range(14):
            for b in range(2):
                a,c,d,f=U[j][b];C=[[a,d],[c,f]]
                diff=add(trace(mm(C,R)),trace(mm(mm(C,R),J)),-1)
                assert not any(moments(diff,4*(g-1)-1));checks+=1
        for b in range(2):
            C=[[[int(b==0)],[0]],[[0],[int(b==1)]]]
            diff=add(trace(mm(mm(C,R),M)),trace(mm(mm(mm(C,R),M),J)),-1)
            assert not any(moments(diff,4*g-1));checks+=1
        diff=mul(D,R[0][0]);assert not any(moments(diff,3)) and moments(diff,4)[4]!=0
    for g in [3,4,5,6]:
        for t in [0,1]:
            h=[0]*(20*g+1)
            for a in range(1<<g):
                w=[1]
                for i in range(g):
                    x=(a>>i)&1;y=(a>>((i+1)%g))&1;y^=int(t and i==g-1)
                    w=mul(w,H[x+2*y])
                h=add(h,w)
            assert h==add(power(add(A,B),g),power(D,g),-1 if t else 1)
    rows=[]
    for g in [3,4,8,16,32,64,128]:
        P=power(add(A,B),g);Q=power(D,g)
        pair=[add(P,Q),add(P,Q,-1)]
        assert all(min(h)>=0 and sum(h)==2**(15*g) for h in pair)
        if g<=16:
            d=moments(add(pair[0],pair[1],-1),4*g)
            assert not any(d[:-1]) and d[-1]==2*(-64)**g
        assert sorted(h[0] for h in pair)==[0,2*64**g]
        for t in [0,1]:
            G=sum((block(i+1,-(1+(i+1)%g) if t and i==g-1 else 1+(i+1)%g,g+1+14*i) for i in range(g)),[])
            strict(G,15*g)
            data=(f'p cnf {15*g} {len(G)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in G)).encode()
            rows.append(dict(g=g,twist=t,N=8*len(data),sha256=hashlib.sha256(data).hexdigest(),sat=bool(pair[t][0]),min_energy=next(i for i,v in enumerate(pair[t]) if v),first_different_moment=4*g))
    return dict(A=A,B=B,unary_checks=checks,rows=rows)
if __name__=='__main__':print(json.dumps(run(),indent=2))
