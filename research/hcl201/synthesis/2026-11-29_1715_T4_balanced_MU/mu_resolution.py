from itertools import product
import hashlib,json

def S(l,a,b,c):
 return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
def good(c,x):
 return any(bool(x[abs(l)])==(l>0) for l in c)
def seed():
 F=[];k=3
 for l,y in [(1,2),(-1,3)]:
  for ls in [(l,y,y),(l,-y,-y)]:
   F.extend(S(ls,k+1,k+2,k+3));k+=3
 seen=[None]*len(F)
 for a in product((0,1),repeat=k):
  x=[0,*a];failed=[i for i,c in enumerate(F) if not good(c,x)]
  assert failed
  if len(failed)==1:seen[failed[0]]=x
 assert all(x is not None for x in seen)
 return F,k,seen
def proof_and_witnesses(k):
 F,n,ws=seed();F=list(F);ws=[w[:] for w in ws];exp=[]
 for j in range(k):
  C=F[0];a,b,c=n+1,n+2,n+3;n+=3;block=S(C,a,b,c);exp.append((C,block));F[:1]=block
  def extend(x,skip=None):
   for t in product((0,1),repeat=3):
    y=x+list(t)
    if all(good(cl,y) for i,cl in enumerate(block) if i!=skip):return y
   raise AssertionError('lift failed')
  ws=[extend(ws[0],i) for i in range(5)]+[extend(w) for w in ws[1:]]
 assert len(ws)==len(F)
 assert all([i for i,c in enumerate(F) if not good(c,w)]==[j] for j,w in enumerate(ws))
 assert all(len(set(map(abs,c)))==3 for c in F)
 assert len(set(map(frozenset,F)))==len(F)
 from collections import Counter
 d=Counter(l for c in F for l in c);assert all(d[v]==d[-v]==2 for v in range(1,n+1))
 cn=frozenset
 lines=list(map(cn,F));index={C:i for i,C in enumerate(lines)};derived=[]
 def add(i,j,v):
  assert v in lines[i] and -v in lines[j]
  R=(lines[i]-{v})|(lines[j]-{-v});assert not any(-l in R for l in R)
  index[R]=len(lines);lines.append(R);derived.append((i,j,v));return len(lines)-1
 def contract(C,B):
  a,b,c=B[3];i0,i1,i2,i3,i4=[index[cn(z)] for z in B]
  r0=add(i2,i0,a);r1=add(i3,i0,a);r2=add(i2,i4,a)
  r3=add(r0,r2,b);r4=add(r1,i1,b);r5=add(r4,r3,c)
  assert lines[r5]==cn(C)
 for C,B in reversed(exp):contract(C,B)
 base,_,_=seed()
 for i,C in enumerate([(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]):contract(C,base[5*i:5*i+5])
 r0=add(index[cn((1,2))],index[cn((1,-2))],2);r1=add(index[cn((-1,3))],index[cn((-1,-3))],3);r2=add(r0,r1,1)
 assert not lines[r2] and len(derived)==6*(k+4)+3 and max(map(len,lines))<=4
 blob=(f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
 return dict(k=k,n=n,m=len(F),N=8*len(blob),sha256=hashlib.sha256(blob).hexdigest(),deletionWitnesses=len(ws),fullDeletionClauseChecks=len(F)**2,proofLines=len(lines),derivedLines=len(derived),width=max(map(len,lines)),proofLowerBoundAllLines=2*len(F)-1)
if __name__=='__main__':print(json.dumps([proof_and_witnesses(k) for k in (0,1,4,16,64,256)],indent=2))
