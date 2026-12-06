#!/usr/bin/env python3
"""Finite controls for SDT, not an asymptotic theorem or actual SAT trace test."""
from itertools import product
E = tuple(product(range(2), repeat=4))
init=(0,0)
mem0=(0,1)
T=3
def latest(A,t,a):
    for s in range(t-1,-1,-1):
        if A[s][1]==a and A[s][2]: return A[s][3]
    return mem0[a]
def expected(A,t):
    q,a=A[t][:2]; r=latest(A,t,a)
    return (1,q^r), (q^r^1,1-a)
def faults(A):
    ans=[]
    if A[0][:2]!=init: ans.append(('init',0))
    for t in range(T):
        wr,nxt=expected(A,t)
        if A[t][2:]!=wr: ans.append(('write',t))
        if A[t+1][:2]!=nxt: ans.append(('next',t))
    if A[T][2:]!=(0,0): ans.append(('terminal',T))
    return ans
def first_fault_pair(A,C):
    lo,hi=0,T
    assert any(a!=b for a,b in zip(A,C))
    while lo<hi:
        mid=(lo+hi)//2
        if any(A[s]!=C[s] for s in range(mid+1)): hi=mid
        else: lo=mid+1
    t=lo
    out=[]
    for k,P in enumerate((A,C)):
        if t==0 and P[0][:2]!=init: out.append((k,('init',0)))
        if t>0 and P[t][:2]!=expected(P,t-1)[1]: out.append((k,('next',t-1)))
        if t<T and P[t][2:]!=expected(P,t)[0]: out.append((k,('write',t)))
        if t==T and P[t][2:]!=(0,0): out.append((k,('terminal',T)))
    assert out
    assert all(f in faults((A,C)[k]) for k,f in out)
    return out
A=[]; state=init
for t in range(T):
    A.append(state+(0,0)); wr,nxt=expected(A,t); A[-1]=state+wr;state=nxt
A=tuple(A+[state+(0,0)])
assert not faults(A)
count=0
for C in product(E,repeat=T+1):
    if C==A: continue
    out=first_fault_pair(A,C)
    assert all(k==1 for k,_ in out)
    count+=1
import random
rng=random.Random(337)
pairs=0
for _ in range(10000):
    C=tuple(rng.choice(E) for _ in range(T+1)); D=tuple(rng.choice(E) for _ in range(T+1))
    if C==D: continue
    first_fault_pair(C,D);pairs+=1
masks=0; consistent=0
for m in range(1,5):
  for bits in product(range(4),repeat=m):
    for default in range(2):
      union=0
      for b in bits: union|=b
      out=default if union==0 else (1 if union&1 else 0)
      sound=(union & ~(1<<out))==0
      if sound:
        assert union==0;consistent+=1
      masks+=1
print(f'genuine-vs-candidate={count}, arbitrary-pairs={pairs}, diagonal-masks={masks}, sound-masks={consistent}, failures=0')
