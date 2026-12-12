# Grok 4.7, 2026-12-12 20:45 KST. Port-shuffled kernel of compile.js (pinned blob 7cb03035):
#  (A) explicit counterexample to the 19:49 CANDIDATE ("orbit determines F_tern up to clause order + a<->b swaps
#      + renaming + singleton polarity"), with a RAW-graph isomorphism verified edge by edge;
#  (B) Rematching Lemma stress test: planted alternating cycles (k=2..5, extra unmoved clauses) -> images isomorphic,
#      formulas CNF-isomorphic via Z_k -> -x_k, and how often the strict ~ relation fails;
#  (C) corrected CANDIDATE test at m=3: random 3-CNFs, port-free iso classes vs CNF-isomorphism classes.
# Needs node + 2026-12-12_2045_dump.js + compile.js (pinned) in this directory; python3 + networkx.
import json, subprocess, itertools, random, hashlib, os, sys
import networkx as nx
from networkx.algorithms.isomorphism import GraphMatcher
from collections import defaultdict
HERE=os.path.dirname(os.path.abspath(__file__))
def blob(p):
    d=open(p,'rb').read(); return hashlib.sha1(b"blob %d\0"%len(d)+d).hexdigest()
assert blob(os.path.join(HERE,"compile.js")).startswith("7cb03035"), "compile.js is not the pinned blob"
def nets(Fs):
    out=subprocess.run(["node",os.path.join(HERE,"2026-12-12_2045_dump.js")],input=json.dumps(Fs),
                       capture_output=True,text=True,check=True).stdout
    return json.loads(out)
def raw(net):
    adj=defaultdict(dict)
    for a,b,s in net['edges']: adj[a>>2][b>>2]=s; adj[b>>2][a>>2]=s
    return net['types'],adj
def contract(net):
    """wire gadget (5 E-vertices inducing K5-e, endpoints with one outside neighbour) -> node W; exact and faithful."""
    T,adj=raw(net); V=len(T); gid=[-1]*V; gad=[]; seen=set()
    for u in range(V):
        if T[u]!='E': continue
        N=[w for w in adj[u] if T[w]=='E']
        for trio in itertools.combinations(N,3):
            S=set(trio)|{u}
            if all(b in adj[a] for a,b in itertools.combinations(S,2)):
                for x in S:
                    common=set.intersection(*[set(adj[r]) for r in S-{x}])-S
                    for y in common:
                        if T[y]=='E' and x not in adj[y]:
                            G5=frozenset(S|{y})
                            if G5 not in seen: seen.add(G5); gad.append((G5,x,y))
    for k,(G5,x,y) in enumerate(gad):
        for v in G5: assert gid[v]<0; gid[v]=k
    H=nx.Graph(); att={}
    for v in range(V):
        if gid[v]<0: H.add_node(('v',v),t=T[v])
    for k,(G5,x,y) in enumerate(gad):
        H.add_node(('w',k),t='W'); ends=[]
        for e in (x,y):
            outs=[(w,s) for w,s in adj[e].items() if w not in G5]; assert len(outs)==1
            w,s=outs[0]; assert gid[w]<0 and not H.has_edge(('w',k),('v',w)); H.add_edge(('w',k),('v',w),s=s); ends.append((e,w))
        att[k]=(G5,ends)
    return H,att
