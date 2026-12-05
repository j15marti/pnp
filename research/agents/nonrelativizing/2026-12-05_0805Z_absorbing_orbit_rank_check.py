#!/usr/bin/env python3
from itertools import product

def rank(rows,p):
    a=[list(row) for row in rows]; k=0
    if not a: return 0
    for j in range(len(a[0])):
        pivot=next((i for i in range(k,len(a)) if a[i][j]%p),None)
        if pivot is None: continue
        a[k],a[pivot]=a[pivot],a[k]; c=pow(a[k][j]%p,-1,p)
        a[k]=[(v*c)%p for v in a[k]]
        for i in range(k+1,len(a)):
            c=a[i][j]; a[i]=[(u-c*v)%p for u,v in zip(a[i],a[k])]
        k+=1
        if k==len(a): break
    return k

def orbit(f,g):
    h=tuple(g); seen={}; seq=[]
    while h not in seen:
        seen[h]=len(seq); seq.append(h); h=tuple(h[f[x]] for x in range(len(f)))
    return seq,seen[h]

maps=stable=checks=0
for n in range(1,5):
    for f in product(range(n),repeat=n):
        maps+=1
        for g in product(range(2),repeat=n):
            seq,start=orbit(f,g)
            if start!=len(seq)-1: continue
            stable+=1; m=start; delta=int(any(seq[-1]))
            for s in range(1,n+2):
                sampled=[seq[min(j*s,m)] for j in range((m+s-1)//s+1)]
                expected=(m+s-1)//s+delta
                for p in (2,3,5):
                    assert rank(sampled,p)==expected,(f,g,s,p)
                    checks+=1
print(f'maps={maps} stationary_observables={stable} rank_checks={checks} discrepancies=0')
for w in range(1,8):
    n=1<<w; f=[max(0,i-1) for i in range(n)];g=[int(i==0) for i in range(n)]
    seq,start=orbit(f,g)
    assert start==n-1 and rank(seq,2)==n
print('countdown_widths=1..7 discrepancies=0')
