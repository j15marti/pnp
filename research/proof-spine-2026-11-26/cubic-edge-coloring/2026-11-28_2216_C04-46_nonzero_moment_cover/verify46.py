"""Independent standard-library checker for degree-two GF3 moment terminal.
No imports from producer; native reconstruction from original port edges via verify43.
Computes relations as column dependencies and global affine elimination via scalar sparse dictionaries.
"""
import itertools as it, json, sys, collections as co, time
from pathlib import Path
from verify43 import reconstruct,H,J
class Basis:
 def __init__(self,L):self.B={};self.L=L
 def add(self,v,tag):
  v={j:a%3 for j,a in v.items() if a%3};tag={j:a%3 for j,a in tag.items() if a%3}
  def sub(x,y,k):
   for j,a in y.items():
    self.L['scalar_updates']+=1;b=(x.get(j,0)-k*a)%3
    if b:x[j]=b
    else:x.pop(j,None)
  while v:
   i=max(v);a=v[i]
   if i in self.B:
    w,t=self.B[i];sub(v,w,a);sub(tag,t,a)
   else:
    if a==2:v={j:2*b%3 for j,b in v.items()};tag={j:2*b%3 for j,b in tag.items()}
    self.B[i]=v,tag;return None
  return tag

def deps(cols,L):
 B=Basis(L);out=[]
 for i,c in enumerate(cols):
  d=B.add(dict(enumerate(c)),{i:1})
  if d is not None:out.append(d)
 return out

def check(raw,exp,line=False):
 G=json.loads(raw);F,high,rt,sg,nv,tc=reconstruct(G);assert H(J(F))==exp['chart_hash'];assert H(raw)==exp['instance_id'].split(':')[-1] and len(raw)*8==exp['N_bits'];g=exp['gauge'];assert g==[rt[10],sg[10]]
 U=[()]+sorted({q for V,A,O in F for d in (1,2) for q in it.combinations(V,d)});ix={q:i for i,q in enumerate(U)};n=len(U);T=[];L=co.Counter();extra=[];hist=[]
 for V,A,O in F:
  q=[()]+list(it.combinations(V,1))+list(it.combinations(V,2));I=[ix[c] for c in q];W={z:[1+sum((z>>V.index(v))&1 for v in c)%2 for c in q] for z in A};T.append((I,W))
 live=[set(W) for I,W in T]
 while True:
  B=Basis(L);assert B.add({0:1},{0:1}) is None;assert B.add({ix[(g[0],)]:1},{0:1+g[1]}) is None
  for (I,W),S in zip(T,live):
   assert S
   for d in deps(list(zip(*(W[z] for z in sorted(S)))),L):
    c=B.add({I[j]:a for j,a in d.items()},{});assert not c
  for a,b,s in extra:assert not B.add({a:1,b:-s},{})
  free=[j for j in range(n) if j not in B.B];k=len(free);forms={j:{i+1:1} for i,j in enumerate(free)}
  for j,(w,t) in sorted(B.B.items()):
   z=dict(t)
   for i,a in w.items():
    if i==j:continue
    for l,b in forms[i].items():z[l]=(z.get(l,0)-a*b)%3;L['scalar_updates']+=1
   forms[j]={i:a for i,a in z.items() if a}
  assert all(forms.values()),'zero coordinate already proves NO'
  def key(v):
   v={i:a%3 for i,a in v.items() if a%3};return tuple(sorted((i,a*v[min(v)]%3) for i,a in v.items())) if v else ()
  def plus(a,b,s):return {i:(a.get(i,0)+s*b.get(i,0))%3 for i in a.keys()|b.keys()}
  if line:
   keys={key(v) for v in forms.values()};ad=[];seen=set()
   for I,W in T:
    for a,b in it.combinations(I,2):
     if (a,b) in seen:continue
     seen.add((a,b))
     for s in (1,-1):
      h=key(plus(forms[a],forms[b],s))
      if h and h in keys and key(plus(forms[a],forms[b],-s)):ad.append((a,b,s))
   if ad:extra.extend(ad);hist.append({'free':k,'lines':[[list(U[a]),list(U[b]),s] for a,b,s in ad]});continue
  # Direct affine consistency of each word: compare against column dependencies on homogeneous affine forms,
  # including constant coordinate 1, not the producer's nullspace projection routine.
  count=0
  for i,(I,W) in enumerate(T):
   D=deps([[forms[j].get(t,0) for t in range(k+1)] for j in I],L)
   for z in sorted(live[i]):
    L['row_checks']+=1
    if any(sum(a*W[z][j] for j,a in d.items())%3 for d in D):live[i].remove(z);count+=1
  hist.append(dict(free=k,removed=count,rows=sum(map(len,live))))
  if not count:break
 assert k<=12
 tested=0;nonzero=0
 for v in it.product((1,2),repeat=k):
  z=(1,)+v;tested+=1
  for f in forms.values():
   L['nonzero_checks']+=1
   if not sum(z[i]*a for i,a in f.items())%3:break
  else:nonzero+=1
 assert not nonzero
 # After discovery, compress the finite zero-cover. Charge all cover enumeration.
 words=list(it.product((1,2),repeat=k));cover={}
 for j,f in forms.items():
  mask=0
  for i,v in enumerate(words):
   L['cover_evals']+=1
   if not sum(((1,)+v)[a]*b for a,b in f.items())%3:mask|=1<<i
  if mask:cover[j]=mask
 uncovered=(1<<len(words))-1;chosen=[]
 while uncovered:
  j=max(cover,key=lambda j:((cover[j]&uncovered).bit_count(),-j));new=cover[j]&uncovered;assert new;chosen.append(j);uncovered^=new;L['cover_scores']+=len(cover)
 # Retrospective deletion minimality on the chosen list only.
 full=(1<<len(words))-1
 for j in chosen[:]:
  m=0
  for a in chosen:
   if a!=j:m|=cover[a];L['cover_ors']+=1
  if m==full:chosen.remove(j)
 coverout=[{'coordinate':list(U[j]),'form':sorted(forms[j].items()),'zero_count':cover[j].bit_count()} for j in chosen]
 return dict(cover=coverout,free_coordinates=[list(U[j]) for j in free],status='NO',native_normalization_visits=nv,native_table_checks=tc,trace=hist,tested=tested,nonzero=nonzero,counts=dict(L),line=line)
if __name__=='__main__':
 name='JOINT-24';raw=Path(name+'.eb.json').read_bytes();exp=json.loads(Path(name+'.cross46.json').read_bytes());out=[]
 for l in (False,True):
  t=time.perf_counter();r=check(raw,exp,l);r['seconds']=time.perf_counter()-t;out.append(r);print(r,flush=True)
 Path('verified46.json').write_bytes(J(out))
