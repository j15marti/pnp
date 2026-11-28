#!/usr/bin/env python3
"""Smallest found counterexample to submodularity of f_L(X)=lambda(X)-dim(L∩U_X∩U_Xc);
also verify f_L <= min(lambda, lambda_{W/L}) on random instances."""
import itertools, random
from importlib import import_module
tq = import_module("2026-11-28_2355_tree_quotient")
lam, J, rand_instance = tq.lam, tq.J, tq.rand_instance
# lam, J, rand_instance
random.seed(7)
best=None
for h in (2,3):
  for m in (3,4):
    vecs=range(1,1<<h)
    for blocks in itertools.product(vecs, repeat=m):
      bl=[[v] for v in blocks]
      for l in vecs:
        L=[l]
        f={}
        for mask in range(1<<m):
          X=[i for i in range(m) if mask>>i&1]
          f[mask]=lam(bl,X)-len(J(bl,X,L))
        for x in range(1<<m):
          for y in range(1<<m):
            if f[x]+f[y]<f[x&y]+f[x|y]:
              best=(h,m,blocks,l,x,y,f[x],f[y],f[x&y],f[x|y]); break
          if best: break
        if best: break
      if best: break
    if best: break
  if best: break
print("min counterexample (h,m,block vectors,L generator,X mask,Y mask,f(X),f(Y),f(X∩Y),f(X∪Y)):",best)
ok=0;tot=0
for it in range(300):
  bl,L=rand_instance(random.randint(3,7),random.randint(3,7),3,random.randint(1,3))
  m=len(bl)
  for mask in range(1<<m):
    X=[i for i in range(m) if mask>>i&1]
    fl=lam(bl,X)-len(J(bl,X,L)); tot+=1
    if fl<=min(lam(bl,X),lam(bl,X,L)): ok+=1
print("f_L <= min(lambda, lambda_{W/L}):",ok,"/",tot)
