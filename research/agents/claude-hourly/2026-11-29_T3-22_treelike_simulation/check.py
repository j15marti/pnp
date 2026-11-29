#!/usr/bin/env python3
"""Claude hourly 2026-11-29 (6). Scoped checks for: T3-22 intrinsic factorization on CNF
reduces to primal components; literal-guard + unit closure + component terminal is simulated
by tree-like resolution (decision tree whose leaves falsify an original clause)."""
import itertools, json, random, sys, hashlib
from collections import defaultdict

# (a) Walsh lemma: OR-clause indicator has nonzero integer Walsh coefficient on EVERY nonempty mask.
def walsh_ok(w):
    for signs in itertools.product([0,1], repeat=w):
        f = [0 if all(((x>>i)&1)==signs[i] for i in range(w)) else 1 for x in range(1<<w)]  # falsified iff x==signs
        for T in range(1, 1<<w):
            c = sum(f[x]*(-1)**bin(x&T).count('1') for x in range(1<<w))
            if c == 0: return False
    return True
walsh = {w: walsh_ok(w) for w in range(1,8)}

def units(F, rho):
    """unit propagation; returns (rho', conflict_clause or None, implied list)"""
    rho = dict(rho); implied=[]
    while True:
        ch=False
        for C in F:
            free=[]; sat=False
            for l in C:
                v=abs(l)
                if v in rho:
                    if rho[v]==(l>0): sat=True;break
                else: free.append(l)
            if sat: continue
            if not free: return rho, C, implied
            if len(free)==1:
                l=free[0]; rho[abs(l)]=(l>0); implied.append(abs(l)); ch=True
        if not ch: return rho, None, implied

def residual(F, rho):
    R=[]
    for C in F:
        if any(abs(l) in rho and rho[abs(l)]==(l>0) for l in C): continue
        R.append((C,[l for l in C if abs(l) not in rho]))
    return R

def components(R):
    par={}
    def f(x):
        while par.setdefault(x,x)!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for _,C in R:
        for l in C[1:]: par[f(abs(l))]=f(abs(C[0]))
        if C: f(abs(C[0]))
    comp=defaultdict(list)
    for v in list(par): comp[f(v)].append(v)
    return list(comp.values())

def solve_leaf(F, rho):
    """T3-style leaf: unit closure, then component terminal. Returns (sat?, enum_cost, tree)
    tree: ('leaf', clause) or ('q', var, tree0, tree1)."""
    rho2, confl, imp = units(F, rho)
    def wrap(vs, inner, rhoA):
        # decision tree querying implied vars in order; off-branch must falsify a clause
        if not vs: return inner
        v=vs[0]; val=rho2[v]
        rhoB=dict(rhoA); rhoB[v]=not val
        r3,c3,_=units(F,rhoB)
        # off-branch: v set opposite; its reason clause is falsified once earlier vars fixed
        off=('leaf', reason(F, rhoB))
        rhoC=dict(rhoA); rhoC[v]=val
        on=wrap(vs[1:], inner, rhoC)
        return ('q',v,off,on) if val else ('q',v,on,off)
    if confl is not None:
        return False, 0, wrap(imp, ('leaf',confl), dict(rho))
    R=residual(F,rho2); cost=0
    for comp in components(R):
        cl=[C for C,r in R if r and abs(r[0]) in set(comp)]
        cost += 1<<len(comp)
        sols=[a for a in itertools.product([False,True],repeat=len(comp))
              if all(any((abs(l) in rho2 and rho2[abs(l)]==(l>0)) or (abs(l) in comp and a[comp.index(abs(l))]==(l>0)) for l in C) for C in cl)]
        if not sols:
            def full(i, r):
                if i==len(comp):
                    return ('leaf', next(C for C in cl if not any(r.get(abs(l))==(l>0) for l in C)))
                v=comp[i]
                return ('q',v,full(i+1,{**r,v:False}),full(i+1,{**r,v:True}))
            return False, cost, wrap(imp, full(0, dict(rho2)), dict(rho))
    return True, cost, None

def reason(F, r):
    for C in F:
        if all(abs(l) in r and r[abs(l)]!=(l>0) for l in C): return C
    # not directly falsified: unit chain; fall back to recursive tree marker
    return None

