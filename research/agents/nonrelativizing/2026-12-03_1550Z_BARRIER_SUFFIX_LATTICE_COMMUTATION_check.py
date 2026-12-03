from itertools import product, permutations
from random import Random
BAD=(6,9)

def closure(s):
    s=set(s)|{0,15}
    while True:
        t=s|{a&b for a in s for b in s}|{a|b for a in s for b in s}
        if t==s:return s
        s=t

def obstruction(s,t):
    return all(any(a>>i&1 and not(a>>j&1) for a in s)
               for i in range(4) if t>>i&1 for j in range(4) if not(t>>j&1))

def val(mask):
    a,b,c,d=[mask>>i&1 for i in range(4)]
    return (a&b)|(c&d),(a|c)&(b|d)

families=0
for u in range(1,1<<16):
    s=[i for i in range(16) if u>>i&1]; cl=closure(s)
    for t in BAD:assert (t in cl)==obstruction(s,t)
    families+=1
for t in range(16):assert (val(t)[0]!=val(t)[1])==(t in BAD)
assert all(val(t)[0]==val(t)[1] for t in [1,8]) and val(1|8)==(0,1)

def slices(f,m,x,y):
    rest=[i for i in range(m) if i not in (x,y)]
    out=[]
    for z in range(1<<len(rest)):
        base=sum(((z>>j)&1)<<i for j,i in enumerate(rest))
        out.append(sum(((f>>(base|(a<<x)|(b<<y)))&1)<<(2*a+b) for a,b in product(range(2),repeat=2)))
    return out

def truth(f,order,q,base=0):
    if not order:return f>>base&1
    i=order[0]; l=truth(f,order[1:],q,base); r=truth(f,order[1:],q,base|(1<<i))
    return (l|r) if q[i] else (l&r)

def edges(f,m,q):
    return [(i,j) for i in range(m) for j in range(i+1,m) if q[i]!=q[j]
            and any(obstruction(slices(f,m,i,j),t) for t in BAD)]

def check(f,m,q):
    ed=edges(f,m,q); root=truth(f,tuple(range(m)),q); n=0
    for o in permutations(range(m)):
        pos={v:i for i,v in enumerate(o)}
        if all(pos[i]<pos[j] for i,j in ed):
            assert truth(f,o,q)==root
            n+=1
    return n
count=0
for f in range(256):
    for q in product(range(2),repeat=3):count+=check(f,3,q)
rng=Random(328)
for _ in range(250):count+=check(rng.randrange(1<<32),5,tuple(rng.randrange(2) for i in range(5)))
print('nonempty slice families',families,'membership comparisons',2*families,'matrix checks',16,'permutation truth comparisons',count,'discrepancies 0')
