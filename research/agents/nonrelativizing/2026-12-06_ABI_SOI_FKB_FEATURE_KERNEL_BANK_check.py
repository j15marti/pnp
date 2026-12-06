from itertools import combinations, product

def rank(vs):
    b={}
    for x in vs:
        while x:
            k=x.bit_length()-1
            if k in b: x^=b[k]
            else: b[k]=x;break
    return len(b)

def bad(H,d): return all((h&d).bit_count()%2==0 for h in H)
def features(d,mons): return sum(1<<i for i,s in enumerate(mons) if d&s==s)
checks=0
for n in range(1,5):
  for r in range(1,min(n,3)+1):
    mons=[s for s in range(1<<n) if s.bit_count()<=r]
    maps=list(product(range(1<<n),repeat=r))
    # enumerate subsets through n=3, structured and seeded for n=4
    import random
    rng=random.Random(143+n*10+r)
    sets=[list(d for d in range(1,1<<n) if mask>>(d-1)&1) for mask in range(1<<( (1<<n)-1))] if n<=3 else [[d for d in range(1,1<<n) if rng.randrange(2)] for _ in range(30)]
    for D in sets:
      B=[];v=[]
      for d in D:
        f=features(d,mons)
        if rank(v+[f])>len(v):v.append(f);B.append(d)
      for H in maps:
        assert any(bad(H,d) for d in B)==any(bad(H,d) for d in D);checks+=1
for n in range(2,13):
  for r in range(1,n):
    D=[1|sum(1<<i for i in S) for S in combinations(range(1,n),r)]
    for d in D:
      H=[1|(1<<i) for i in range(1,n) if d>>i&1]
      assert bad(H,d)
      assert all(not bad(H,e) for e in D if e!=d);checks+=len(D)
for m in range(1,5):
    for bits in product([0,1],repeat=m):
        # initial product of e1-lines; final line changes on each accepting block
        G0={sum((v<< (2*i)) for i,v in enumerate(p)) for p in product([0,1],repeat=m)}
        G1={sum((v<< (2*i)) for i,v in enumerate(p)) for p in product(*[[0,2 if b else 1] for b in bits])}
        assert len(G0)==len(G1)==2**m
        assert len(G0&G1)==2**(m-sum(bits));checks+=3
print('passed',checks,'finite checks')
