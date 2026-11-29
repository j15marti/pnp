"""Exact GF(2) quadratic owner-weighted spectrum. Standalone mathematical kernel."""
import collections

def bits(x):
 while x:
  a=x&-x;yield a;x^=a

def xorpol(*ps):
 t=set()
 for p in ps:t.symmetric_difference_update(p)
 return frozenset(t)

def mul(p,q):
 t=set()
 for a in p:
  for b in q:
   c=a|b
   if c in t:t.remove(c)
   else:t.add(c)
 return frozenset(t)

def evalp(p,x):return sum((a&x)==a for a in p)%2

def restrict(p,v,b):
 return xorpol(*(frozenset([a^v if a&v else a]) for a in p if not(a&v) or b))

def polar_sum(p,n,m):
 """Exact sum (-1)^p(x), variable labels 0..n-1, pair elimination."""
 p=frozenset(p);left=n;factor=1
 while True:
  pair=next((a for a in p if a.bit_count()==2),None)
  if pair is None:
   m['affine_bases']+=1
   return 0 if any(p0 for p0 in p) else factor*((-1 if 0 in p else 1)<<left)
  a=pair&-pair;b=pair^a;A=set();B=set();C=set()
  for q in p:
   if q==pair:continue
   if q&a:A.add(q^a)
   elif q&b:B.add(q^b)
   else:C.add(q)
  m['pair_elims']+=1;m['monomial_reads']+=len(p);m['products']+=len(A)*len(B)
  p=xorpol(C,mul(A,B));factor*=2;left-=2

def encode_rows(polys):
 mon=sorted(set().union(*map(set,polys)));idx={a:i for i,a in enumerate(mon)}
 return mon,[sum(1<<idx[a] for a in p) for p in polys]

def tagged_basis(rows):
 # basis from original row order, records exact row-to-basis coefficient maps
 piv={};chosen=[];maps=[];ops=0
 for orig in rows:
  z=orig;tag=0
  while z:
   k=z.bit_length()-1
   if k not in piv:
    t=1<<len(chosen);chosen.append(orig);piv[k]=(z,tag^t);tag=t;break
   y,s=piv[k];z^=y;tag^=s;ops+=1
  maps.append(tag)
 return chosen,maps,ops

def syndrome(polys,weights,n,cap=12):
 mon,rows=encode_rows(polys);B,T,ops=tagged_basis(rows);r=len(B);m=collections.Counter(basis_xors=ops)
 if r>cap:return {'status':'UNKNOWN','rank':r,'work':dict(m)}
 bs=[frozenset(mon[z.bit_length()-1] for z in bits(v)) for v in B];S=[];p=frozenset();prev=0
 for i in range(1<<r):
  j=i^(i>>1)
  if i:p=xorpol(p,bs[(prev^j).bit_length()-1]);m['gray_xors']+=1
  # Gray traversal stored in binary order before inverse transform
  S.append((j,polar_sum(p,n,m)));prev=j
 a=[0]*(1<<r)
 for j,v in S:a[j]=v
 for k in range(r):
  s=1<<k
  for base in range(0,len(a),2*s):
   for j in range(base,base+s):
    x,y=a[j],a[j+s];a[j],a[j+s]=x+y,x-y;m['walsh_butterflies']+=1
 assert all(v>=0 and v%(1<<r)==0 for v in a)
 hist={};best=None;bestword=None
 for y,num in enumerate(a):
  num//=1<<r
  if not num:continue
  e=sum(w*((y&t).bit_count()%2) for w,t in zip(weights,T));m['owner_tallies']+=len(T)
  hist[e]=hist.get(e,0)+num
  if best is None or e<best:best,bestword=e,y
 assert sum(hist.values())==1<<n
 return dict(status='EXACT',rank=r,min=best,hist=hist,best_syndrome=bestword,work=dict(m),attained=sum(v>0 for v in a),counts=[v//(1<<r) for v in a],basis=[list(p) for p in bs],maps=T)