nm=lambda a,b:a['t']==b['t']; em=lambda a,b:a['s']==b['s']
def raw_iso(netA,netB):
    """find a contracted iso, expand it to the raw vertex sets, and verify types and signed edges on the RAW graphs."""
    (A,attA),(B,attB)=contract(netA),contract(netB)
    if A.number_of_nodes()!=B.number_of_nodes(): return None
    GM=GraphMatcher(A,B,node_match=nm,edge_match=em)
    if not GM.is_isomorphic(): return None
    m=GM.mapping; phi={}
    for (kind,i),(kind2,j) in m.items():
        if kind=='v': phi[i]=j
    for (kind,k),(kind2,k2) in m.items():
        if kind!='w': continue
        G5,ends=attA[k]; G5b,endsb=attB[k2]
        for e,w in ends:                     # endpoint attached to w maps to endpoint attached to phi(w)
            eb=[e2 for e2,w2 in endsb if w2==phi[w]]; assert len(eb)==1; phi[e]=eb[0]
        mids=[v for v in G5 if v not in phi]; midsb=[v for v in G5b if v not in [e2 for e2,_ in endsb]]
        for v,vb in zip(mids,midsb): phi[v]=vb
    TA,adjA=raw(netA); TB,adjB=raw(netB)
    assert len(phi)==len(TA)==len(TB) and len(set(phi.values()))==len(TA)
    assert all(TA[v]==TB[phi[v]] for v in phi)
    nA=0
    for u in adjA:
        for w,s in adjA[u].items():
            assert adjB[phi[u]].get(phi[w])==s; nA+=1
    assert nA==sum(len(d) for d in adjB.values())
    return phi
# ---- formula equivalences ----
def canon(F):
    cnt=defaultdict(int)
    for c in F:
        for l in c: cnt[abs(l)]+=1
    idm={}; out=[]
    for c in F:
        cc=[]
        for l in c:
            a=abs(l); idm.setdefault(a,len(idm)+1); cc.append((1 if cnt[a]==1 else (1 if l>0 else -1))*idm[a])
        out.append(tuple(cc))
    return tuple(out)
def sim_class(F):   # the 19:49 relation ~ : canon modulo clause order and a<->b swaps
    return min(canon([(c[1],c[0],c[2]) if s else tuple(c) for c,s in zip(P,sw)])
               for P in itertools.permutations(F) for sw in itertools.product([0,1],repeat=len(F)))
def cnf_class(F):   # CNF isomorphism: renaming + negation of variables, clause order, literal order (clauses as multisets)
    vs=sorted({abs(l) for c in F for l in c}); best=None
    for perm in itertools.permutations(range(1,len(vs)+1)):
        mp=dict(zip(vs,perm))
        for fl in itertools.product([1,-1],repeat=len(vs)):
            fm=dict(zip(vs,fl))
            key=tuple(sorted(tuple(sorted(fm[abs(l)]*mp[abs(l)]*(1 if l>0 else -1) for l in c)) for c in F))
            if best is None or key<best: best=key
    return best
def rematch(F,sigma,xs):
    """Rematching Lemma: for moved clauses j (sigma(j)!=j) with c_j=-x_j and +x_j in {a,b} of clause sigma(j),
    H_j = (y_{sigma(j)}, Z_{sigma(j)}, -Z_j) where y_i is the other a/b literal of clause i; unmoved clauses unchanged."""
    n=max(abs(l) for c in F for l in c); Z={j:n+1+j for j in sigma}
    def y(i):
        a,b,_=F[i]; xin=[x for j,x in xs.items() if sigma[j]==i][0]; return b if a==xin else a
    return [[y(sigma[j]),Z[sigma[j]],-Z[j]] if j in sigma else list(F[j]) for j in range(len(F))]
def out(*a): print(*a); sys.stdout.flush()
# ---- (A) explicit counterexample ----
out("== (A) explicit counterexample (m=3; x=1,y=2,t=3,p=4,s=5) ==")
F=[[2,4,-1],[1,-4,-3],[3,5,-2]]
H=rematch(F,{0:1,1:2,2:0},{0:1,1:3,2:2})
out("F =",F); out("H =",H)
nF,nH=nets([F,H]); phi=raw_iso(nF,nH)
out(f"|V|={len(nF['types'])}, |E|={len(nF['edges'])}; raw port-free isomorphism found and verified edge by edge: {phi is not None}")
out("native canon equal:",canon(F)==canon(H)," F ~ H (19:49 relation):",sim_class(F)==sim_class(H),
    " CNF-isomorphic:",cnf_class(F)==cnf_class(H))
