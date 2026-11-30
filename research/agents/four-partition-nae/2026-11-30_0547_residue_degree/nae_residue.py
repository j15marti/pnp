#!/usr/bin/env python3
"""Exact guarded residue-cap tests and syndrome quadratic parity counts. Python 3 stdlib."""
import itertools as it, random, math, hashlib, json, time, resource
from collections import Counter
H=lambda s:hashlib.sha256(s.encode('ascii')).hexdigest()
def dimacs(F,n):return f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)
def truth(l,x):return x[abs(l)-1]^(l<0)
def energy(F,x):return sum(not any(truth(l,x) for l in c) for c in F)
def syndrome(F,x):return [sum(truth(l,x) for l in c)%2 for c in F]
def check(F,n):
 assert len(F)*3==4*n and len(set(tuple(sorted(c)) for c in F))==len(F)
 assert all(len(set(map(abs,c)))==3 for c in F)
 assert Counter(l for c in F for l in c)==Counter({l:2 for i in range(1,n+1) for l in [i,-i]})
def S(l,a,b,c):return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]
def P(l,a,b,c):return [[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]]
def common(extra,sat):
 F=[[(-v if k>>(v-1)&1 else v) for v in (1,2,3)] for k in range(8)]
 if sat:F[7]=F[0][:]
 n=3
 for _ in range(extra):F.append([1,n+1,n+2]);n+=2
 s,p,q=n+1,n+2,n+3;gn=q; G=[];ts=[]
 for a,b,c in F:
  for _ in range(2):gn+=1;ts.append(gn);G.extend([[s,a,gn],[-gn,b,c]])
 for u in (p,-p):
  for v in (q,-q):G.append([-s,u,v])
 sec=[];B=[];groups=[[] for _ in range(gn+1)];ports=[]
 def fresh(v):sec.append(v);return len(sec)
 for c in G:
  out=[]
  for l in c:
   a=fresh(abs(l));groups[abs(l)].append(a);z=a if l>0 else -a;out.append(z);ports.append(-z)
  B.append(out)
 for g in groups:
  if not g:continue
  assert len(g)>=2
  for j,u in enumerate(g):
   v=g[(j+1)%len(g)];a,z=fresh('1'),fresh('0');B.append([-u,v,-a]);ports.append(-a)
   for l in ([a,z,z],[a,-z,-z]):B.extend(S(l,fresh('1'),fresh('0'),fresh('0')))
 for i in range(0,len(ports),3):B.extend(P(ports[i:i+3],fresh('1'),fresh('1'),fresh('1')))
 def lift(x):return [int(v) if isinstance(v,str) else x[v-1] for v in sec]
 x=[0]*gn;x[s-1]=1;near=lift(x);assert energy(G,x)==energy(B,near)==1
 y=[0]*gn;y[:n]=[1]*n
 for j,t in enumerate(ts):y[t-1]=1-truth(F[j//2][0],y)
 yes=lift(y) if sat else None
 if sat:assert energy(F,[1]*n)==energy(G,y)==energy(B,yes)==0
 else:assert all(energy(F[:8],x)==1 for x in it.product((0,1),repeat=3))
 check(B,len(sec));return F,n,B,len(sec),near,yes
# affine forms use bit 0 for constant and bit i+1 for free coordinate i
# solve binary equations represented as mask and RHS; return x_i forms in free variables.
def solve_affine(n,eq):
 piv={};xor=0
 for a,b in eq:
  while a:
   k=a.bit_length()-1
   if k not in piv:piv[k]=(a,b);break
   aa,bb=piv[k];a^=aa;b^=bb;xor+=1
  if not a and b:return None,0,xor
 f=0;forms=[]
 for i in range(n):
  if i not in piv:f+=1;forms.append(1<<f)
  else:
   a,b=piv[i];a^=1<<i;v=b
   while a:
    j=(a&-a).bit_length()-1;a^=1<<j;v^=forms[j];xor+=1
   forms.append(v)
 return forms,f,xor

def evalforms(forms,u):return [(a & ((u<<1)|1)).bit_count()%2 for a in forms]
def syndrome_eq(F,b):return [(sum(1<<(abs(l)-1) for l in c),s^(sum(l<0 for l in c)%2)) for c,s in zip(F,b)]
def monos(a):
 while a:
  z=a&-a;a^=z;yield 0 if z==1 else z>>1
# squarefree monomial masks; constant=0

def product(A,B):
 R=set()
 for a in A:
  for b in B:
   c=a|b
   if c in R:R.remove(c)
   else:R.add(c)
 return R

def quadratic(F,forms,b):
 Q=set();ops=0
 for c,s in zip(F,b):
  if s:continue
  a,d=[forms[abs(l)-1]^(l<0)^1 for l in c[:2]]
  A,B=list(monos(a)),list(monos(d));ops+=len(A)*len(B);Q.symmetric_difference_update(product(A,B))
 return Q,ops

def gauss(Q,f):
 Q=set(Q);k=0;scans=0;products=0
 while True:
  e=next((a for a in Q if a.bit_count()==2),None)
  if e is None:break
  i=e&-e;j=e^i;A=set();B=set();R=set();scans+=len(Q)
  for a in Q:
   if a==e:continue
   if a&i:A.add(a^i)
   elif a&j:B.add(a^j)
   else:R.add(a)
  products+=len(A)*len(B);R.symmetric_difference_update(product(A,B));Q=R;k+=1
 if any(Q-{0}):return 0,k,scans,products
 return (-1 if 0 in Q else 1)*(1<<(f-k)),k,scans,products

def residue_cap(F,forms,f,a,K,deg):
 q=1<<a;D=deg*(q-1);out=[0]*q;visits=0
 if f<D+(K-1).bit_length():
  for u in range(1<<f):out[energy(F,evalforms(forms,u))%q]+=1;visits+=1
  return [min(K,x) for x in out],visits,'enumerate'
 # sparse evaluations determine support; early stop when all residues seen
 for d in range(min(D,f)+1):
  for I in it.combinations(range(f),d):
   u=sum(1<<i for i in I);out[energy(F,evalforms(forms,u))%q]=K;visits+=1
   if all(out):return out,visits,'sparse'
 return out,visits,'sparse'

def random_balanced(n,rng):
 while True:
  L=[l for i in range(1,n+1) for l in (i,i,-i,-i)];rng.shuffle(L);F=[L[i:i+3] for i in range(0,len(L),3)]
  try:check(F,n);return F
  except AssertionError:pass

def ring(b):
 F=[]
 for i in range(b):
  x,y,z=3*i+1,3*i+2,3*i+3;w=3*((i+1)%b)+3
  F.extend([[x,-y,z],[x,-y,-z],[-x,y,w],[-x,y,-w]])
 return F

def main():
 start=time.monotonic();rng=random.Random(67193);tests=Counter();small=[]
 for n in [3,6,9,12]:
  for _ in range(8):
   F=random_balanced(n,rng);raw=[energy(F,list(x)) for x in it.product((0,1),repeat=n)];tests['reference_words']+=len(raw)
   for pins in [[],[(1,rng.randrange(2))],[(3,rng.randrange(2)),(5 if n>=6 else 2,rng.randrange(2))]]:
    E=[(1<<(i-1),b) for i,b in pins];forms,f,_=solve_affine(n,E)
    reference=[energy(F,evalforms(forms,u)) for u in range(1<<f)];tests['reference_words']+=len(reference)
    for a in (1,2,3):
     for K in (1,7,n*n):
      c,v,_=residue_cap(F,forms,f,a,K,3);expected=[min(K,sum(e%(1<<a)==j for e in reference)) for j in range(1<<a)];assert c==expected;tests['raw_caps']+=1;tests['cap_visits']+=v
    w=evalforms(forms,rng.randrange(1<<f));b=syndrome(F,w);ff,d,_=solve_affine(n,E+syndrome_eq(F,b));Q,p=quadratic(F,ff,b);G,*_=gauss(Q,d);counts=[((1<<d)+G)//2,((1<<d)-G)//2];rs=[energy(F,evalforms(ff,u)) for u in range(1<<d)];assert counts==[sum(e%2==j for e in rs) for j in (0,1)];tests['quadratic_checks']+=1;tests['reference_words']+=len(rs);tests['quadratic_local_products']+=p
    for a in (1,2):
     c,v,_=residue_cap(F,ff,d,a,7,2);assert c==[min(7,sum(e%(1<<a)==j for e in rs)) for j in range(1<<a)];tests['fiber_caps']+=1;tests['cap_visits']+=v
 # independent quadratic polynomials to exercise elimination beyond balanced structures
 for f in range(1,11):
  for _ in range(20):
   Q={sum(1<<i for i in I) for j in range(3) for I in it.combinations(range(f),j) if rng.randrange(2)};G,*_=gauss(Q,f);ref=sum((-1)**(sum((u&a)==a for a in Q)%2) for u in range(1<<f));assert G==ref;tests['general_quadratic_checks']+=1;tests['reference_words']+=1<<f
 rings=[]
 for b in [2,3,8,32,128,512]:
  F=ring(b);n=3*b;check(F,n);s=syndrome(F,[0]*n);ff,f,xor=solve_affine(n,syndrome_eq(F,s));Q,p=quadratic(F,ff,s);G,k,scans,prods=gauss(Q,f);assert f==b+1;expected=0 if b%2 else 1<<f;assert G==expected;rings.append(dict(b=b,n=n,N=len(dimacs(F,n))*8,sha256=H(dimacs(F,n)),f=f,even_bits=((1<<f)+G).bit_length()-1 if (1<<f)+G else 0,gauss=G!=0,pairs=k,local_products=p,scan=scans,products=prods,xors=xor))
 common_rows=[]
 for extra in [0,4,16,64,256]:
  for sat in [False,True]:
   F,sn,B,n,near,yes=common(extra,sat);b=syndrome(B,near);ff,f,xor=solve_affine(n,syndrome_eq(B,b));Q,p=quadratic(B,ff,b);G,k,scans,prods=gauss(Q,f);counts=[((1<<f)+G)//2,((1<<f)-G)//2];assert sum(counts)==1<<f and counts[1]>0
   # Raw root, deterministic heuristic probes (all checked). Saturation follows from degree <=21 for mod8.
   found={};vis=0
   for v in range(256):
    I=rng.sample(range(n),min(v%22,n));x=[0]*n
    for i in I:x[i]=1
    e=energy(B,x);found.setdefault(e%8,(e,I));vis+=1
    if len(found)==8:break
   assert n-21 >= (n*n-1).bit_length();assert len(found)==8
   common_rows.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),n=n,N=8*len(dimacs(B,n)),sha256=H(dimacs(B,n)),sourceN=8*len(dimacs(F,sn)),sourceSha256=H(dimacs(F,sn)),nearWitnessSha256=H(''.join(map(str,near))),satWitnessSha256=H(''.join(map(str,yes))) if yes is not None else None,syndromeHash=H(''.join(map(str,b))),f=f,even=str(counts[0]),odd=str(counts[1]),gauss_pairs=k,local_products=p,gauss_scans=scans,gauss_products=prods,ge_xors=xor,raw_mod8_probe_visits=vis,raw_mod8_witnesses=found,cap=n*n))
 result=dict(tests=tests,ring=rings,common=common_rows,wall_seconds=time.monotonic()-start,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
 with open('/mnt/data/nae_residue_results.json','w') as f:json.dump(result,f,indent=2)
 print(json.dumps(dict(tests=tests,ring=rings,common=[{k:v for k,v in r.items() if k not in ('raw_mod8_witnesses','even','odd')}|{'even_odd_equal':r['even']==r['odd'],'count_bits':(int(r['even']).bit_length(),int(r['odd']).bit_length())} for r in common_rows],wall_seconds=result['wall_seconds'],peak_rss_kib=result['peak_rss_kib']),indent=2))
if __name__=='__main__':main()
