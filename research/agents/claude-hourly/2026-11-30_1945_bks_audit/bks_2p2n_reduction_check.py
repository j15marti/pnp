import random, itertools
from pysat.solvers import Glucose3
import random, itertools
def enf(l0,l1,l2,fresh):
    a,b,c=fresh(),fresh(),fresh()
    return [(l0,-a,b),(l1,-b,c),(l2,a,-c),(a,b,c),(-a,-b,-c)]
def reduce(nae,nv):
    nae=[list(c) for c in nae]
    while True:
        occ={}
        for c in nae:
            for l in c: occ[abs(l)]=occ.get(abs(l),0)+1
        one=[v for v,t in occ.items() if t==1]
        if not one: break
        v=one[0]; nae=[c for c in nae if v not in map(abs,c)]
    if len(nae)%2:   # disjoint copy
        sh=max(abs(l) for c in nae for l in c) if nae else 0
        nae=nae+[[(abs(l)+sh)*(1 if l>0 else -1) for l in c] for c in nae]
    cnt=[0]
    def fresh(): cnt[0]+=1; return cnt[0]
    occs={}; cls=[]
    for c in nae:
        nc=[]
        for l in c:
            x=fresh(); occs.setdefault(abs(l),[]).append(x); nc.append(x if l>0 else -x)
        cls.append(tuple(nc)); cls.append(tuple(-l for l in nc))
    edges=[]
    for v,xs in occs.items():
        t=len(xs); assert t>=2
        for i in range(t): edges.append((xs[i],xs[(i+1)%t]))
    assert len(edges)%2==0
    for i in range(0,len(edges),2):
        z=fresh(); y=fresh()
        cls+=enf(-z,y,y,fresh)+enf(-z,-y,-y,fresh)
        for (p,q) in edges[i:i+2]: cls.append((-p,q,z))
    return cls,cnt[0]
def check(cls,n):
    pos=[0]*(n+1);neg=[0]*(n+1)
    for c in cls:
        assert len(set(map(abs,c)))==3
        for l in c: (pos if l>0 else neg)[abs(l)]+=1
    assert all(pos[v]==2 and neg[v]==2 for v in range(1,n+1)),[ (v,pos[v],neg[v]) for v in range(1,n+1) if (pos[v],neg[v])!=(2,2)][:3]
    assert len(set(tuple(sorted(c)) for c in cls))==len(cls)
    assert 3*len(cls)==4*n
def satnae(nae,nv):
    for bits in itertools.product([0,1],repeat=nv):
        if all(len({(bits[abs(l)-1]==1)==(l>0) for l in c})==2 for c in nae): return True
    return False
def satcnf(cls):
    s=Glucose3(bootstrap_with=[list(c) for c in cls]); r=s.solve(); s.delete(); return r
random.seed(1); tot=0;sat=0
for it in range(600):
    nv=random.randint(3,7); m=random.randint(1,12)
    nae=[tuple(random.choice([1,-1])*v for v in random.sample(range(1,nv+1),3)) for _ in range(m)]
    cls,n=reduce(nae,nv)
    if cls:
        check(cls,n)
    a=satnae(nae,nv); b=satcnf(cls) if cls else True
    # nae after dropping: equisat
    assert a==b,(nae,a,b)
    tot+=1; sat+=a
print("ok",tot,"sat",sat)
