# Python 3 exact reproducibility checker for RGA-1
from itertools import combinations
from random import Random
from hashlib import sha256
import json

def parity(x): return x.bit_count()&1
def basis(vs):
    piv={}
    for v in vs:
        while v:
            j=v.bit_length()-1
            if j in piv:v^=piv[j]
            else:piv[j]=v;break
    for j in sorted(piv):
        for k in sorted(piv):
            if k>j and (piv[k]>>j)&1:piv[k]^=piv[j]
    return tuple(piv[j] for j in sorted(piv))
def span(B):
    s=[0]
    for v in B:s += [x^v for x in s]
    return s
def null(rows,n):
    B=basis(rows);piv={v.bit_length()-1:v for v in B};out=[]
    for j in range(n):
        if j not in piv:out.append((1<<j)^sum(1<<k for k,v in piv.items() if (v>>j)&1))
    return out
def combine(B,v):
    out=0
    while v:
        bit=v&-v;out^=B[bit.bit_length()-1];v^=bit
    return out
def bil(A,x,y):return parity(combine(A,x)&y)
def restrict(A,W):return [sum(bil(A,x,y)<<j for j,y in enumerate(W)) for x in W]
def guard(forms,n):
    W=[1<<i for i in range(n)]; ledger=[]
    for A in forms:
        C=restrict(A,W);K=null(C,len(W));r=len(W)-len(K)
        if r:
            assert r%2==0
            W=[combine(W,v) for v in K];ledger.append(r)
    assert all(not any(restrict(A,W)) for A in forms)
    return W,ledger
def allspaces(n):
    seen={()};front=[()]
    while front:
        B=front.pop();yield B
        for x in range(1,1<<n):
            C=basis((*B,x))
            if C not in seen:seen.add(C);front.append(C)
def qeval(q,x):
    pairs,lin,c=q
    return (sum(((x>>i)&1)*((x>>j)&1) for i,j in pairs)+parity(lin&x)+c)&1
def polar(q,n):
    A=[0]*n
    for i,j in q[0]:A[i]^=1<<j;A[j]^=1<<i
    return A
def linear_count(rows,n):
    r=len(basis([v&((1<<n)-1) for v in rows]));r_aug=len(basis(rows))
    return 0 if r_aug>r else 1<<(n-r)
def count_by_guard(qs,W,n):
    ext=list(W)
    for i in range(n):
        v=1<<i
        if len(basis([*ext,v]))>len(ext):ext.append(v)
    G=ext[len(W):];count=0
    for x in span(G):
        rows=[]
        for q in qs:
            c=qeval(q,x);row=sum((qeval(q,x^v)^c)<<i for i,v in enumerate(W))
            rows.append(row|(c<<len(W)))
        count+=linear_count(rows,len(W))
    return count
def graph_forms(edges,n):return [polar(([(i,j)],0,0),n) for i,j in edges]
def alpha(edges,n):return max(x.bit_count() for x in range(1<<n) if all(not ((x>>i)&1 and (x>>j)&1) for i,j in edges))
def prism(t,connected=False,extra4=False):
    sizes=[6]*t+([4] if extra4 else []); C=[];offset=0;starts=[]
    for s in sizes:
        starts.append(offset)
        C.extend([[offset+(j-1)%s,offset+j,offset+(j+1)%s] for j in range(s)]);offset+=s
    if connected:
        for i in range(len(sizes)-1):
            a,b=starts[i:i+2];j=a+1;k=b+sizes[i+1]-1
            C[j][C[j].index(a)]=b;C[k][C[k].index(b)]=a
    return C,offset
def exact_one_reduction(C,n):
    rows=[sum(1<<v for v in c) for c in C]
    assert all(parity(r) for r in rows)
    W=null(rows,n);d=len(W);qs=[]
    for c in C:
        i,j=c[:2];a=sum(((v>>i)&1)<<k for k,v in enumerate(W));b=sum(((v>>j)&1)<<k for k,v in enumerate(W))
        pairs=[(u,v) for u,v in combinations(range(d),2) if (((a>>u)&1)*((b>>v)&1)^((a>>v)&1)*((b>>u)&1))]
        qs.append((pairs,a^b^(a&b),1))
    return qs,d
def main():
    rng=Random(20261201);spaces={n:list(allspaces(n)) for n in range(1,6)}
    random_tests=graph_tests=0;ratios={}
    for n in range(1,6):
        for _ in range(100):
            qs=[([ij for ij in combinations(range(n),2) if rng.randrange(2)],rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(1,7))]
            forms=[polar(q,n) for q in qs];W,ledger=guard(forms,n);h=n-len(W)
            opt=n-max(len(B) for B in spaces[n] if all(not any(restrict(A,B)) for A in forms))
            assert opt<=h<=2*opt
            assert count_by_guard(qs,W,n)==sum(all(qeval(q,x)==0 for q in qs) for x in range(1<<n))
            ratios[(opt,h)]=ratios.get((opt,h),0)+1;random_tests+=1
    for n in range(1,6):
        E=list(combinations(range(n),2))
        for mask in range(1<<len(E)):
            edges=[e for j,e in enumerate(E) if mask>>j&1];forms=graph_forms(edges,n);W,_=guard(forms,n);opt=n-alpha(edges,n)
            assert opt<=n-len(W)<=2*opt
            if n<=4:assert opt==n-max(len(B) for B in spaces[n] if all(not any(restrict(A,B)) for A in forms))
            graph_tests+=1
    controls=[]
    for t in [1,2,3,4,6,8,12,24]:
        for connected in [False,True]:
            C,n=prism(t,connected);qs,d=exact_one_reduction(C,n);forms=[polar(q,d) for q in qs];W,_=guard(forms,d);h=d-len(W)
            if connected:
                assert h<=2
                assert count_by_guard(qs,W,d)==2**t+1
            else:
                assert h==2*t
                if t<=6:assert count_by_guard(qs,W,d)==3**t
            if t<=2:assert sum(all(sum((x>>j)&1 for j in c)==1 for c in C) for x in range(1<<n))==(2**t+1 if connected else 3**t)
            controls.append((t,connected,n,d,h,sha256(json.dumps(C,separators=(',',':')).encode()).hexdigest()))
        C,n=prism(t,True,True);assert n%3 and all(sum(i in c for c in C)==3 for i in range(n))
    print(json.dumps({'subspaces':{n:len(v) for n,v in spaces.items()},'random_tests':random_tests,'graph_tests':graph_tests,'ratio_counts':{str(k):v for k,v in ratios.items()},'prism_sat_controls':controls,'prism_unsat_controls':8},indent=2))
if __name__=='__main__':main()
