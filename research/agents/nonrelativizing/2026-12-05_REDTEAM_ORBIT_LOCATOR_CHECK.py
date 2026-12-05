from math import comb

def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        b>>=1;a<<=1
        if a&4:a^=7
    return r

def rows(m):
    M=1<<m; L=M//2
    return [[prod(m,x,z) for z in range(L)] for x in range(M)]

def prod(m,x,z):
    r=1
    for j in range(m):r=mul(r,2 if (x^z)>>j&1 else 3)
    return r

def coeffsum(mask,R):
    v=[0]*len(R[0])
    for i,row in enumerate(R):
        if mask>>i&1:v=[a^b for a,b in zip(v,row)]
    return v

def weight(v):return sum(x!=0 for x in v)

nunc=nfloor=nfib=nobs=0
for m in range(1,5):
    R=rows(m); M=1<<m; L=M//2
    q0=L-(M+2*(-1)**m)//6
    for row in R:
        assert min(weight(row),weight([v^1 for v in row]))==q0
        nfloor+=1
    for mask in range(1,1<<M):
        k=mask.bit_count(); w=weight(coeffsum(mask,R))
        assert k*w>=L
        nunc+=1
    if m<=3:
        V={y:coeffsum(y,R) for y in range(1<<M) if y.bit_count()%2}
        for Jmask in range(1<<L):
            if Jmask.bit_count()>=q0:continue
            groups={}
            for y,v in V.items():
                key=tuple(v[j] for j in range(L) if Jmask>>j&1)
                groups.setdefault(key,[]).append(y)
            for ys in groups.values():
                for i in range(M):
                    assert sum(y>>i&1 for y in ys)*2==len(ys)
                    nfib+=1
                nobs+=1
print(dict(uncertainty=nunc,coordinate_floors=nfloor,fiber_coordinate_balance=nfib,transcript_fibers=nobs,failures=0))
