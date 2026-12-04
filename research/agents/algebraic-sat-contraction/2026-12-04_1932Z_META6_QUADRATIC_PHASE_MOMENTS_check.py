import random,itertools
rng=random.Random(20261204)
def xor(a,b):return a^b
def mul(a,b):
 c=set()
 for i in a:
  for j in b:
   k=i|j
   if k in c:c.remove(k)
   else:c.add(k)
 return c
def ev(p,x):return sum((x&i)==i for i in p)%2
def gauss(p,n):
 p=set(p);factor=1;free=(1<<n)-1
 while True:
  v=next((v for v in p if v.bit_count()==2),None)
  if v is None:
   return 0 if any(i for i in p) else factor*(-1 if 0 in p else 1)*2**free.bit_count()
  x=v&-v;y=v^x;a=set();b=set();rest=set()
  for i in p:
   if i==v:continue
   if i&x:a.add(i^x)
   elif i&y:b.add(i^y)
   else:rest.add(i)
  p=rest^mul(a,b);free^=v;factor*=2
def affine_param(rows,n):
 rows=[list(row) for row in rows]; piv=[];r=0
 for j in range(n):
  k=next((k for k in range(r,len(rows)) if rows[k][0]>>j&1),None)
  if k is None:continue
  rows[k],rows[r]=rows[r],rows[k]
  for k in range(len(rows)):
   if k!=r and rows[k][0]>>j&1:rows[k][0]^=rows[r][0];rows[k][1]^=rows[r][1]
  piv.append(j);r+=1
 if any(a==0 and b for a,b in rows):return None
 free=[j for j in range(n) if j not in piv];expr=[set() for _ in range(n)]
 for k,j in enumerate(free):expr[j]={1<<k}
 for k,j in enumerate(piv):
  a,b=rows[k];expr[j]=({0} if b else set())|{1<<l for l,h in enumerate(free) if a>>h&1}
 return expr,len(free)
def restricted(p,rows,n):
 z=affine_param(rows,n)
 if z is None:return 0
 expr,k=z;new=set()
 for term in p:
  a={0}
  for j in range(n):
   if term>>j&1:a=mul(a,expr[j])
  new^=a
 return gauss(new,k)
def brute(p,rows,n):return sum((-1)**ev(p,x) for x in range(1<<n) if all((x&a).bit_count()%2==b for a,b in rows))
checks=0
for n in range(1,10):
 terms=[i for i in range(1<<n) if i.bit_count()<=2]
 for _ in range(180):
  p={i for i in terms if rng.randrange(2)};rows=[(rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(n+2))]
  assert restricted(p,rows,n)==brute(p,rows,n);checks+=1
print('quadratic affine sums',checks)
checks=0
for n in range(1,6):
 for _ in range(120):
  terms=[i for i in range(1<<n) if i.bit_count()<=2]
  K=rng.randrange(1,7);pieces=[]
  for k in range(K):pieces.append((rng.randrange(-3,4),{i for i in terms if rng.randrange(2)},[(rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(3))]))
  vals=[sum(w*(-1)**ev(p,x) for w,p,rows in pieces if all((a&x).bit_count()%2==b for a,b in rows)) for x in range(1<<n)]
  def moment(r):
   total=0
   for tup in itertools.product(pieces,repeat=r):
    c=1;p=set();rows=[]
    for w,v,a in tup:c*=w;p^=v;rows+=a
    total+=c*restricted(p,rows,n)
   return total
  assert moment(2)==sum(v*v for v in vals)
  assert moment(4)-4*moment(3)+4*moment(2)==sum((v*(v-2))**2 for v in vals)
  checks+=1
print('signed moments and scaled Booleanity',checks)
