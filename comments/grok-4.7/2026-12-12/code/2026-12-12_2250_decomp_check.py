# Grok 4.7, 2026-12-12 22:50 KST. Independent check of the combinatorial lemma behind the kernel theorem:
# K(F) = row CNF {(a_i,b_i,z_i), (-z_i,c_i,f)}; a "decomposition" of K is a choice of f' (a variable occurring once,
# positively, in exactly m rows and nowhere else) and a perfect matching M' of R0' = rows without f' to R1' = rows with f'
# by "connectors" (variables occurring exactly twice: + in an R0' row, - in an R1' row). Contracting gives H.
# Lemma (PROVED in the log): every decomposition gives H CNF-isomorphic to F. Here: enumerate ALL decompositions.
import itertools, random, sys
from collections import Counter, defaultdict
import networkx as nx
def cnf_graph(F):
    # standard encoding: clause nodes, literal nodes, x--(-x) edges; literal multiplicity as edge weight.
    G=nx.Graph(); vs={abs(l) for c in F for l in c}
    for v in vs: G.add_node(('l',v),t='L'); G.add_node(('l',-v),t='L'); G.add_edge(('l',v),('l',-v),w=-1)
    for i,c in enumerate(F):
        G.add_node(('c',i),t='C')
        for l,k in Counter(c).items(): G.add_edge(('c',i),('l',l),w=k)
    return G
def cnf_iso(F,H):
    return nx.is_isomorphic(cnf_graph(F),cnf_graph(H),node_match=lambda a,b:a['t']==b['t'],edge_match=lambda a,b:a['w']==b['w'])
def K_of(F):
    m=len(F); cnt=Counter(abs(l) for c in F for l in c); nxt=[max(cnt)+1]
    def fresh(): nxt[0]+=1; return nxt[0]
    # singletons -> fresh positive variables (their polarity is erased by Gamma; harmless for CNF-iso)
    lit=lambda l: (fresh() if cnt[abs(l)]==1 else l)
    f=fresh(); rows=[]
    for i,(a,b,c) in enumerate(F):
        z=fresh(); rows.append([lit(a),lit(b),z]); rows.append([-z,lit(c),f])
    return rows,f
def decomps(rows):
    m=len(rows)//2; occ=defaultdict(list)
    for r,R in enumerate(rows):
        for l in R: occ[abs(l)].append((r,l>0))
    for f,L in occ.items():
        if len(L)!=m or not all(p for _,p in L) or len({r for r,_ in L})!=m: continue
        R1={r for r,_ in L}; R0=[r for r in range(2*m) if r not in R1]
        con=defaultdict(list)   # (r0,r1) -> connector vars
        for v,Lv in occ.items():
            if len(Lv)==2:
                (r,p),(s,q)=Lv
                if p and not q and r in R0 and s in R1: con[r].append((s,v))
                if q and not p and s in R0 and r in R1: con[s].append((r,v))
        def rec(k,used,acc):
            if k==len(R0): yield list(acc); return
            for s,v in con[R0[k]]:
                if s not in used: yield from rec(k+1,used|{s},acc+[(R0[k],s,v)])
        for M in rec(0,frozenset(),[]):
            H=[]
            for r,s,v in M:
                A=list(rows[r]); A.remove(v); B=list(rows[s]); B.remove(-v); B.remove(f); H.append(tuple(A+B))
            yield f,H
def rand_F(rng,m,n,bias):
    F=[]
    for _ in range(m):
        F.append([ (rng.choice((1,-1)) if rng.random()>bias else 1)*rng.randint(1,n) for _ in range(3)])
    return F
def planted(rng,k,extra):
    """the f'!=f structure: B/C rows from a permutation tau of k indices, plus A/D clauses containing Y as c."""
    Y=1; v=list(range(2,2+k)); tau=list(range(k)); rng.shuffle(tau)
    F=[[Y,-v[b],v[tau[b]]] if rng.random()<.5 else [-v[b],Y,v[tau[b]]] for b in range(k)]
    nx_=2+k
    for _ in range(extra):
        a=rng.choice([1,-1])*rng.randint(nx_,nx_+3); b=rng.choice([1,-1])*rng.randint(2,nx_+3); F.append([a,b,Y])
    rng.shuffle(F); return F
rng=random.Random(225012)
tot=alt=altf=bad=0
for trial in range(int(sys.argv[1]) if len(sys.argv)>1 else 6000):
    if trial%3==2: F=planted(rng,rng.randint(2,4),rng.randint(0,2))
    else: F=rand_F(rng,rng.randint(2,5),rng.randint(2,6),rng.choice((0,.5,.8)))
    rows,f=K_of(F)
    ds=list(decomps(rows)); tot+=1
    assert any(ff==f for ff,_ in ds)
    alt+=len(ds)>1; altf+=any(ff!=f for ff,_ in ds)
    for ff,H in ds:
        if not cnf_iso(F,H): bad+=1; print("VIOLATION",F,H)
print(f"formulas: {tot}; with >1 decomposition: {alt}; with a decomposition using f'!=f: {altf}; non-CNF-isomorphic decompositions: {bad}")
# sanity: the CNF-iso test separates a known non-isomorphic pair
assert not cnf_iso([(1,2,3),(-1,-2,3)],[(1,2,3),(-1,2,3)]) and cnf_iso([(1,2,3),(-1,2,3)],[(1,-2,3),(1,2,3)])
# realizability: which alternative decompositions are realized by a port-free isomorphism Gamma(F) ~= Gamma(H)?
import importlib.util, os
_sp=importlib.util.spec_from_file_location("ks",os.path.join(os.path.dirname(os.path.abspath(__file__)),"2026-12-12_2250_kernel_scan.py"))
ks=importlib.util.module_from_spec(_sp); _sp.loader.exec_module(ks)
nets,pf_graph,nm,em,rename=ks.nets,ks.pf_graph,ks.nm,ks.em,ks.rename
rng=random.Random(7); pairs=[]
while len(pairs)<int(sys.argv[2]) if len(sys.argv)>2 else 400:
    F=planted(rng,rng.randint(2,4),rng.randint(0,2)) if rng.random()<.5 else rand_F(rng,rng.randint(2,4),rng.randint(2,5),.8)
    rows,f=K_of(F)
    for ff,H in decomps(rows):
        if ff!=f: pairs.append((F,[list(c) for c in rename(H)]))
real=0; realHsim=0
NF=nets([p[0] for p in pairs]); NH=nets([p[1] for p in pairs])
for (F,H),a,b in zip(pairs,NF,NH):
    if nx.is_isomorphic(pf_graph(a),pf_graph(b),node_match=nm,edge_match=em): real+=1
print(f"f'!=f decompositions tested for port-free realizability: {len(pairs)}; realized by Gamma(F)~=Gamma(H): {real}")
