#!/usr/bin/env python3
from fractions import Fraction as F
S = F(7,10)
C = F(1,10)
def setup(k, repaired=False):
    h = k-(k-1)*S
    delta = F(1,100*k)
    a = h-delta
    bins = ((a-C,F(3,k) if repaired else F(1,k*k)),(F(k,10),F(1,k)))
    return h,delta,a,bins
def fixed(a,bins):
    assert all(0 <= b < 1 for q,b in bins)
    return max(a,*(q/(1-b) for q,b in bins))
def substituted(a,bins,p):
    return max(a,*(q+b*p for q,b in bins)),max(S,*(b*p for q,b in bins))
def audit():
    old=repair=grid=0
    for k in range(2,1001):
        h,d,a,bins=setup(k)
        if k>=8:
            u=fixed(a,bins)
            assert u==a and u+(k-1)*S==k-d
            assert all(q+b*h<h for q,b in bins)
            assert max(a,*(q+b for q,b in bins))+(k-2)*S>=k-1
            old+=1
        if k>=40:
            h,d,a,bins=setup(k,True)
            u=fixed(a,bins)
            assert u==bins[0][0]/(1-bins[0][1])
            assert u>=h+1-S
            pcrit=F(k,30)+F(1,300)
            t,s=substituted(a,bins,pcrit)
            assert t+(k-1)*s==k and s==S
            assert max(a,*(q+b for q,b in bins))+(k-2)*S>=k-1
            assert max(a,*(q+b for q,b in bins))+(k-3)*S>=k-2
            for p in (F(1),F(4),F(20),F(100),pcrit-F(1,10000),pcrit,pcrit+F(1,10000)):
                t,s=substituted(a,bins,p)
                assert (t+(k-1)*s<k)==(p<pcrit)
                grid+=1
            repair+=1
    print('original profile direct exclusions:',old)
    print('repaired profiles passing fixed-point/induction diagnostic:',repair)
    print('substitution threshold comparisons:',grid)
    print('sample k, H, original u, repaired u, repaired pcrit')
    for k in (40,70,100,200,1000):
        h,d,a,b=setup(k); _,_,a2,b2=setup(k,True)
        print(k,*(f'{float(x):.8f}' for x in (h,fixed(a,b),fixed(a2,b2),F(k,30)+F(1,300))))
    print('all assertions passed')
if __name__=='__main__': audit()
