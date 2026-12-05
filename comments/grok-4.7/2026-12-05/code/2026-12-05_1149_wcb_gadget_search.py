#!/usr/bin/env python3
"""WCB gadget search (Grok 4.7, 2026-12-05 1149 KST).
Vertex 0 = cut vertex v, vertices 1,2,3 = ports, 4..nv-1 = extra block vertices.
Clauses (p,d,a,b): d=+1 means (p>a OR p>b), d=-1 means (p<a OR p<b); pivots p != v
(v-pivoted clauses live at the cut-vertex level).  types[i] in {L,H}: request
port_i < v (L) or port_i > v (H).  We look for a clause set whose models (all
assignments in {0..nv-1}^nv, ties allowed) admit every 2-subset of the requests
but not all three.  Exhaustive via the witness-triple lemma: a gadget exists iff
for some triple of pair-witness models, the set C* of ALL clauses satisfied by the
three witnesses excludes every full-request model.  Optional 3rd arg 'nov'
forbids extra vertices (>=4) from mentioning v, i.e. only ports 1,2,3 touch v.
Usage: python3 this.py NV TYPES [nov]
"""
# Witness-triple search for a native 3-port block whose request family forbids a
# full triple but allows every pair (unbounded-height / linear-order semantics with ties).
import itertools,sys
NOV=False
def run(nv, types):
    ports=[1,2,3]
    cls=[]
    for p in range(1,nv):
        others=[u for u in range(nv) if u!=p and not (NOV and p>3 and u==0)]
        for a,b in itertools.combinations(others,2):
            for d in (+1,-1): cls.append((p,d,a,b))
    def satmask(s):
        m=0
        for j,(p,d,a,b) in enumerate(cls):
            if (d>0 and (s[p]>s[a] or s[p]>s[b])) or (d<0 and (s[p]<s[a] or s[p]<s[b])): m|=1<<j
        return m
    def req(s,i,t): return s[i]<s[0] if t=='L' else s[i]>s[0]
    W={S:set() for S in itertools.combinations(range(3),2)}; F=set()
    for s in itertools.product(range(nv),repeat=nv):
        m=satmask(s)
        r=[req(s,ports[i],types[i]) for i in range(3)]
        for S in W:
            if all(r[i] for i in S): W[S].add(m)
        if all(r): F.add(m)
    # keep only maximal masks (bigger sat set = weaker witness is not useful; we want large C*)
    def maximal(ms):
        ms=sorted(ms,key=lambda x:-bin(x).count('1')); out=[]
        for m in ms:
            if not any((m|o)==o for o in out): out.append(m)
        return out
    Ws=[maximal(W[S]) for S in sorted(W)]
    Fl=list(F)
    print('nv',nv,'types',types,'witness classes',[len(w) for w in Ws],'full',len(Fl),flush=True)
    sols=[]
    for a in Ws[0]:
        for b in Ws[1]:
            ab=a&b
            for c in Ws[2]:
                C=ab&c
                if all((C & ~f)!=0 for f in Fl):
                    sols.append(C)
                    if len(sols)>=5: return cls,sols
    return cls,sols
nv=int(sys.argv[1]); types=sys.argv[2]; NOV=len(sys.argv)>3
cls,sols=run(nv,types)
print('solutions',len(sols))
for C in sols[:3]:
    print([cls[j] for j in range(len(cls)) if C>>j&1])
