# Grok 4.7, 2026-12-12 21:53 KST. Port-free decoding of compile.js images (pinned blob 7cb03035) on the class C*:
#   C* = ternary CNFs with no variable that occurs EXACTLY twice with opposite polarities, unless both occurrences are the
#        a,b slots of one clause.
# (A) linear-time decoder D on port-free, vertex-shuffled images; ground-truth check D(G) ~ F (via provenance, used only
#     for checking); (B) kernel check: port-free iso classes vs ~-classes on random small C* formulas (and the converse
#     direction ~ => iso, which fails); (C) the 20:45 counterexample is outside C* and D's z-test sees 2 extra z-patterns;
# (D) scaling of D up to 25000 clauses. Needs node, compile.js (pinned) and 2026-12-12_2153_dump.js here; python3+networkx.
import json, subprocess, itertools, random, hashlib, os, sys, time
from collections import defaultdict, deque
HERE=os.path.dirname(os.path.abspath(__file__))
def blob(p):
    d=open(p,'rb').read(); return hashlib.sha1(b"blob %d\0"%len(d)+d).hexdigest()
assert blob(os.path.join(HERE,"compile.js")).startswith("7cb03035"), "compile.js is not the pinned blob"
def nets(Fs):
    out=subprocess.run(["node","--max-old-space-size=8000",os.path.join(HERE,"2026-12-12_2153_dump.js")],
                       input=json.dumps(Fs),capture_output=True,text=True,check=True).stdout
    return json.loads(out)
def out(*a): print(*a); sys.stdout.flush()
# ---------------- port-free shuffling ----------------
def portfree_shuffle(net,rng):
    """forget ports, permute vertex ids, shuffle edge list and endpoint order. returns (types, edges, perm old->new)."""
    V=len(net['types']); perm=list(range(V)); rng.shuffle(perm)
    T=[None]*V
    for v in range(V): T[perm[v]]=net['types'][v]
    E=[]
    for a,b,s in net['edges']:
        u,w=perm[a>>2],perm[b>>2]
        E.append((u,w,s) if rng.random()<0.5 else (w,u,s))
    rng.shuffle(E); return T,E,perm
