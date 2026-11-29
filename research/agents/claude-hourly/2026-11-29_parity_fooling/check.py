#!/usr/bin/env python3
"""Claude hourly 2026-11-29 run 3: odd-parity fooling of character facial exclusion.
Theorem check (exact, Fraction arithmetic): for a CNF satisfying condition NC
(every clause width>=3; whenever scope(C) is a subset of scope(C'), the scopes
are equal and the negation counts have equal parity), the per-clause uniform
distribution on odd-parity literal patterns is a feasible point of the
clause-factor facial relaxation for EVERY shared character degree, hence no
facial certificate (b>=0 form) refutes it or excludes any odd-parity word.
Usage: check.py BENCH_JSON OUT_JSON"""
import sys, json, itertools, hashlib, random
from fractions import Fraction

def parse(d):
    cl=[]
    for line in d.splitlines():
        line=line.strip()
        if not line or line[0] in 'cp': continue
        lits=[int(t) for t in line.split()][:-1]
        cl.append(lits)
    return cl

def nc(cl):
    sc=[frozenset(abs(l) for l in c) for c in cl]
    if any(len(c)<3 or len(s)!=len(c) for c,s in zip(cl,sc)): return False,'width<3 or repeated var'
    by={}
    for i,s in enumerate(sc): by.setdefault(s,[]).append(i)
    for s,ids in by.items():
        par={sum(1 for l in cl[i] if l<0)%2 for i in ids}
        if len(par)>1: return False,'same scope, opposite negation parity'
    # strict containment impossible when all widths equal k; check generally
    ss=list(by)
    for a in ss:
        for b in ss:
            if a<b: return False,'strict scope containment'
    return True,'ok'

def odd_words(c):
    # assignments to vars of c (in var order) with odd number of true literals
    vs=[abs(l) for l in c]; neg=[l<0 for l in c]; W=[]
    for bits in itertools.product((0,1),repeat=len(c)):
        lit=[b^n for b,n in zip(bits,neg)]
        if sum(lit)%2==1: W.append(dict(zip(vs,bits)))
    return W

def verify_point(cl):
    """exact check: all clauses satisfied by every supported word, and every
    character chi_S (S subset of some scope, any size) has equal expectation
    across all factors whose scope contains S. Returns ops count."""
    ops=0; E={}
    for c in cl:
        W=odd_words(c); vs=[abs(l) for l in c]
        for w in W:
            assert any((w[abs(l)]==1)==(l>0) for l in c); ops+=len(c)
        for r in range(1,len(vs)+1):
            for S in itertools.combinations(sorted(vs),r):
                e=Fraction(sum((-1)**sum(w[v] for v in S) for w in W),len(W)); ops+=len(W)*r
                if S in E: assert E[S]==e,(S,E[S],e)
                else: E[S]=e
    return ops,len(E)

def brute_sat(cl,n):
    # bitmask brute force for n<=22
    masks=[]
    for c in cl:
        pos=sum(1<<(l-1) for l in c if l>0); neg=sum(1<<(-l-1) for l in c if l<0); masks.append((pos,neg))
    for a in range(1<<n):
        if all((a&p) or (~a&q) for p,q in masks): return True
    return False

def main():
    bj,out=sys.argv[1],sys.argv[2]
    raw=open(bj,'rb').read(); d=json.loads(raw)
    res={'bench_sha256':hashlib.sha256(raw).hexdigest(),'corpus':[], 'random':[]}
    for b in d['instances']:
        cl=parse(b['dimacs']); ok,why=nc(cl); r={'id':b['id'],'nvars':b['nvars'],'nclauses':len(cl),'NC':ok,'reason':why,
            'dimacs_sha256':hashlib.sha256(b['dimacs'].encode()).hexdigest()}
        if ok: r['ops'],r['characters']=verify_point(cl); r['fooled_all_degrees']=True
        res['corpus'].append(r); print(r)
    rng=random.Random(20261129); agg={'unsat':0,'sat':0,'nc_fail':0,'fooled_unsat':0}
    for n in range(8,21):
        for ratio in (5,7,9):
            for rep in range(6):
                m=min(ratio*n,(n*(n-1)*(n-2))//6); cl=[]; used=set()
                while len(cl)<m:
                    vs=rng.sample(range(1,n+1),3)
                    if frozenset(vs) in used: continue
                    used.add(frozenset(vs)); cl.append([v if rng.random()<.5 else -v for v in vs])
                ok,why=nc(cl); s=brute_sat(cl,n)
                agg['sat' if s else 'unsat']+=1
                if not ok: agg['nc_fail']+=1; continue
                verify_point(cl)
                if not s: agg['fooled_unsat']+=1
                res['random'].append({'n':n,'m':m,'sat':s,'NC':ok})
    res['random_aggregate']=agg; print(agg)
    json.dump(res,open(out,'w'),indent=1,sort_keys=True)
main()
