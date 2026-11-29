#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-29 17:49 KST.
Matroid obstruction to the zero-incidence (Phi=0) matching terminal of the
T1 monotone signed-incidence repair (research/hcl201/matching/2026-11-29_0030_T1_incidence_repair).

Phi(A) = sum_v max(0, L_v - 2), L_v = sum_i |A_iv|.
Lemma (proved in GROK_WORK.tex): if U is any invertible rational matrix and
Phi(UA)=0, the column matroid M[A] is signed-graphic; in particular it has at
most r^2 nonzero parallel classes (r = rank A) and no U_{2,5} minor.  Moreover
min_U Phi(UA) >= (#parallel classes) - r^2 and >= any packing of U_{2,5}
minors with pairwise disjoint supports.

This script: (1) exact checks of those invariants, (2) exhaustive monotone
repair search on small charts, (3) native-model-flavoured random EB charts.
Deterministic (fixed seeds); exact Fraction arithmetic.
"""
from fractions import Fraction as F
from itertools import combinations
import random, json, sys

def rank(vecs):
    rows=[list(map(F,v)) for v in vecs]
    if not rows: return 0
    n=len(rows[0]); r=0
    for c in range(n):
        p=None
        for i in range(r,len(rows)):
            if rows[i][c]!=0: p=i;break
        if p is None: continue
        rows[r],rows[p]=rows[p],rows[r]
        for i in range(len(rows)):
            if i!=r and rows[i][c]!=0:
                f=rows[i][c]/rows[r][c]
                rows[i]=[a-f*b for a,b in zip(rows[i],rows[r])]
        r+=1
        if r==len(rows): break
    return r

def cols(A): return [tuple(A[i][j] for i in range(len(A))) for j in range(len(A[0]))]

def phi(A):
    return sum(max(0,sum(abs(A[i][j]) for i in range(len(A)))-2) for j in range(len(A[0])))

def direction(v):
    v=[F(x) for x in v]
    for x in v:
        if x!=0: return tuple(y/x for y in v)
    return None

def parallel_classes(C):
    return len({direction(v) for v in C if any(v)})

def quotient_dirs(C,S):
    """directions of columns not in S in Q^m / span(S): count distinct rank-2 points.
    Two columns u,w are parallel in M/S iff rank(S+u+w)=rank(S)+1; u loop iff rank(S+u)=rank(S)."""
    rs=rank([C[i] for i in S]); reps=[]
    for j in range(len(C)):
        if j in S: continue
        if rank([C[i] for i in S]+[C[j]])==rs: continue
        if any(rank([C[i] for i in S]+[C[j],C[k]])==rs+1 for k in reps): continue
        reps.append(j)
    return reps

def find_U25(C, r, avoid=frozenset()):
    """return (S,T) with M/S restricted to T = U_{2,5}, S independent of size r-2, avoiding 'avoid'."""
    idx=[j for j in range(len(C)) if j not in avoid]
    sub=[C[j] for j in idx]
    rr=rank(sub)
    if rr<2: return None
    for S in combinations(range(len(sub)),rr-2):
        if rank([sub[i] for i in S])!=rr-2: continue
        reps=quotient_dirs(sub,set(S))
        if len(reps)>=5:
            return [idx[i] for i in S],[idx[i] for i in reps[:5]]
    return None

def u25_packing(C):
    used=set(); pack=[]
    while True:
        res=find_U25(C,None,frozenset(used))
        if res is None: return pack
        S,T=res; pack.append((S,T)); used|=set(S)|set(T)

def ops(A):
    m=len(A)
    for i in range(m):
        for j in range(m):
            if i==j: continue
            for s in (-1,1):
                B=[row[:] for row in A]
                B[i]=[a+s*b for a,b in zip(A[i],A[j])]
                yield (i,j,s),B

def key(A): return tuple(map(tuple,A))

def monotone_min(A,cap=200000):
    """exhaustive search over all strictly Phi-decreasing pair-op paths."""
    seen={key(A)}; stack=[A]; best=phi(A); capped=False
    while stack:
        X=stack.pop(); px=phi(X); best=min(best,px)
        if best==0: break
        for _,Y in ops(X):
            if phi(Y)<px and key(Y) not in seen:
                seen.add(key(Y)); stack.append(Y)
                if len(seen)>cap: capped=True; stack=[]; break
    return best,len(seen),capped

def signed_graph_matrix(m,edges):
    """columns e_a +/- e_b or e_a (half edge)."""
    A=[[0]*len(edges) for _ in range(m)]
    for j,e in enumerate(edges):
        if len(e)==1: A[e[0]][j]=1
        else:
            a,b,s=e; A[a][j]=1; A[b][j]=s
    return A

def native_chart(nB,nE,seed):
    """random simple 4-regular-ish EB port graph: every B has degree 4, E vertices degree 4,
    no E-E edges; variables: one per E vertex (four equal bits) and one per B-B edge.
    Row per B vertex: sum of 4 signed port literals = 2  ->  integer row with +/-1 coeffs."""
    rnd=random.Random(seed)
    for attempt in range(1000):
        stubsB=[b for b in range(nB) for _ in range(4)]
        stubsE=[('E',e) for e in range(nE) for _ in range(4)]
        rnd.shuffle(stubsB)
        # pair every E stub with a B stub, remaining B stubs pair among themselves
        if len(stubsB)<len(stubsE) or (len(stubsB)-len(stubsE))%2: return None
        pairs=[]; Bs=stubsB[:]
        ok=True
        for (_,e) in stubsE: pairs.append((('E',e),('B',Bs.pop())))
        while Bs:
            a=Bs.pop(); b=Bs.pop(); pairs.append((('B',a),('B',b)))
        es=set()
        for p in pairs:
            u,v=p
            if u==v: ok=False;break
            k=frozenset([u,v])
            if k in es: ok=False;break
            es.add(k)
        if not ok: continue
        A=[[0]*0 for _ in range(nB)]; b=[2]*nB
        colsE={e:[0]*nB for e in range(nE)}; extra=[]
        for (u,v) in pairs:
            s=rnd.randint(0,1)  # XOR sign
            if u[0]=='E':
                e=u[1]; bb=v[1]
                if s==0: colsE[e][bb]+=1
                else: colsE[e][bb]-=1; b[bb]-=1
            else:
                a,c=u[1],v[1]; col=[0]*nB; col[a]+=1
                if s==1: col[c]+=1   # other end = 1-x? no: XOR=1 -> y=1-x -> -x, rhs-1
                else: col[c]+=1
                if s==1: col[c]-=2; b[c]-=1
                extra.append(col)
        C=[colsE[e] for e in range(nE)]+extra
        A=[[C[j][i] for j in range(len(C))] for i in range(nB)]
        return A,b
    return None

def analyse(A):
    C=cols(A); r=rank(C); p=parallel_classes(C)
    pack=u25_packing(C)
    return dict(rows=len(A),cols=len(C),rank=r,par_classes=p,count_bound=max(0,p-r*r),
                U25_packing=len(pack),phi=phi(A),lower_bound=max(max(0,p-r*r),len(pack)))

if __name__=='__main__':
    out={}
    # (0) sanity: Dowling-type signed complete graph is r^2 and Phi=0
    r=4; edges=[(a,) for a in range(r)]+[(a,b,s) for a,b in combinations(range(r),2) for s in (1,-1)]
    A=signed_graph_matrix(r,edges); out['dowling_r4']=analyse(A)
    # (1) the canonical obstruction: U_{2,5} as a 2x5 chart
    A=[[1,0,1,1,1],[0,1,1,2,3]]; out['U25_chart']=analyse(A)
    out['U25_chart']['monotone']=monotone_min(A)
    # also 'Boolean' version with 0/1 coefficients, 3 rows (row space contains a U_{2,5} minor)
    A=[[1,0,0,1,1,1,0],[0,1,0,1,0,1,1],[0,0,1,0,1,1,1]]
    out['fano_like_01']=analyse(A); out['fano_like_01']['monotone']=monotone_min(A)
    # (2) hidden signed-graphic charts: monotone repair stuck although Phi=0 reachable
    rnd=random.Random(20261129); hidden=[]; stuck_examples=[]
    for t in range(60):
        m=4; E=[]
        for _ in range(6):
            a,b=rnd.sample(range(m),2); E.append((a,b,rnd.choice((1,-1))))
        B0=signed_graph_matrix(m,E); A=[row[:] for row in B0]
        for _ in range(4):   # scramble with random pair ops (invertible over Z)
            i,j=rnd.sample(range(m),2); s=rnd.choice((1,-1))
            A[i]=[x+s*y for x,y in zip(A[i],A[j])]
        if phi(A)==0: continue
        best,nst,cap=monotone_min(A)
        hidden.append((phi(A),best,cap))
        if best>0 and not cap and len(stuck_examples)<3:
            stuck_examples.append(dict(A=A,signed_graph=B0,phi=phi(A),monotone_best=best,states=nst))
    out['hidden_signed_graphic']=dict(trials=len(hidden),
        stuck=sum(1 for h in hidden if h[1]>0 and not h[2]),
        reached_zero=sum(1 for h in hidden if h[1]==0),capped=sum(1 for h in hidden if h[2]),
        examples=stuck_examples)
    # (3) native-model-flavoured EB charts
    nat=[]
    for nB,nE in [(6,2),(6,4),(8,4),(8,6),(10,6),(10,8),(12,8)]:
        for seed in range(5):
            res=native_chart(nB,nE,1000*nB+10*nE+seed)
            if res is None: continue
            A,b=res; d=analyse(A); d.update(nB=nB,nE=nE,seed=seed)
            if nB<=6:
                best,nst,cap=monotone_min(A,cap=100000); d.update(monotone_best=best,monotone_states=nst,capped=cap)
            nat.append(d)
    out['native_EB']=nat
    json.dump(out,open('grok1749_frame_obstruction_results.json','w'),indent=1,default=str)
    print(json.dumps({k:v for k,v in out.items() if k!='native_EB' and k!='hidden_signed_graphic'},default=str,indent=1))
    hs=out['hidden_signed_graphic']; print('hidden:',{k:hs[k] for k in ('trials','stuck','reached_zero','capped')})
    if hs['examples']: print('example:',json.dumps(hs['examples'][0]))
    for d in nat: print(d)
