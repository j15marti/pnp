import itertools as it
import random
from collections import defaultdict
from frustration_owner_matching import bks, balanced, brute, energy


def rank(F, variables, witness=False):
    M={}
    def aug(i,seen):
        for l in F[i]:
            v=abs(l)
            if v not in variables or v in seen: continue
            seen.add(v)
            if v not in M or aug(M[v],seen):
                M[v]=i; return True
        return False
    count=sum(aug(i,set()) for i in range(len(F)))
    return (count, M) if witness else count


def pairs(F):
    O=defaultdict(list)
    for i,C in enumerate(F):
        for l in C: O[l].append(i)
    assert all(len(a)<=2 for a in O.values())
    return [(l,*a) for l,a in sorted(O.items()) if len(a)==2]


def contract(F,l,i,j):
    return [tuple(k for k in C if abs(k)!=abs(l)) for t,C in enumerate(F) if t not in (i,j)]


def pair_bank(F,n):
    # Exact rank test for balanced source. Exponential pair subset search, not a poly algorithm.
    d=len(F)-n; P=pairs(F); vars=set(range(1,n+1)); valid=0; good=0; maxrank=-1
    def visit(start,chosen,vc,cc):
        nonlocal valid,good,maxrank
        if len(chosen)==d:
            valid+=1;R=[tuple(l for l in C if abs(l) not in vc) for i,C in enumerate(F) if i not in cc]
            r=rank(R,vars-vc);maxrank=max(maxrank,r)
            if r==n-d:good+=1
            return
        for j in range(start,len(P)):
            l,a,b=P[j];v=abs(l)
            if v not in vc and a not in cc and b not in cc:
                visit(j+1,chosen+[j],vc|{v},cc|{a,b})
    visit(0,[],set(),set())
    return valid,good,maxrank


def main():
    F,n=bks(); print('BKS pair bank',pair_bank(F,n))
    rng=random.Random(12345); checks=0; counter=None
    for n in (3,6,9):
        for _ in range(60):
            F=balanced(n,rng);sat=brute(F,[1]*len(F),n)==0
            v,g,r=pair_bank(F,n); assert bool(g)==sat;checks+=1
            if counter is None and sat:
                for l,i,j in pairs(F):
                    R=contract(F,l,i,j)
                    if rank(R,set(range(1,n+1))-{abs(l)})==n-1 and brute(R,[1]*len(R),n)>0:
                        counter=(n,F,l,i,j,R);break
    print('pair bank comparisons',checks,'random greedy counterexample',counter)
    F,n=bks(); F[1]=tuple(-l if l==2 else l for l in F[1]); F[6]=tuple(-l if l==-2 else l for l in F[6])
    a={v:bool(4770 & (1<<(v-1))) for v in range(1,n+1)}
    assert energy(F,[1]*len(F),a)==0
    assert all(sum(l in C for C in F)==2 for v in range(1,n+1) for l in (v,-v))
    assert rank(F,set(range(1,n+1)))==15
    R=contract(F,1,0,5);r,M=rank(R,set(range(2,16)),True)
    assert r==14 and brute(R,[1]*len(R),n)==1
    print('balanced SAT bad pair: literal 1, clause IDs 1,6; residual',len(R),'rank',r,'min 1; matching',sorted(M.items()))
if __name__=='__main__':main()
