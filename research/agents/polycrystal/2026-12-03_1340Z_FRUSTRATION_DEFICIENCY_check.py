"""FDS-1 finite exact checks. No external SAT solver. Python 3 stdlib."""
from itertools import product, combinations
from random import Random

def matching(F):
    owner={}
    def aug(i,seen):
        for x in sorted({abs(l) for l in F[i]}):
            if x in seen: continue
            seen.add(x)
            if x not in owner or aug(owner[x],seen):
                owner[x]=i; return True
        return False
    for i in range(len(F)): aug(i,set())
    return owner

def deficiency(F): return len(F)-len(matching(F))
def energy(F,a,w=None):
    return sum((1 if w is None else w[i]) for i,C in enumerate(F) if not any(a[abs(l)]==(l>0) for l in C))
def assignments(n):
    for b in product((False,True),repeat=n): yield dict(enumerate(b,1))
def exact(F,n,w=None): return min(energy(F,a,w) for a in assignments(n))
def minimal_unsat(F,n):
    J=list(range(len(F)))
    for i in J[:]:
        K=[j for j in J if j!=i]
        if exact([F[j] for j in K],n)>0: J=K
    return J

def chain(L,sat=False):
    F=[]; blocks=[]; units=[]; n=L
    def fresh():
        nonlocal n
        n+=1; return n
    def unit(l):
        a,b,c=fresh(),fresh(),fresh(); ids=list(range(len(F),len(F)+4))
        F.extend([(l,a,b),(l,a,-b),(l,-a,c),(l,-a,-c)])
        units.append((abs(l),a,ids))
    start=len(F);unit(1);blocks.append((tuple(range(start,len(F))),[1],None))
    for i in range(1,L):
        start=len(F);z=fresh();F.append((-i,i+1,z));unit(-z)
        blocks.append((tuple(range(start,len(F))),[i,i+1],i))
    start=len(F);unit(L if sat else -L);blocks.append((tuple(range(start,len(F))),[L],None))
    return F,n,blocks,units

def lift(F,n,blocks,drop=None,sat=False):
    L=len(blocks)-1
    if sat: a={i:True for i in range(1,L+1)}
    else:
        k=next(j for j,(ids,_,_) in enumerate(blocks) if drop in ids)
        a={i:i<=k for i in range(1,L+1)}
    for ids,pins,_ in blocks:
        free=sorted({abs(l) for j in ids for l in F[j]}-set(pins))
        for b in product((False,True),repeat=len(free)):
            a.update(zip(free,b))
            if all(j==drop or any(a[abs(l)]==(l>0) for l in F[j]) for j in ids): break
        else: raise AssertionError('local lifting failed')
    assert len(a)==n
    assert energy(F,a)==(0 if sat else 1)
    return a

def check():
    rng=Random(7281); counts={'random':0,'d1_unsat':0,'weighted':0,'saturation':0,'threshold':0,'gadget':0,'deletion_witness':0,'sat_companion':0,'K33_blocks':0}
    for a,b,c in product((0,1),repeat=3):
        p=lambda u:int(a==b==u);q=lambda u:int((1-u)==c==0)
        for w1,w2 in product(range(4),repeat=2):
            assert min(w1*p(u)+w2*q(u) for u in (0,1))==min(w1,w2)*(1-a)*(1-b)*(1-c);counts['gadget']+=1
    for _ in range(1200):
        n=rng.randint(1,5);m=rng.randint(1,10);F=[]
        for j in range(m):
            F.append(tuple(x*rng.choice((-1,1)) for x in rng.sample(range(1,n+1),rng.randint(1,min(3,n)))))
        d=deficiency(F);e=exact(F,n);assert e<=d;counts['random']+=1
        w=[rng.randint(1,15) for _ in F];ew=exact(F,n,w)
        levels=sorted(set(w));last=0;B=0
        for t in levels:
            G=[C for C,v in zip(F,w) if v>=t];B+=(t-last)*exact(G,n);last=t
        assert B<=ew;counts['threshold']+=1
        if e:
            J=minimal_unsat(F,n);G=[F[j] for j in J]
            if d==1: counts['d1_unsat']+=1;assert deficiency(G)==1
            if deficiency(G)==d:
                U={abs(l) for C in G for l in C};outside=[tuple(l for l in C if abs(l) not in U) for i,C in enumerate(F) if i not in J]
                assert deficiency(outside)==0
                assert ew==min(w[j] for j in J);assert B==ew
                counts['saturation']+=1;counts['weighted']+=1
    for L in (2,4,8,16,32,64,128,256):
        F,n,blocks,units=chain(L);assert (len(F),n)==(5*L+3,5*L+2)
        assert len(matching(F))==n
        # K3,3 left = common gauge, unit root, unit first aux; right = three private clause auxiliaries.
        seen=set()
        for root,a,ids in units:
            assert not ({root,a}&seen);seen|={root,a}
            assert all({root,a}<={abs(l) for l in F[j]} for j in ids[:3]);counts['K33_blocks']+=1
        if L<=64:
            for j in range(len(F)):lift(F,n,blocks,j);counts['deletion_witness']+=1
        G,nn,bb,_=chain(L,True);lift(G,nn,bb,sat=True);counts['sat_companion']+=1
        assert [tuple(map(abs,C)) for C in F]==[tuple(map(abs,C)) for C in G]
        print('L',L,'n',n,'m',len(F),'d',1,'genus floor',L+1)
    print(counts)
if __name__=='__main__':check()
