# DSO-1 checker: every restriction G of binary 3-SAT F_w (m=2^w-1 clauses,
# each literal = w-bit id + sign bit, n=3m(w+1)) with G not identically 0 is
# constant 1 on the subcube obtained by fixing only the free bits of one
# witness slot per clause (<= w+1 bits per clause, <= n/3 bits total).
import itertools, random
random.seed(202612202231)
def lits(x, w, m):
    out=[]; s=w+1
    for c in range(m):
        cl=[]
        for j in range(3):
            b=x[(3*c+j)*s:(3*c+j+1)*s]
            vid=sum(b[k]<<k for k in range(w)); cl.append((vid,b[w]))
        out.append(cl)
    return out
def sat(x,w,m):
    cls=lits(x,w,m); V=2**w
    for a in range(2**V):
        if all(any(((a>>v)&1)^sg for v,sg in cl) for cl in cls): return a
    return None
tot=0; bad=0; pts=0; maxratio=0
for w in (2,3):
    m=2**w-1; n=3*m*(w+1); s=w+1
    for t in range(300 if w==2 else 60):
        p=random.random()
        fixed={i:random.randint(0,1) for i in range(n) if random.random()<p}
        free=[i for i in range(n) if i not in fixed]
        # find a 1-input y of G
        y=None
        for _ in range(200):
            x=[fixed.get(i,random.randint(0,1)) for i in range(n)]
            a=sat(x,w,m)
            if a is not None: y=x; break
        if y is None: continue
        cls=lits(y,w,m); wit=set()
        for c,cl in enumerate(cls):
            j=next(j for j,(v,sg) in enumerate(cl) if ((a>>v)&1)^sg)
            wit.update(range((3*c+j)*s,(3*c+j+1)*s))
        sub=[i for i in free if i not in wit]   # remaining free coordinates
        fixcost=len(free)-len(sub); tot+=1
        assert fixcost<=m*(w+1)
        samples = itertools.product([0,1],repeat=len(sub)) if len(sub)<=10 else \
                  (tuple(random.randint(0,1) for _ in sub) for _ in range(150))
        for z in samples:
            x=list(y)
            for i,b in zip(sub,z): x[i]=b
            pts+=1
            if sat(x,w,m) is None: bad+=1
print("restrictions",tot,"points",pts,"discrepancies",bad)
