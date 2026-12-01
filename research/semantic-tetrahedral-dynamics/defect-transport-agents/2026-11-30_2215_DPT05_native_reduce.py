# Native size reduction, exact reference counts, and original-witness lifts.
import importlib.util,collections,itertools
from pathlib import Path
spec=importlib.util.spec_from_file_location('m',Path(__file__).with_name('2026-11-30_2215_DPT05_matching.py'));M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M);I=M.I

def one_move(C):
 n=len(C);_,_,_,_,records,J=M.compile_source(C);V=[set() for _ in C]
 for j,c in enumerate(C):
  for x in c:V[x].add(j)
 for rec in records:
  if rec[0]=='triangle':
   _,s,cs,u=rec;central=next(iter(set.intersection(*(V[a] for a in s))));drop=set(s);dropc={central,*cs};ret=[a for a in range(n) if a not in drop];mp={a:i for i,a in enumerate(ret)}
   D=[[mp[x] for x in c] for j,c in enumerate(C) if j not in dropc]+[[mp[x] for x in u]]
   def lift(z,C=C,ret=ret,s=s,cs=cs,u=u):
    x=[0]*len(C)
    for i,a in enumerate(ret):x[a]=z[i]
    chosen=next(i for i in range(3) if x[u[i]])
    for a in s:x[a]=int(a not in C[cs[chosen]])
    return x
   return D,lift,'triangle'
  if rec[0]!='path':continue
  _,p,u,v=rec;t=len(p)
  if t<8:continue
  inner=[next(c for c in V[p[i]] if p[i-1] in C[c] and p[i+1] in C[c]) for i in range(1,t-1)]
  l=next(iter((V[p[0]]&V[p[1]])-{inner[0]}));r=next(iter((V[p[-2]]&V[p[-1]])-{inner[-1]}));cs=[l,*inner,r]
  drop=set(p[1:7]);dropc=set(cs[1:7]);ret=[a for a in range(n) if a not in drop];mp={a:i for i,a in enumerate(ret)}
  D=[];valid=True
  for j,c in enumerate(C):
   if j in dropc:continue
   new=[p[7] if j==cs[0] and x==p[1] else p[0] if j==cs[7] and x==p[6] else x for x in c]
   if len(set(new))!=3:valid=False;break
   assert all(x in mp for x in new);D.append([mp[x] for x in new])
  if not valid:continue
  def lift(z,C=C,ret=ret,p=p):
   x=[0]*len(C)
   for i,a in enumerate(ret):x[a]=z[i]
   a,b=x[p[0]],x[p[7]];assert a+b<=1;phase=0 if a else 1 if b else 2
   for i in range(1,7):x[p[i]]=int(i%3==phase)
   return x
  return D,lift,'six_columns'
 return None

def reduce(C):
 lifts=[];k=collections.Counter();D=C
 while (out:=one_move(D)) is not None:
  E,lf,kind=out;assert len(E)<len(D);I.certify(E);lifts.append((D,lf));k[kind]+=1;D=E
 return D,lifts,k

def verify(C,x):assert len(C)==len(x) and all(sum(x[i] for i in c)==1 for c in C)
def lift_all(lifts,x):
 for C,lf in reversed(lifts):x=lf(x);verify(C,x)
 return x
if __name__=='__main__':
 checks=0;tot=collections.Counter();small=[]
 for name,C in I.sources:
  D,lifts,k=reduce(C);a=I.brute(C)[1];b=I.brute(D)[1];assert len(a)==len(b)
  for w in b:
   x=lift_all(lifts,[int(i in w) for i in range(len(D))]);assert tuple(i for i,b in enumerate(x) if b) in a;checks+=1
  tot.update(k);small.append((name,len(C),len(D),dict(k),len(a)))
 print('small',small,'moves',dict(tot),'lifted',checks)
 for lengths in [[8,10]*2,[8,10]*8,[8,10]*16,[24]*32,[6,12]*16]:
  C=I.prism(lengths[0]);off=0
  for i in range(1,len(lengths)):
   C=I.splice(C,I.prism(lengths[i]),off+lengths[i-1]//2,0,0,0);off+=lengths[i-1]
  D,lifts,k=reduce(C);w=M.reconstruct(D,8);assert w is not None;z=lift_all(lifts,[int(i in w) for i in range(len(D))]);verify(C,z);print('large',len(C),len(D),dict(k),'original SHA',I.certify(C)[2],'residual SHA',I.certify(D)[2])
