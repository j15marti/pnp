from itertools import product
from random import Random

def win(q, f):
    a=list(f)
    for t in reversed(q):
        a=[(a[i] or a[i+1]) if t=='E' else (a[i] and a[i+1]) for i in range(0,len(a),2)]
    return bool(a[0])

def flow(q,w):
    levels=[list(w)]
    for _ in q: levels.append([sum(levels[-1][i:i+2]) for i in range(0,len(levels[-1]),2)])
    levels.reverse()
    if levels[0][0] != 2**q.count('A'): return False
    return all(levels[j+1][2*i]==levels[j+1][2*i+1] for j,t in enumerate(q) if t=='A' for i in range(2**j))

def strategy(q,f):
    if not q: return [1] if f[0] else None
    mid=len(f)//2
    a,b=strategy(q[1:],f[:mid]),strategy(q[1:],f[mid:])
    if q[0]=='A': return a+b if a is not None and b is not None else None
    return a+[0]*mid if a is not None else ([0]*mid+b if b is not None else None)

def count(n,rows):
    piv={}
    for mask,b in rows:
        while mask:
            p=mask.bit_length()-1
            if p not in piv:
                piv[p]=(mask,b);break
            m,c=piv[p];mask^=m;b^=c
        else:
            if b: return 0
    return 1<<(n-len(piv))

def eval_bank(bank,x):
    return sum(a for a,rows in bank if all((x&m).bit_count()%2==b for m,b in rows))

def gram(n,bank):
    return sum(a*b*count(n,r+s) for a,r in bank for b,s in bank)

checks=accepted=negative=0
for q in map(''.join,product('EA',repeat=2)):
    for w in product(range(-2,5),repeat=4):
        if not flow(q,w): continue
        for f in product((0,1),repeat=4):
            checks+=1
            if any(a and not b for a,b in zip(w,f)): continue
            accepted+=1;negative+=any(a<0 for a in w)
            assert win(q,f)
completeness=0
for q in map(''.join,product('EA',repeat=3)):
    for f in product((0,1),repeat=8):
        w=strategy(q,f);assert (w is not None)==win(q,f)
        if w is not None: assert flow(q,w) and all(not a or b for a,b in zip(w,f))
        completeness+=1
rng=Random(20261202)
for _ in range(1000):
    n=rng.randrange(1,8)
    bank=[(rng.randrange(-5,6),[(rng.randrange(1<<n),rng.randrange(2)) for _ in range(rng.randrange(5))]) for _ in range(rng.randrange(1,9))]
    assert gram(n,bank)==sum(eval_bank(bank,x)**2 for x in range(1<<n))
assert not win('EA',(1,0,0,1)) and not flow('EA',(1,0,0,1))
print(dict(signed_support_comparisons=checks,accepted=accepted,accepted_with_negative_mass=negative,completeness=completeness,gram=1000,falsifier=1))
