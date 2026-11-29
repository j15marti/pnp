"""Independent tuple-refutation closure on an authenticated explicit chart.
Input: JSON with 'chart' and (optionally) 'regions' as in previous matching
certificate. Native authentication, matching/Tutte certificates and witness
maps must be checked first using verify_matching.py; this is the chart-level
replay/discovery, not a standalone native adapter.
"""
import json,sys
from collections import Counter

def conflict(F,D,L):
    D=dict(D)
    while True:
        U={}
        for S,R in F:
            Z=[]
            for w in R:
                L['row_checks']+=1
                if all(D.get(v,w>>j&1)==(w>>j&1) for j,v in enumerate(S)):Z.append(w)
            if not Z:return True
            for j,v in enumerate(S):
                U.setdefault(v,{0,1}).intersection_update(w>>j&1 for w in Z)
        if any(not z for z in U.values()):return True
        E={v:next(iter(z)) for v,z in U.items() if v not in D and len(z)==1}
        if not E:return False
        D.update(E)

def semi(F):
    F=[(tuple(s),set(r)) for s,r in F]
    while True:
        change=False
        for i,(S,R) in enumerate(F):
            for j,(T,Q) in enumerate(F[:i]):
                V=sorted(set(S)&set(T))
                if not V:continue
                def k(w,A):return tuple(w>>A.index(v)&1 for v in V)
                K={k(w,S) for w in R}&{k(w,T) for w in Q}
                a={w for w in R if k(w,S) in K};b={w for w in Q if k(w,T) in K}
                if a!=R or b!=Q:change=True;R=a;F[i]=(S,R);F[j]=(T,b)
        if not change:return [(S,tuple(sorted(R))) for S,R in F]

def run(F):
    F=semi(F);L=Counter();trace=[]
    for epoch in range(3):
        if any(not R for S,R in F):return 'UNSAT',trace,L,F
        E=[]
        for i,(S,R) in enumerate(F):
            for w in R:
                if conflict(F,{v:w>>j&1 for j,v in enumerate(S)},L):E.append((i,w))
        D=set(E);F=[(S,tuple(w for w in R if (i,w) not in D)) for i,(S,R) in enumerate(F)]
        trace.append(E)
        if not E:break
    return ('UNSAT' if any(not R for S,R in F) else 'UNKNOWN'),trace,L,F

if __name__=='__main__':
    F=json.load(open(sys.argv[1]))['chart']
    status,trace,L,H=run(F)
    print(status,[len(e) for e in trace],sum(len(R) for S,R in H),dict(L))
