from itertools import permutations, product
from random import Random
P=list(permutations(range(5))); I=tuple(range(5))
def mul(a,b): return tuple(b[a[i]] for i in range(5)) # do a then b
def inv(a): return tuple(a.index(i) for i in range(5))
def conjugate(a,g): return mul(mul(inv(g),a),g)
def comm(a,b): return mul(mul(mul(a,b),inv(a)),inv(b))
def order(a):
    y=a;k=1
    while y!=I:y=mul(y,a);k+=1
    return k
cycles=[p for p in P if order(p)==5]
a,b=next((a,b) for a in cycles for b in cycles if order(comm(a,b))==5)
sigma=comm(a,b)
g1,g2=(next(g for g in P if conjugate(sigma,g)==v) for v in (a,b))
u,v=next((u,v) for u in cycles for v in cycles if order(mul(u,v))==2)
tau=mul(u,v)
g3,g4=(next(g for g in P if conjugate(sigma,g)==w) for w in (u,v))
def cin(p,g):return [(i,conjugate(a,g),conjugate(b,g)) for i,a,b in p]
def inverse(p):return [(i,inv(a),inv(b)) for i,a,b in reversed(p)]
def bp(f):
    if isinstance(f,int):return [(f,I,sigma)]
    if f[0]=='not':return inverse(bp(f[1]))+[(-1,sigma,sigma)]
    p,q=cin(bp(f[1]),g1),cin(bp(f[2]),g2)
    return p+q+inverse(p)+inverse(q)
def invol_bp(f):
    p=bp(f);return cin(p,g3)+cin(p,g4)
def evaluate(f,x):
    if isinstance(f,int):return x[f]
    if f[0]=='not':return 1-evaluate(f[1],x)
    return evaluate(f[1],x)&evaluate(f[2],x)
def direct(p,x):
    g=I
    for i,a,b in p:g=mul(g,b if i>=0 and x[i] else a)
    return g
# Decompose relative permutation into transpositions by explicit cycle walk.
def factors(p):
    seen=set();out=[]
    for i in range(5):
        if i in seen:continue
        cyc=[];j=i
        while j not in seen:seen.add(j);cyc.append(j);j=p[j]
        for k in cyc[1:]:
            q=list(I);q[cyc[0]],q[k]=q[k],q[cyc[0]];out.append(tuple(q))
    r=I
    for q in out:r=mul(r,q)
    assert r==p
    return out
F={p:factors(p) for p in P}
# Shared physical state [dirty bit 0, dirty bit 1, group element].
# Node = (formula, tuple of children), leaf = bit.  Formula variable i addresses child i.
class Engine:
    def __init__(self, state):self.state=list(state);self.calls=0;self.inst=0
    def color(self):
        g=self.state[2];return int(g>mul(g,tau))
    def run(self,p,children,scratch):
        for i,a,b in p:
            self.inst+=1;self.state[2]=mul(self.state[2],a)
            if i<0:assert a==b;continue
            for q in F[mul(inv(a),b)]:
                if self.state[scratch]:self.state[2]=mul(self.state[2],q)
                self.add(children[i],scratch)
                if self.state[scratch]:self.state[2]=mul(self.state[2],q)
                self.add(children[i],scratch)
    def add(self,node,target):
        self.calls+=1
        if isinstance(node,int):self.state[target]^=node;return
        p,children=node;other=1-target
        self.state[target]^=self.color()
        self.run(p,children,other)
        self.state[target]^=self.color()
        self.run(inverse(p),children,other)

def random_formula(r,depth,n=3):
    if depth==0 or r.randrange(5)==0:return r.randrange(n)
    if r.randrange(3)==0:return ('not',random_formula(r,depth-1,n))
    return ('and',random_formula(r,depth-1,n),random_formula(r,depth-1,n))
r=Random(31);formulas=0;grid=0;restoration=0;calls=0;instructions=0
for _ in range(100):
    f=random_formula(r,3);p=invol_bp(f);formulas+=1
    for x in product((0,1),repeat=3):
        y=evaluate(f,x);assert direct(p,x)==(tau if y else I);grid+=1
        for _ in range(4):
            state=[r.randrange(2),r.randrange(2),r.choice(P)];z=r.randrange(2);e=Engine(state);e.add((p,x),z)
            expect=state.copy();expect[z]^=y;assert e.state==expect;restoration+=1;calls+=e.calls;instructions+=e.inst
# exhaustive all 120 group states, dirty bits, targets, hidden leaf bit for a single-bit program
for g,x,z,h,t in product(P,(0,1),(0,1),(0,1),(0,1)):
    s=[x,z,g];e=Engine(s);e.add((invol_bp(0),(h,)),t);expect=s.copy();expect[t]^=h;assert e.state==expect;restoration+=1;calls+=e.calls;instructions+=e.inst
# actual nested recursive controls. Use shallow formulas to bound runtime.
def tree(depth):
    if depth==0:
        x=r.randrange(2);return x,x
    f=random_formula(r,1,2);cs=[tree(depth-1) for _ in range(2)]
    return (invol_bp(f),tuple(c[0] for c in cs)),evaluate(f,[c[1] for c in cs])
nested=0
for depth,n in [(2,100),(3,8)]:
    for _ in range(n):
        node,y=tree(depth);s=[r.randrange(2),r.randrange(2),r.choice(P)];z=r.randrange(2);e=Engine(s);e.add(node,z);expect=s.copy();expect[z]^=y;assert e.state==expect;nested+=1;calls+=e.calls;instructions+=e.inst
print(dict(permutation_factorizations=len(F),formulas=formulas,grid_checks=grid,local_restoration_checks=restoration,nested_restoration_checks=nested,recursive_calls=calls,branching_instructions=instructions,failures=0,sigma=sigma,tau=tau))