# ---------------- the decoder (linear time) ----------------
class NotImage(Exception): pass
def decode(T,E):
    V=len(T); adj=[[] for _ in range(V)]; nb=[set() for _ in range(V)]
    for u,w,s in E: adj[u].append((w,s)); adj[w].append((u,s)); nb[u].add(w); nb[w].add(u)
    # 1. carriers: E-vertices whose 4 neighbours are pairwise non-adjacent (wire vertices all lie on triangles)
    carrier=[T[v]=='E' and all(b not in nb[a] for a,b in itertools.combinations([w for w,_ in adj[v]],2)) for v in range(V)]
    # 2. wires: components of non-carrier E-vertices; endpoints have one outside neighbour
    comp=[-1]*V; wires=[]
    for v in range(V):
        if T[v]!='E' or carrier[v] or comp[v]>=0: continue
        k=len(wires); comp[v]=k; Q=[v]; mem=[v]
        while Q:
            x=Q.pop()
            for y,_ in adj[x]:
                if T[y]=='E' and not carrier[y] and comp[y]<0: comp[y]=k; Q.append(y); mem.append(y)
        ext=[(x,y,s) for x in mem for y,s in adj[x] if comp[y]!=k]
        if len(mem)!=5 or len(ext)!=2: raise NotImage("wire shape")
        wires.append(ext)
    # 3. classify wires; union carriers along chain wires
    parent=list(range(V))
    def find(x):
        while parent[x]!=x: parent[x]=parent[parent[x]]; x=parent[x]
        return x
    occ=[]; two=[]   # occ: (carrier, B, sign on carrier side); two: (B1,B2,id)
    for k,ext in enumerate(wires):
        (e1,y1,s1),(e2,y2,s2)=ext
        c1,c2=carrier[y1],carrier[y2]
        if c1 and c2: parent[find(y1)]=find(y2)
        elif c1 and T[y2]=='B': occ.append((y1,y2,s1))
        elif c2 and T[y1]=='B': occ.append((y2,y1,s2))
        elif T[y1]=='B' and T[y2]=='B': two.append((y1,y2,k))
        else: raise NotImage("wire ends")
    grp=defaultdict(list); ncar=defaultdict(int)
    for c,b,s in occ: grp[find(c)].append((b,s))
    for v in range(V):
        if carrier[v]: ncar[find(v)]+=1
    # 4. z-pattern groups
    zs=[]
    for g,L in grp.items():
        if ncar[g]==1 and len(L)==4:
            S0=[b for b,s in L if s==0]; S1=[b for b,s in L if s==1]
            if len(S0)==2 and len(S1)==2 and len(set(S0+S1))==4: zs.append((g,S0,S1))
    row={}; zof={}
    for g,S0,S1 in zs:
        for b in S0: row[b]=row.get(b,[])+[(0,g)]
        for b in S1: row[b]=row.get(b,[])+[(1,g)]
    nB=sum(t=='B' for t in T); m=len(zs)
    if nB!=4*m or any(len(row.get(b,[]))!=1 for b in range(V) if T[b]=='B'): raise NotImage("z-pattern count (outside C*?)")
    row1=frozenset(b for b in row if row[b][0][0]==1)
    # 5. incident items per B vertex
    inc=defaultdict(list)
    for c,b,s in occ: inc[b].append(('g',find(c),s))
    for b1,b2,k in two: inc[b1].append(('t',k,0)); inc[b2].append(('t',k,0))
    zset={g for g,_,_ in zs}
    # 6. f
    fg=None
    if m>=2:
        for g,L in grp.items():
            if g in zset or len(L)!=2*m or any(s for _,s in L): continue
            if frozenset(b for b,_ in L)==row1 and len({b for b,_ in L})==2*m: fg=g; break
        if fg is None: raise NotImage("no f")
    # 7. read clauses
    name={}
    def var(item):
        kind,g,s=item
        key=(kind,g)
        if key not in name: name[key]=len(name)+1
        return name[key]*(-1 if s else 1)
    clauses=[]; zrow={}
    for g,S0,S1 in zs:
        u,v=S0[0],S1[0]
        r0=[it for it in inc[u] if not (it[0]=='g' and it[1]==g)]
        r1=[it for it in inc[v] if not (it[0]=='g' and it[1]==g)]
        t0=[it for it in r0 if it[0]=='t']; r0.remove(t0[0])            # one 2-wire is w
        if m>=2: r1.remove(('g',fg,0))
        else: r1.remove([it for it in r1 if it[0]=='t'][0])               # m=1: f is a 2-wire
        r1.remove([it for it in r1 if it[0]=='t'][0])                     # w of row 1
        if len(r0)!=2 or len(r1)!=1: raise NotImage("row arity")
        clauses.append(([var(r0[0]),var(r0[1]),var(r1[0])],u,fg))
    return clauses,name
# ---------------- formulas ----------------
def in_cstar(F):
    occs=defaultdict(list)
    for i,c in enumerate(F):
        for j,l in enumerate(c): occs[abs(l)].append((i,j,l>0))
    for v,L in occs.items():
        if len(L)==2 and L[0][2]!=L[1][2]:
            (i1,j1,_),(i2,j2,_)=L
            if not (i1==i2 and j1<2 and j2<2): return False
    return True
def rand_formula(rng,m,n):
    while True:
        F=[[rng.choice([1,-1])*rng.randint(1,n) for _ in range(3)] for _ in range(m)]
        vs=sorted({abs(l) for c in F for l in c}); ren={v:i+1 for i,v in enumerate(vs)}
        F=[[ren[abs(l)]*(1 if l>0 else -1) for l in c] for c in F]
        if in_cstar(F): return F
def repair_cstar(F):
    """make F a C* formula: a variable with exactly two opposite-polarity occurrences (not both a/b of one clause)
    gets its second occurrence's sign flipped to match the first. Used to build large C* instances (rejection
    sampling is hopeless for large m)."""
    occs=defaultdict(list)
    for i,c in enumerate(F):
        for j,l in enumerate(c): occs[abs(l)].append((i,j))
    for v,L in occs.items():
        if len(L)==2:
            (i1,j1),(i2,j2)=L; F[i2][j2]=abs(F[i2][j2])*(1 if F[i1][j1]>0 else -1)
    assert in_cstar(F); return F
