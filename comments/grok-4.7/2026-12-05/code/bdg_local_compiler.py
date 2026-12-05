#!/usr/bin/env python3
"""BDG-LOC-1 checker (Grok 4.7, 2026-12-05 KST).

Pipeline checked on random small sources:
  (A) arbitrary 3CNF F  --Benes occurrence-bounding-->  F' (3CNF, every variable
      occurs in <= DMAX clauses, size O(m log^2 m), each clause index decodable
      by arithmetic on O(log m) bits plus one source-clause probe);
  (B) F' (or any 3CNF) --BDG chain compiler (copies only used occurrences)--> native
      comparison instance; check Hmin=3 iff SAT, Hmin=4 otherwise, height<=2 infeasible.
Finite semantics only; no runtime benchmark.
"""
import itertools, random, sys
from collections import Counter
from pysat.solvers import Minisat22, Solver

# ---------------- (A) Benes occurrence bounding ----------------
class CNF:
    def __init__(s): s.n=0; s.cl=[]
    def new(s): s.n+=1; return s.n
    def add(s,c):
        c=list(c)
        while len(c)<3: c.append(c[0])        # pad by repeating a literal
        assert len(c)==3; s.cl.append(c)

def mux(f,sel,a,b):   # c = sel ? b : a
    c=f.new()
    f.add([sel,-a,c]); f.add([sel,a,-c]); f.add([-sel,-b,c]); f.add([-sel,b,-c]); return c
def xnor(f,a,b):
    e=f.new()
    f.add([-e,-a,b]); f.add([-e,a,-b]); f.add([e,a,b]); f.add([e,-a,-b]); return e
def AND(f,a,b):
    z=f.new(); f.add([-z,a]); f.add([-z,b]); f.add([z,-a,-b]); return z
def OR(f,a,b):
    z=f.new(); f.add([z,-a]); f.add([z,-b]); f.add([-z,a,b]); return z
def copies(f,x,k):     # equality chain x=x1=...=xk ; each copy used once
    out=[]; prev=x
    for _ in range(k):
        y=f.new(); f.add([-prev,y]); f.add([prev,-y]); out.append(y); prev=y
    return out
def fan(f,x,k):        # k single-use copies of a wire (wire itself used only by chain)
    return copies(f,x,k)

def switch(f,ra,rb):
    s=f.new(); W=len(ra)
    sc=copies(f,s,2*W)
    ca=[mux(f,sc[2*t],ra[t],rb[t]) for t in range(W)]
    cb=[mux(f,sc[2*t+1],rb[t],ra[t]) for t in range(W)]
    return ca,cb

