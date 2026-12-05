from itertools import combinations
from random import Random
from fractions import Fraction

rng=Random(20261204)
def span(vectors):
    out={0}
    for v in vectors: out |= {x^v for x in out}
    return out
def basis(S):
    out=[]; sub={0}
    for v in sorted(S):
        if v not in sub: out.append(v); sub |= {x^v for x in sub}
    return out
def val(x,v): return (x&v).bit_count()%2
def coord(x,bs): return tuple(val(x,v) for v in bs)
def feasible(xs, table): return coord(xs,table[0]) in table[1]

def audit(d,factors):
    E=[span(b) for b,_ in factors]; m=len(E)
    U=[span(v for s in E[:i] for v in s) for i in range(m+1)]
    V=[span(v for s in E[i:] for v in s) for i in range(m+1)]
    B=[u&v for u,v in zip(U,V)]; states=[basis(s) for s in B]
    M={()}; checks=0
    for i,(eb,table) in enumerate(factors):
        old,new=states[i:i+2]; W=span(old+new); Q=E[i]&W; qb=basis(Q)
        # project local table onto Q, using all ambient reps only for tiny reference
        L={coord(x,qb) for x in range(1<<d) if coord(x,eb) in table}
        # enumerate functionals on B_old+B_new, represented by ambient reps
        newM=set(); seen=set()
        wb=basis(W)
        for x in range(1<<d):
            w=coord(x,wb)
            if w in seen:continue
            seen.add(w)
            if coord(x,old) in M and coord(x,qb) in L: newM.add(coord(x,new))
        assert len(seen)==1<<len(wb)
        expect={coord(x,new) for x in range(1<<d) if all(feasible(x,f) for f in factors[:i+1])}
        assert newM==expect
        M=newM; checks+=1
    assert bool(M)==any(all(feasible(x,f) for f in factors) for x in range(1<<d))
    return checks

steps=0
for _ in range(1800):
    d=rng.randrange(1,8); fs=[]
    for i in range(rng.randrange(1,8)):
        bs=basis(span(rng.randrange(1<<d) for _ in range(rng.randrange(0,5))))
        rows={coord(x,bs) for x in range(1<<d)}
        fs.append((bs,{r for r in rows if rng.randrange(2)}))
    steps+=audit(d,fs)
# Four width-three clauses, each forbidding the given pattern on all but one coordinate.
subs=[tuple(j for j in range(4) if j!=i) for i in range(4)]
ps=(3,5,5,6)
S={x for x in range(16) if all(sum(((x>>j)&1)<<k for k,j in enumerate(s))!=p for p,s in zip(ps,subs))}
assert {0,1,2,4,8}<=S
assert all({x^v for x in S}!=S for v in range(1,16))
assert all(len({(p>>s.index(j))&1 for p,s in zip(ps,subs) if j in s})==2 for j in range(4))
# All balanced cuts on a 4x4 torus plus randomized balanced cuts on larger tori.
cuts=0; mincut=100
for L in [4,6,10,16]:
    vs=list(range(L*L)); edges=[(r*L+c,r*L+(c+1)%L) for r in range(L) for c in range(L)]+[(r*L+c,((r+1)%L)*L+c) for r in range(L) for c in range(L)]
    it=combinations(vs,len(vs)//2) if L==4 else (rng.sample(vs,len(vs)//2) for _ in range(300))
    for chosen in it:
        A=set(chosen); b=sum((x in A)!=(y in A) for x,y in edges)
        assert 2*b>=L
        if L==4:mincut=min(mincut,b)
        cuts+=1
c=Fraction(6,5);d=Fraction(1,2)
assert ((c+2)/(c*c)-c)/2-d==Fraction(1,90)
print(f'1800 systems; {steps} prefix equivalence checks; {cuts} balanced cuts; 4x4 minimum cut {mincut}; local feasible masks {sorted(S)}; zero failures')
# Clause-level cuts: each vertex has four port variables and four clauses.
clause_cuts=0; extchecks=0
for L in [4,6,10,16]:
    def v(r,c):return (r%L)*L+c%L
    ports=[]
    for r in range(L):
        for c in range(L):
            a=v(r,c)
            ports.append((2*a,2*v(r,c-1),2*a+1,2*v(r-1,c)+1))
    scopes=[{p[j] for j in s} for p in ports for s in subs]
    for _ in range(300):
        cnt=rng.randrange((len(scopes)+2)//3,2*len(scopes)//3+1)
        ids=set(rng.sample(range(len(scopes)),cnt)); A=set(); B=set()
        for i,sc in enumerate(scopes): (A if i in ids else B).update(sc)
        assert 16*len(A&B)>=L
        clause_cuts+=1
    for p in ports:
        for local in S:
            active={p[j] for j in range(4) if local>>j&1}
            assert all(sum((e in active)<<j for j,e in enumerate(q)) in S for q in ports)
            extchecks+=1
print(f'{clause_cuts} clause-level cuts; {extchecks} global local-pattern extensions; zero failures')
