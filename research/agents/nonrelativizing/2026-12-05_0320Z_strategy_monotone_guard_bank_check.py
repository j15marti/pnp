import random,itertools
rng=random.Random(20261205)
def rank(A,p,d):
    A=[list(r) for r in A]; k=0
    for j in range(d):
        i=next((i for i in range(k,len(A)) if A[i][j]%p),None)
        if i is None: continue
        A[k],A[i]=A[i],A[k]; inv=pow(A[k][j]%p,-1,p); A[k]=[(v*inv)%p for v in A[k]]
        for i in range(k+1,len(A)):
            c=A[i][j]%p; A[i]=[(v-c*w)%p for v,w in zip(A[i],A[k])]
        k+=1
    return k
def span(rows,t,p): return rank(rows,p,len(t))==rank(rows+[t],p,len(t))
def sat(rows,p,d): return any(all(sum(a*b for a,b in zip(r[:-1],x))%p==r[-1]%p for r in rows) for x in itertools.product(range(p),repeat=d))
counts=[0,0,0]
for p in (2,3,5):
  for _ in range(300):
    d=rng.randrange(1,4); rows=[tuple(rng.randrange(p) for _ in range(d+1)) for _ in range(rng.randrange(7))]
    for mask in range(1<<len(rows)):
      active=[r for i,r in enumerate(rows) if mask>>i&1]; assert span(active,(0,)*d+(1,),p)==(not sat(active,p,d));counts[0]+=1
  for _ in range(300):
    d1,d2=rng.randrange(1,5),rng.randrange(1,5)
    A=[tuple(rng.randrange(p) for _ in range(d1)) for _ in range(rng.randrange(6))];B=[tuple(rng.randrange(p) for _ in range(d2)) for _ in range(rng.randrange(6))]
    t1=(1,)+(0,)*(d1-1);t2=(1,)+(0,)*(d2-1)
    a,b=span(A,t1,p),span(B,t2,p)
    OR=[r+(0,)*(d2-1) for r in A]+[(r[0],)+(0,)*(d1-1)+r[1:] for r in B]
    AND=[r+(0,)*d2 for r in A]+[(0,)*d1+r for r in B]
    assert span(OR,(1,)+(0,)*(d1+d2-2),p)==(a or b)
    assert span(AND,t1+t2,p)==(a and b);counts[1]+=2
  for r in range(1,7):
    for bits in itertools.product((0,1),repeat=r):
      a=(1,2%p); gadget=[]
      for i in range(r):
        aux=[0]*(r-1)
        if i>0:aux[i-1]=-1%p
        if i<r-1:aux[i]=1
        gadget.append((a if i==0 else (0,0))+tuple(aux))
      assert span([v for v,b in zip(gadget,bits) if b],a+(0,)*(r-1),p)==all(bits);counts[2]+=1
print(counts,sum(counts))