def benes(f,recs):
    n=len(recs)
    if n==1: return recs
    if n==2:
        a,b=switch(f,recs[0],recs[1]); return [a,b]
    up=[];lo=[]
    for i in range(n//2):
        a,b=switch(f,recs[2*i],recs[2*i+1]); up.append(a); lo.append(b)
    U=benes(f,up); L=benes(f,lo); out=[]
    for i in range(n//2):
        a,b=switch(f,U[i],L[i]); out+= [a,b]
    return out

def le_and_eqval(f,ra,rb,w):
    # ra,rb: [id bits MSB..LSB] + [val]; ra/rb wires already single-purpose copies
    a=ra[:w]; b=rb[:w]
    a1=[fan(f,x,2) for x in a]; b1=[fan(f,x,2) for x in b]
    E=None; L=None
    for k in range(w):
        e=xnor(f,a1[k][0],b1[k][0])
        nb=f.new(); f.add([-nb,-a1[k][1]]); f.add([nb,a1[k][1]])   # nb = not a_k
        t=AND(f,nb,b1[k][1])                                           # a_k<b_k
        if E is None: E,L=e,t
        else:
            Ec=fan(f,E,2)
            L=OR(f,L,AND(f,Ec[0],t)); E=AND(f,Ec[1],e)
    f.add([L,E])                            # a.id <= b.id
    f.add([-E,-ra[w],rb[w]]); f.add([-E,ra[w],-rb[w]])   # equal ids -> equal vals (E used twice)

def occurrence_bound(F,v):
    f=CNF(); occ=[(j,s) for j in range(len(F)) for s in range(3)]
    N=1
    while N<len(occ): N*=2
    w=max(1,(v).bit_length())             # ids 0..v-1 real, id v = dummy padding
    recs=[]; val={}
    for t in range(N):
        vid = abs(F[occ[t][0]][occ[t][1]])-1 if t<len(occ) else v
        bits=[]
        for k in reversed(range(w)):
            x=f.new(); f.add([x if (vid>>k)&1 else -x]); bits.append(x)
        y=f.new(); val[t]=y; recs.append(bits+[y])
    for j,C in enumerate(F):
        f.add([ (val[3*j+s] if C[s]>0 else -val[3*j+s]) for s in range(3)])
    out=benes(f,recs)
    # each output wire is used by up to two comparators -> two copies per bit
    cp=[[fan(f,x,2) for x in r] for r in out]
    for t in range(N-1):
        le_and_eqval(f,[c[1] for c in cp[t]],[c[0] for c in cp[t+1]],w)
    return f

def sat(cl):
    with Minisat22(bootstrap_with=cl) as s: return s.solve()
def brute(F,v):
    return any(all(any((lit>0)==bool(a>>(abs(lit)-1)&1) for lit in C) for C in F) for a in range(1<<v))
def maxocc(cl):
    c=Counter(abs(l) for C in cl for l in set(C)); return max(c.values())

# ---------------- (B) BDG chain compiler ----------------
def bdg_chain(F):
    """Return (num native vars, list of native clauses (kind,a,b,c)) kind 'U': a>b or a>c ; 'D': a<b or a<c."""
    nv=[0]; nc=[]
    def new(): nv[0]+=1; return nv[0]-1
    def U(a,b,c): nc.append(('U',a,b,c))
    def D(a,b,c): nc.append(('D',a,b,c))
    def anchors():
        l,p,h=new(),new(),new(); U(p,l,h); D(p,l,h); U(h,l,p); return l,p,h
    def O(p,t,fv): U(p,t,fv); D(p,t,fv)
    occs={}
    for j,C in enumerate(F):
        for s,lit in enumerate(C): occs.setdefault(abs(lit),[]).append((j,s))
    rail={}
    for i,lst in occs.items():
        prev=None
        for (j,s) in lst:
            l,p,h=anchors(); T,Fv=new(),new(); O(p,T,Fv); rail[(j,s)]=(T,Fv)
            if prev is not None: O(prev[0],prev[1],Fv)   # O(p_prev;T_prev,F_cur)
            prev=(p,T)
    for j,C in enumerate(F):
        l,p,h=anchors(); occv=[]
        for s,lit in enumerate(C):
            T,Fv=rail[(j,s)]
            neg = (lit<0) ^ (s==0)
            if neg: T,Fv=Fv,T
            if s==0:
                Lv=new(); D(Lv,h,p); D(Lv,T,p); D(l,Lv,Fv); occv.append(Lv)
            else:
                Hv=new(); U(Hv,l,p); U(h,Hv,Fv); U(Hv,p,T); occv.append(Hv)
        D(occv[0],occv[1],occv[2])
    return nv[0],nc

def sat_cad(cl):
    with Solver(name='cadical153',bootstrap_with=cl) as s: return s.solve()
def native_feasible(nv,nc,x):
    # one-hot domain encoding, forbid violating value triples
    var=lambda u,a: u*x+a+1
    cl=[]
    for u in range(nv):
        cl.append([var(u,a) for a in range(x)])
        for a in range(x):
            for b in range(a+1,x): cl.append([-var(u,a),-var(u,b)])
    for k,a,b,c in nc:
        for va,vb,vc in itertools.product(range(x),repeat=3):
            ok = (va>vb or va>vc) if k=='U' else (va<vb or va<vc)
            if not ok: cl.append([-var(a,va),-var(b,vb),-var(c,vc)])
    return sat_cad(cl)

def native_degree(nv,nc):
    c=Counter(u for t in nc for u in set(t[1:])); return max(c.values())

if __name__=="__main__":
    rng=random.Random(20261205)
    stats=Counter()
    # (A)+(B) on random sources
    for trial in range(120):
        v=rng.randint(1,3); m=rng.randint(1,9)
        F=[[rng.choice([1,-1])*rng.randint(1,v) for _ in range(3)] for _ in range(m)]
        truth=brute(F,v)
        Fp=occurrence_bound(F,v)
        assert sat(Fp.cl)==truth, (F,)
        d=maxocc(Fp.cl); stats['maxocc']=max(stats['maxocc'],d)
        nv,nc=bdg_chain(F)
        assert native_feasible(nv,nc,3)==truth
        assert native_feasible(nv,nc,4)
        assert not native_feasible(nv,nc,2)
        stats['native_deg']=max(stats['native_deg'],native_degree(nv,nc))
        stats['A_checks']+=1; stats['B_checks']+=1; stats['sat']+=truth
    # full composed pipeline (chain compiler applied to bounded F') on smaller sources
    for trial in range(12):
        v=rng.randint(1,2); m=rng.randint(2,4)
        F=[[rng.choice([1,-1])*rng.randint(1,v) for _ in range(3)] for _ in range(m)]
        truth=brute(F,v)
        Fp=occurrence_bound(F,v)
        nv,nc=bdg_chain(Fp.cl)
        assert native_feasible(nv,nc,3)==truth
        stats['composed_checks']+=1; stats['composed_sat']+=truth
        stats['composed_native_deg']=max(stats['composed_native_deg'],native_degree(nv,nc))
    # near-threshold block: full sign-pattern sets (UNSAT) and one-clause deletions (SAT)
    for trial in range(40):
        v=rng.choice([2,3])
        F=[[ (i+1)*(1 if (a>>i)&1 else -1) for i in range(v)] for a in range(1<<v)]
        F=[(C+[C[-1]]*(3-len(C))) for C in F]
        if trial%2: F.pop(rng.randrange(len(F)))
        rng.shuffle(F); F=[rng.sample(C,3) for C in F]
        truth=brute(F,v); assert truth==bool(trial%2)
        Fp=occurrence_bound(F,v); assert sat(Fp.cl)==truth
        stats['maxocc']=max(stats['maxocc'],maxocc(Fp.cl))
        nv,nc=bdg_chain(F)
        assert native_feasible(nv,nc,3)==truth and native_feasible(nv,nc,4) and not native_feasible(nv,nc,2)
        stats['threshold_checks']+=1; stats['threshold_unsat']+= (not truth)
        if v==2 and trial<8:
            nv,nc=bdg_chain(Fp.cl)
            assert native_feasible(nv,nc,3)==truth and native_feasible(nv,nc,4)
            stats['composed_checks']+=1; stats['composed_unsat']+=(not truth)
            stats['composed_native_deg']=max(stats['composed_native_deg'],native_degree(nv,nc))
    # forced UNSAT controls
    for F,v in [([[1,1,1],[-1,-1,-1]],1),([[1,2,2],[1,-2,-2],[-1,2,2],[-1,-2,-2]],2)]:
        Fp=occurrence_bound(F,v); assert not sat(Fp.cl)
        nv,nc=bdg_chain(Fp.cl); assert not native_feasible(nv,nc,3) and native_feasible(nv,nc,4)
        stats['unsat_controls']+=1
    print(dict(stats))
    # size / occurrence scaling (occurrence bound must not grow with m)
    print("m  N=2^r  |F'| clauses  |F'| vars  maxocc  clauses/(N log2^2 N)")
    for m in [2,5,10,21,42,85,170,341]:
        v=max(2,m//2)
        F=[[rng.choice([1,-1])*rng.randint(1,v) for _ in range(3)] for _ in range(m)]
        Fp=occurrence_bound(F,v); N=1
        while N<3*m: N*=2
        import math
        lg=max(1,math.log2(N))
        print(m,N,len(Fp.cl),Fp.n,maxocc(Fp.cl),round(len(Fp.cl)/(N*lg*lg),2))