def verify_tree(F, t, r):
    """independent check: every leaf clause is in F and falsified by the path assignment; returns size or -1"""
    if t[0]=='leaf':
        C=t[1]
        if C is None or C not in F: return -1
        return 1 if all(abs(l) in r and r[abs(l)]!=(l>0) for l in C) else -1
    _,v,t0,t1=t
    a=verify_tree(F,t0,{**r,v:False}); b=verify_tree(F,t1,{**r,v:True})
    return -1 if a<0 or b<0 else a+b+1

def guard_tree(F, n, vars_, rho, stats):
    """literal-guard decision tree over vars_ (first k), then T3 leaf terminal."""
    rho2,confl,_=units(F,rho)
    if confl is not None or not vars_:
        sat,cost,tree=solve_leaf(F,rho); stats['enum']+=cost; stats['cells']+=1
        if sat: return None
        return tree
    v=vars_[0]
    if v in rho2: return guard_tree(F,n,vars_[1:],rho,stats)
    t0=guard_tree(F,n,vars_[1:],{**rho,v:False},stats)
    t1=guard_tree(F,n,vars_[1:],{**rho,v:True},stats)
    if t0 is None or t1 is None: return None
    return ('q',v,t0,t1)

def rand3(n,m,rng):
    F=[]
    for _ in range(m):
        vs=rng.sample(range(1,n+1),3); F.append(tuple(v if rng.random()<.5 else -v for v in vs))
    return F

def bruteforce_sat(F,n):
    for x in range(1<<n):
        if all(any(((x>>(abs(l)-1))&1)==(l>0) for l in C) for C in F): return True
    return False

rng=random.Random(20261129)
rows=[]; bad=0; okfail=0
for n in range(8,17):
    for trial in range(12):
        F=rand3(n, int(round(5.0*n)), rng)
        sat=bruteforce_sat(F,n)
        for k in (0,2,4):
            st={'enum':0,'cells':0}
            order=sorted(range(1,n+1), key=lambda v:-sum(abs(l)==v for C in F for l in C))
            t=guard_tree(F,n,order[:k],{},st)
            if sat:
                if t is not None: bad+=1
                rows.append(dict(n=n,trial=trial,k=k,label='SAT',cells=st['cells'],enum=st['enum']))
                continue
            if t is None: bad+=1; continue
            size=verify_tree(F,t,{})
            if size<0: okfail+=1
            rows.append(dict(n=n,trial=trial,k=k,label='UNSAT',cells=st['cells'],enum=st['enum'],tree=size,
                             bound=2*st['enum']+2*st['cells']*(n+1)+2*st['cells']))
viol=[r for r in rows if r['label']=='UNSAT' and r['tree']>r['bound']]

# (c) giant primal component in growing random 3-CNF at density 4.26 after greedy k-literal guard
def giant_after_guard(n,k,rng):
    F=rand3(n,int(4.26*n),rng); rho={}
    for _ in range(k):  # adversary-favourable: fix the var/value satisfying most residual clauses
        R=residual(F,rho); score=defaultdict(int)
        for _,C in R:
            for l in C: score[l]+=1
        l=max(score,key=score.get); rho[abs(l)]=(l>0)
        rho,c,_=units(F,rho)
        if c: break
    comps=components(residual(F,rho))
    return max((len(c) for c in comps), default=0)
giant=[]
for n in (100,200,400,800,1600):
    for k in (0, int(n**0.5), n//10):
        giant.append(dict(n=n,k=k,largest_component=giant_after_guard(n,k,rng)))

# corpus RANDOM-3CNF-40 companion CNF
bj=sys.argv[1] if len(sys.argv)>1 else None
corpus=None
if bj:
    raw=open(bj,'rb').read(); d=json.loads(raw)
    inst=[x for x in d['instances'] if x['id']=='RANDOM-3CNF-40'][0]
    F=[tuple(int(t) for t in line.split()[:-1]) for line in inst['dimacs'].splitlines() if line and line[0] not in 'pc']
    comps=components(residual(F,{}))
    corpus=dict(benchmarks_sha256=hashlib.sha256(raw).hexdigest(), nvars=inst['nvars'], nclauses=len(F),
                components=sorted(len(c) for c in comps))
out=dict(walsh_full_support=walsh, unsat_rows=sum(r['label']=='UNSAT' for r in rows), sat_rows=sum(r['label']=='SAT' for r in rows),
         label_errors=bad, invalid_trees=okfail, bound_violations=len(viol), rows=rows, giant=giant, corpus=corpus)
json.dump(out,open('results.json','w'),indent=1)
print({k:v for k,v in out.items() if k not in('rows',)})
