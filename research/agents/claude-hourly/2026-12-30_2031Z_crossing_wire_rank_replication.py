import sys, itertools
from math import comb
def A(w,th,x,y,u,v):
    # direct definition: sum over S, |S|<=th, prod_{i notin S}F_i prod_{i in S} G_i mod 2
    F=[((x>>i&1)==(y>>i&1)) and ((u>>i&1)==(v>>i&1)) for i in range(w)]
    G=[((x>>i&1)!=(u>>i&1)) and ((y>>i&1)!=(v>>i&1)) for i in range(w)]
    c=0
    for k in range(th+1):
        for S in itertools.combinations(range(w),k):
            if all(G[i] if i in S else F[i] for i in range(w)): c+=1
    return c&1
def rank(rows):
    r=0; piv={}
    for row in rows:
        while row:
            h=row.bit_length()-1
            if h in piv: row^=piv[h]
            else: piv[h]=row; r+=1; break
    return r
for w in range(1,5):
    N=1<<w; out=[]
    for th in range(w):
        rows=[]
        for x in range(N):
            for y in range(N):
                b=0
                for u in range(N):
                    for v in range(N):
                        if A(w,th,x,y,u,v): b|=1<<(u*N+v)
                rows.append(b)
        out.append(rank(rows))
    # split identity check C = E + A_{floor(w/2)} equals A_{ceil(w/2)-1}(x,~u,~y,v)
    bad=0; t1=w//2; t2=(w+1)//2-1; M=N-1
    for x in range(N):
     for y in range(N):
      for u in range(N):
       for v in range(N):
        E=int(x==v and y==u)
        if (E ^ A(w,t1,x,y,u,v)) != A(w,t2,x,u^M,y^M,v): bad+=1
    print(w,out,"split-identity failures:",bad)