# ---- (B) Rematching Lemma stress test ----
out("== (B) planted alternating cycles ==")
random.seed(20261212); stats=defaultdict(int)
for trial in range(400):
    k=random.choice([2,3,4,5]); extra=random.choice([0,1,2])
    xs={j:j+1 for j in range(k)}                      # x_j = variable j+1
    sigma={j:(j+1)%k for j in range(k)} if random.random()<0.5 else dict(zip(range(k),random.sample(range(k),k)))
    if any(sigma[j]==j for j in sigma): continue
    nb=k; pool=[nb+1,nb+2,nb+3]; big=nb+4               # pool vars: <=2 total occurrences; big: multi-carrier
    while True:
        ys=[random.choice(pool)*random.choice([1,-1]) for _ in range(k)]
        if all(sum(abs(v)==p for v in ys)<=2 for p in pool): break
    F=[]
    for j in range(k):
        xin=[x for i,x in xs.items() if sigma[i]==j][0]
        ab=[xin,ys[j]]; random.shuffle(ab); F.append([ab[0],ab[1],-xs[j]])
    for e in range(extra):                               # unmoved clauses: big variable anywhere, c may be big
        F.append([big*random.choice([1,-1]),random.choice([big,-big,pool[2]]),big*random.choice([1,-1])])
    # condition check: pool vars at most 2 occurrences overall, x_j exactly twice
    cnt=defaultdict(int)
    for c in F:
        for l in c: cnt[abs(l)]+=1
    if any(cnt[p]>2 for p in pool[:2]) or any(cnt[x]!=2 for x in xs.values()): stats['skipped']+=1; continue
    if cnt[pool[2]]>2 and any(abs(l)==pool[2] for c in F[:k] for l in c[:2]): stats['skipped']+=1; continue
    Hh=rematch(F,sigma,xs); nF,nH=nets([F,Hh]); ok=raw_iso(nF,nH) is not None
    stats['tested']+=1; stats['raw_iso']+=ok
    # explicit CNF isomorphism of the lemma: Z_i -> -x_i, other variables fixed; compare clause multisets
    n0=max(abs(l) for c in F for l in c); back={n0+1+i:-xs[i] for i in sigma}
    img=sorted(tuple(sorted((back[abs(l)]*(1 if l>0 else -1)) if abs(l) in back else l for l in c)) for c in Hh)
    stats['cnf_iso_explicit']+= img==sorted(tuple(sorted(c)) for c in F)
    if len(F)<=4: stats['sim_tested']+=1; stats['sim_equal']+= sim_class(F)==sim_class(Hh)
out(dict(stats))
# ---- (C) corrected CANDIDATE at m=3 ----
out("== (C) random 3-CNFs, m=3, n<=4: port-free iso classes vs CNF classes ==")
random.seed(7); lits=[v*s for v in range(1,5) for s in (1,-1)]
seen={}; 
for t in range(int(sys.argv[1]) if len(sys.argv)>1 else 1500):
    F=[[random.choice(lits) for _ in range(3)] for _ in range(3)]
    if any(abs(l)==4 for c in F for l in c) and not any(abs(l)==3 for c in F for l in c): continue
    seen[json.dumps(canon(F))]=F
Fs=list(seen.values()); NS=nets(Fs)
buckets=defaultdict(list)
for F,n in zip(Fs,NS):
    G,_=contract(n); buckets[nx.weisfeiler_lehman_graph_hash(G,node_attr='t',edge_attr='s',iterations=6)].append((F,G))
cls=[]; 
for h,L in buckets.items():
    reps=[]
    for F,G in L:
        for r in reps:
            if nx.is_isomorphic(G,r[0],node_match=nm,edge_match=em): r[1].append(F); break
        else: reps.append((G,[F]))
    cls+= [r[1] for r in reps]
mixed=[c for c in cls if len({cnf_class(F) for F in c})>1]
simsplit=[c for c in cls if len({sim_class(F) for F in c})>1]
out(f"distinct native images (canon classes): {len(Fs)}; port-free iso classes: {len(cls)}")
out(f"iso classes containing >1 CNF-isomorphism class: {len(mixed)}")
out(f"iso classes containing >1 ~-class (19:49 relation): {len(simsplit)}")
for c in simsplit[:3]: out("  e.g. one iso class:",c[:3])