def truth_check(F,net,T,E,perm,res):
    """ground truth via provenance: decoded clause attached to row-0 vertex u is clause i of F; compare up to ~."""
    clauses,name=res; inv={perm[v]:v for v in range(len(perm))}; prov=net['prov']
    cnt=defaultdict(int)
    for c in F:
        for l in c: cnt[abs(l)]+=1
    # decoded variable id -> original name
    back={}
    for (kind,g),idx in name.items():
        if kind=='g': back[idx]=prov[inv[g]][1]            # a carrier of the group: ["carrier", id]
        else: back[idx]='S'                                 # singleton (2-wire)
    fname=prov[inv[clauses[0][2]]][1] if clauses and clauses[0][2] is not None else 'f'
    sw=lambda nm: ('f' if nm==fname else (fname if nm=='f' else nm))
    def lit_dec(x): nm=sw(back[abs(x)]); return ('S',) if nm=='S' else (nm, x>0)
    def lit_org(l): return ('S',) if cnt[abs(l)]==1 else ('x%d'%abs(l), l>0)
    seen=set()
    for cl,u,_ in clauses:
        p=prov[inv[u]]; i=p[2]; assert p[0]=='clause' and p[3]==0
        if i in seen: return False
        seen.add(i)
        if sorted(map(lit_dec,cl[:2]))!=sorted(map(lit_org,F[i][:2])) or lit_dec(cl[2])!=lit_org(F[i][2]): return False
    return len(seen)==len(F)
# ---------------- (A) correctness of D on random C* images ----------------
SECT=os.environ.get('SECTIONS','ABCD')
rng=random.Random(20261212)
if 'A' in SECT:
    out("== (A) decoder D on port-free, vertex-shuffled images of random C* formulas ==")
    tot=ok=0; rejected_nonC=0
    for batch in range(6):
        Fs=[rand_formula(rng,rng.randint(1,40),rng.randint(1,30)) for _ in range(250)]
        for F,net in zip(Fs,nets(Fs)):
            T,E,perm=portfree_shuffle(net,rng); res=decode(T,E); tot+=1; ok+=truth_check(F,net,T,E,perm,res)
    out(f"random C* formulas (m in [1,40], n in [1,30]): {tot}; D(G) ~ F verified against provenance: {ok}")
    # exhaustive small: all m=2 formulas over 3 variables (literals +-1..+-3), restricted to C*
    lits=[s*v for v in (1,2,3) for s in (1,-1)]; allF=[]
    for c1 in itertools.product(lits,repeat=3):
        for c2 in itertools.product(lits,repeat=3):
            F=[list(c1),list(c2)]
            if in_cstar(F): allF.append(F)
    okx=0
    for i in range(0,len(allF),4000):
        chunk=allF[i:i+4000]
        for F,net in zip(chunk,nets(chunk)):
            T,E,perm=portfree_shuffle(net,rng); okx+=truth_check(F,net,T,E,perm,decode(T,E))
    out(f"exhaustive m=2, literals over 3 variables, in C*: {len(allF)} of {6**6}; D(G) ~ F: {okx}")
