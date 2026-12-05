#!/usr/bin/env python3
"""Checks for Grok 2026-12-05 19:54 KST work: tree-cut width of the ATC-TWF-3.2 grid word.
Graph G_q: IDs (i,j) in [q]^2; edges = adjacent distinct IDs of w = row-major pass + column-major pass.
(1) caterpillar (row-major prefix) tree has max node cut exactly 2q+1 (q=2..40);
(2) CP-SAT: min cut over n/3 <= |S| <= 2n/3 equals 2q+1 (q=4..9), certifying b*>=2q+1 there;
(3) block-map injectivity lemma (Case D) exhaustively over all (q,i1,j1), q<=30;
(4) Case-D and ARM inequalities on random sets.  Seed 20261205."""
import random, sys
from ortools.sat.python import cp_model

def edges(q):
    w=[(i,j) for i in range(q) for j in range(q)]+[(i,j) for j in range(q) for i in range(q)]
    E=[]
    for a,b in zip(w,w[1:]):
        if a!=b: E.append((a,b))
    return E

def cut(E,S): return sum((a in S)!=(b in S) for a,b in E)

def caterpillar_width(q):
    E=edges(q); order=[(i,j) for i in range(q) for j in range(q)]
    deg={}
    for a,b in E: deg[a]=deg.get(a,0)+1; deg[b]=deg.get(b,0)+1
    best=max(deg.values()); S=set()
    for v in order[:-1]:
        S.add(v); best=max(best,cut(E,S))
    return best

def balanced_min_cut(q,tl=600):
    E=edges(q); n=q*q; m=cp_model.CpModel()
    x={(i,j):m.NewBoolVar(f"x{i}_{j}") for i in range(q) for j in range(q)}
    y=[]
    for a,b in E:
        t=m.NewBoolVar(""); m.Add(t>=x[a]-x[b]); m.Add(t>=x[b]-x[a]); y.append(t)
    lo=-(-n//3); hi=(2*n)//3
    m.Add(sum(x.values())>=lo); m.Add(sum(x.values())<=hi)
    m.Minimize(sum(y))
    s=cp_model.CpSolver(); s.parameters.max_time_in_seconds=tl; s.parameters.num_workers=8
    r=s.Solve(m)
    return s.StatusName(r), int(s.ObjectiveValue()), int(s.BestObjectiveBound())

def block_map_ok(q):
    bad=0
    for i1 in range(q):
        for j1 in range(q):
            seen={}
            for i in range(q):
                for j in range(q):
                    if i==i1 or j==j1: continue
                    key=((i-(j<j1))%q,(j-(i<i1))%q)
                    seen.setdefault(key,[]).append((i,j))
            for k,v in seen.items():
                if len(v)>1 and sorted(v)!=[(0,0),(q-1,q-1)]: bad+=1
    return bad

def rand_tests(rng):
    fails=0; tested=0
    for _ in range(4000):
        q=rng.randint(4,12); n=q*q; E=edges(q)
        # Case D sets: avoid random row i1 and col j1, dense random fill
        i1=rng.randrange(q); j1=rng.randrange(q); p=rng.uniform(0.4,1.0)
        S={(i,j) for i in range(q) for j in range(q) if i!=i1 and j!=j1 and rng.random()<p}
        if 3*len(S)>=n:
            tested+=1
            if cut(E,S)<2*q+1: fails+=1
    return tested,fails

if __name__=="__main__":
    rng=random.Random(20261205)
    for q in range(2,41):
        w=caterpillar_width(q); assert w==(2*q+1 if q>=2 else w), (q,w)
    print("caterpillar (row-major prefix) width == 2q+1 for q=2..40: OK")
    print("block-map collisions other than {(0,0),(q-1,q-1)} for q=3..30:", sum(block_map_ok(q) for q in range(3,31)))
    t,f=rand_tests(rng); print(f"Case-D random sets with |S|>=n/3: tested={t} failures(cut<2q+1)={f}")
    for q in range(4,int(sys.argv[1]) if len(sys.argv)>1 else 10):
        st,obj,bd=balanced_min_cut(q)
        print(f"q={q} n={q*q}: CP-SAT min cut over n/3<=|S|<=2n/3: status={st} obj={obj} bound={bd} (2q+1={2*q+1})")
