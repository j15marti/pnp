#!/usr/bin/env python3
"""Grok 4.7, 2026-11-30 06:50 KST.  Occurrence dichotomy for the residual of
STRICT-EB4 after the equality quotient (signed exactly-2-of-4 = B4).
Checks (all exhaustive / exact, no sampling except part 5 which is random but
checked by brute force):
 1. Delta-matroid and evenness of: signed B4 (16 sign patterns), signed 4-ary
    parity (2 rhs), constants {0},{1}; and failure for signed 4-ary equality.
 2. Schaefer: positive B4 is not 0-valid, 1-valid, Horn, dual-Horn, bijunctive,
    affine (polymorphism test AND, OR, MAJ, XOR3).
 3. Copy gadget B4(u, not v, z, not z)  <=>  u == v  (z free, occurs twice).
 4. Fan-out transform: any signed-B4 instance -> equisatisfiable signed-B4
    instance with every variable occurring <= 3 times (counted with
    multiplicity), size O(total occurrences).
 5. Random end-to-end check of (4) by brute force.
"""
import itertools, random, json

def b4(signs):
    return {x for x in itertools.product((0,1),repeat=4)
            if sum(xi ^ si for xi,si in zip(x,signs)) == 2}
def par4(b):
    return {x for x in itertools.product((0,1),repeat=4) if (sum(x)&1)==b}
def eq4(signs):
    return {x for x in itertools.product((0,1),repeat=4)
            if len({xi ^ si for xi,si in zip(x,signs)})==1}

def is_delta_matroid(F):
    F=set(F)
    for x in F:
        for y in F:
            D=[i for i in range(len(x)) if x[i]!=y[i]]
            for i in D:
                ok=False
                for j in D:
                    z=list(x); z[i]^=1
                    if j!=i: z[j]^=1
                    if tuple(z) in F: ok=True; break
                if not ok: return False
    return True
def is_even(F):
    return len({sum(x)&1 for x in F})<=1

res={}
res['B4_all16_delta']=all(is_delta_matroid(b4(s)) for s in itertools.product((0,1),repeat=4))
res['B4_all16_even']=all(is_even(b4(s)) for s in itertools.product((0,1),repeat=4))
res['PAR4_delta_even']=all(is_delta_matroid(par4(b)) and is_even(par4(b)) for b in (0,1))
res['const_delta_even']=all(is_delta_matroid({(c,)}) and is_even({(c,)}) for c in (0,1))
res['EQ4_any_sign_delta']=any(is_delta_matroid(eq4(s)) for s in itertools.product((0,1),repeat=4))
res['EQ2_delta']=is_delta_matroid({(0,0),(1,1)})   # binary equality IS a Delta-matroid (even)

# 2. Schaefer
P=b4((0,0,0,0))
def closed(R,op,k):
    R=list(R)
    for t in itertools.product(R,repeat=k):
        if tuple(op(*[t[a][i] for a in range(k)]) for i in range(4)) not in set(R): return False
    return True
res['B4_0valid']=(0,0,0,0) in P
res['B4_1valid']=(1,1,1,1) in P
res['B4_horn_AND']=closed(P,lambda a,b:a&b,2)
res['B4_dualhorn_OR']=closed(P,lambda a,b:a|b,2)
res['B4_bijunctive_MAJ']=closed(P,lambda a,b,c:(a&b)|(a&c)|(b&c),3)
res['B4_affine_XOR3']=closed(P,lambda a,b,c:a^b^c,3)

# 3. copy gadget: literals (u,+),(v,-),(z,+),(z,-)
def lit(val,neg): return val^neg
ok=True
for u,v in itertools.product((0,1),repeat=2):
    sat=any(lit(u,0)+lit(v,1)+lit(z,0)+lit(z,1)==2 for z in (0,1))
    ok &= (sat == (u==v))
res['copy_gadget_iff_equal']=ok

# 4. fan-out transform (path of copies)
def transform(n,cons):
    """cons: list of 4-tuples of literals (var, neg).  Every variable v with
    k>2 occurrences gets fresh copies y_1..y_k joined by the copy gadget
    v=y_1, y_1=y_2, ..., y_{k-1}=y_k; occurrence i of v is replaced by y_i.
    Then occ(v)=1, occ(y_i)<=3 (two gadget uses + one original use), and each
    gadget's private z occurs exactly twice."""
    occ={v:[] for v in range(n)}
    for ci,c in enumerate(cons):
        for pi,(v,_) in enumerate(c): occ[v].append((ci,pi))
    newc=[list(c) for c in cons]; m=n; extra=[]
    for v in range(n):
        k=len(occ[v])
        if k<=2: continue
        prev=v
        for (ci,pi) in occ[v]:
            y=m; z=m+1; m+=2
            extra.append(((prev,0),(y,1),(z,0),(z,1)))
            newc[ci][pi]=(y,newc[ci][pi][1])
            prev=y
    return m,[tuple(c) for c in newc]+extra
def occurrences(n,cons):
    o=[0]*n
    for c in cons:
        for v,_ in c: o[v]+=1
    return o
def sat(n,cons):
    for x in itertools.product((0,1),repeat=n):
        if all(sum(x[v]^s for v,s in c)==2 for c in cons): return True
    return False
def sat_smart(n,cons):
    from pysat.solvers import Minisat22
    cl=[]
    for c in cons:
        for x in itertools.product((0,1),repeat=4):
            if sum(x)!=2:   # forbid literal-value pattern x
                cl.append([ (-(v+1) if (xi^0)==1 else (v+1)) if s==0 else
                           ((v+1) if xi==1 else -(v+1)) for (v,s),xi in zip(c,x)])
    with Minisat22(bootstrap_with=cl) as S:
        return S.solve()
random.seed(20261130)
trials=0; agree=0; maxocc=0; nsat=0; growth=[]
for t in range(400):
    n=random.randint(4,8); mcons=random.randint(2,7)
    cons=[tuple((v,random.randint(0,1)) for v in random.sample(range(n),4)) for _ in range(mcons)]
    n2,c2=transform(n,cons)
    o=occurrences(n2,c2); maxocc=max(maxocc,max(o))
    a=sat(n,cons); b=sat_smart(n2,c2)
    trials+=1; agree+=(a==b); nsat+=a
    growth.append((4*mcons, len(c2)))
res['fanout_trials']=trials; res['fanout_agree']=agree; res['fanout_sat_count']=nsat
res['fanout_max_occurrence']=maxocc
res['fanout_max_constraints_per_input_occurrence']=max(c/o for o,c in growth)
print(json.dumps(res,indent=1))
json.dump(res,open('eb4_occurrence_dichotomy_output.json','w'),indent=1)