# ---------------- (B) kernel: port-free iso classes vs ~-classes ----------------
if 'B' in SECT:
    import networkx as nx
    def canon(F):
        cnt=defaultdict(int)
        for c in F:
            for l in c: cnt[abs(l)]+=1
        idm={}; o=[]
        for c in F:
            cc=[]
            for l in c:
                a=abs(l); idm.setdefault(a,len(idm)+1); cc.append((1 if cnt[a]==1 else (1 if l>0 else -1))*idm[a])
            o.append(tuple(cc))
        return tuple(o)
    def sim_class(F):
        return min(canon([(c[1],c[0],c[2]) if s else tuple(c) for c,s in zip(P,sw)])
                   for P in itertools.permutations(F) for sw in itertools.product([0,1],repeat=len(F)))
    def pf_graph(net):
        """port-free graph with each 5-vertex wire gadget contracted to a node W carrying its two signed attachments
        (exact: by Lemma 1 wire gadgets are canonical, and the K5-e interior has a fixed automorphism type)."""
        T=net['types']; V=len(T); adj=[dict() for _ in range(V)]
        for a,b,s in net['edges']: adj[a>>2][b>>2]=s; adj[b>>2][a>>2]=s
        car=[T[v]=='E' and all(b not in adj[a] for a,b in itertools.combinations(adj[v],2)) for v in range(V)]
        comp=[-1]*V; G=nx.Graph(); k=0
        for v in range(V):
            if T[v]=='B' or car[v]: G.add_node(('v',v),t=T[v] if T[v]=='B' else 'C')
        for v in range(V):
            if T[v]!='E' or car[v] or comp[v]>=0: continue
            comp[v]=k; Q=[v]; mem=[v]
            while Q:
                x=Q.pop()
                for y in adj[x]:
                    if T[y]=='E' and not car[y] and comp[y]<0: comp[y]=k; Q.append(y); mem.append(y)
            G.add_node(('w',k),t='W')
            for x in mem:
                for y,s in adj[x].items():
                    if comp[y]!=k: G.add_edge(('w',k),('v',y),s=s)
            k+=1
        return G
    nm=lambda a,b:a['t']==b['t']; em=lambda a,b:a['s']==b['s']
    out("== (B) kernel on random small C* formulas (m=3, n<=4): port-free iso classes vs ~-classes ==")
    rng2=random.Random(7); seen={}
    while len(seen)<int(os.environ.get('NB','600')):
        F=rand_formula(rng2,3,4); seen.setdefault(json.dumps(canon(F)),F)
    Fs=list(seen.values()); NS=nets(Fs)
    buckets=defaultdict(list)
    for F,n in zip(Fs,NS):
        G=pf_graph(n); buckets[nx.weisfeiler_lehman_graph_hash(G,node_attr='t',edge_attr='s',iterations=8)].append((F,G))
    cls=[]
    for h,L in buckets.items():
        reps=[]
        for F,G in L:
            for r in reps:
                if nx.is_isomorphic(G,r[0],node_match=nm,edge_match=em): r[1].append(F); break
            else: reps.append((G,[F]))
        cls+=[r[1] for r in reps]
    mixed=[c for c in cls if len({sim_class(F) for F in c})>1]
    simcls=defaultdict(set)
    for i,c in enumerate(cls):
        for F in c: simcls[sim_class(F)].add(i)
    split=sum(1 for k,v in simcls.items() if len(v)>1)
    out(f"distinct native images: {len(Fs)}; port-free iso classes: {len(cls)}; ~-classes: {len(simcls)}")
    out(f"iso classes containing two ~-classes (kernel theorem predicts 0): {len(mixed)}")
    out(f"~-classes spread over >1 iso class (converse ~ => iso fails): {split}")
    ex=[k for k,v in simcls.items() if len(v)>1][:1]
    for k in ex:
        i,j=sorted(simcls[k])[:2]; out("  e.g. F1 =",cls[i][0]," F2 =",cls[j][0]," (F1 ~ F2, images not port-free isomorphic)")
# ---------------- (C) the 20:45 counterexample lies outside C* ----------------
if 'C' in SECT:
    out("== (C) 20:45 counterexample F=(y,p,-x)(x,-p,-t)(t,s,-y) ==")
    F=[[2,4,-1],[1,-4,-3],[3,5,-2]]; net=nets([F])[0]; T,E,perm=portfree_shuffle(net,rng)
    out("in C*:",in_cstar(F))
    try: decode(T,E); out("decoded (unexpected)")
    except NotImage as e: out("D rejects as expected:",e)
# ---------------- (D) scaling ----------------
if 'D' in SECT:
    out("== (D) scaling of D (pure Python, port-free shuffled input) ==")
    for m in (1000,4000,16000,25000):
        r=random.Random(m); F=repair_cstar([[r.choice([1,-1])*r.randint(1,m//2) for _ in range(3)] for _ in range(m)]); net=nets([F])[0]; T,E,perm=portfree_shuffle(net,rng)
        t=time.perf_counter(); res=decode(T,E); dt=time.perf_counter()-t
        out(f"m={m}: |V|={len(T)}, |E|={len(E)}, decode {dt:.2f}s, {1e6*dt/len(E):.2f} us/edge, ground truth ok: {truth_check(F,net,T,E,perm,res)}")
