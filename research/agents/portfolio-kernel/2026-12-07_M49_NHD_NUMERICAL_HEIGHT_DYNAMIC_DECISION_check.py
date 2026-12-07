from itertools import product, permutations
from math import factorial

def holds(clause, val):
    a, op, b, c = clause
    return (val[a] > val[b] or val[a] > val[c]) if op == '>' else (val[a] < val[b] or val[a] < val[c])

def slots(i): return tuple(range(3+4*i,7+4*i))
def single(a,op,b): return (a,op,b,b)
def base(i):
    l,n,h,j=slots(i)
    return [single(l,'<',2),single(n,'<',2),(0,'<',l,n),(1,'>',l,n),
            single(h,'>',0),single(j,'>',0),(1,'<',h,j),(2,'>',h,j),
            single(l,'<',h),single(n,'<',j)]
def encode(lits):
    (a,p),(b,q),(c,r)=lits
    return (slots(a)[2 if p else 3],'>',slots(b)[1 if q else 0],slots(c)[1 if r else 0])
def lift(bits):
    return (1,2,3)+tuple(x for b in bits for x in (1+b,2-b,2+b,3-b))
counts={}
valid=[]
for a in product(range(1,4),repeat=4):
    if all(holds(c,(1,2,3)+a) for c in base(0)): valid.append(a)
assert set(valid)=={(1,2,2,3),(2,1,3,2)}
counts['variable gadget assignments']=81
for b in product((0,1),repeat=3):
    for signs in product((False,True),repeat=3):
        for ix in product(range(3),repeat=3):
            lits=tuple(zip(ix,signs))
            assert holds(encode(lits),lift(b)) == any(bool(b[i])==p for i,p in lits)
counts['clause lift controls']=8*8*27
n=4; pairs=[(i,j) for i in range(n) for j in range(i+1,n)]
cnt=0
for mask in range(1<<len(pairs)):
    edges=[e for k,e in enumerate(pairs) if (mask>>k)&1]
    for i,j in product(range(n),repeat=2):
        reach={i}
        while True:
            new=reach|{v for u,v in edges+[(v,u) for u,v in edges] if u in reach}
            if new==reach: break
            reach=new
        sat=any(x[i] and not x[j] and all(x[u]==x[v] for u,v in edges) for x in product((0,1),repeat=n))
        assert sat==(j not in reach);cnt+=1
counts['connectivity pin controls']=cnt
n=4;r=2;cnt=0
for pi in permutations(range(n)):
    for k in range(1,n+1):
        for i in range(k):
            for bit in range(r):
                sat=False
                for z in product((0,1),repeat=2*n+r):
                    if not z[i] or z[2*n+bit]:continue
                    if any(z[u]!=z[n+pi[u]] for u in range(k)):continue
                    if any(z[n+j] and not z[2*n+b] for j in range(n) for b in range(r) if j>>b&1):continue
                    sat=True;break
                assert sat==(not bool(pi[i]>>bit&1))
                cnt+=1
counts['permutation bit-query controls']=cnt
for n in range(2,9):
    for k in range(n+1):
        assert len(set(p[:k] for p in permutations(range(n))))==factorial(n)//factorial(n-k)
counts['prefix counting controls']=sum(n+1 for n in range(2,9))
print(counts,'total=',sum(counts.values()),'failures=0')
