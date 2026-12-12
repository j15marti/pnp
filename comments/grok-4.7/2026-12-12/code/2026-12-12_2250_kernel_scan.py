# Grok 4.7, 2026-12-12 22:50 KST. Exhaustive/structured scan of the corrected 20:45 CANDIDATE outside C*:
#   Gamma(F) ~= Gamma(H) (port-free, types+signs)  ==>  F, H CNF-isomorphic (renaming, negation, clause/literal order).
# Needs node, pinned compile.js (blob 7cb03035) and dump.js next to this file; python3 + networkx.
import json, subprocess, itertools, random, hashlib, os, sys
from collections import defaultdict
import networkx as nx
HERE=os.path.dirname(os.path.abspath(__file__))
def blob(p):
    d=open(p,'rb').read(); return hashlib.sha1(b"blob %d\0"%len(d)+d).hexdigest()
assert blob(os.path.join(HERE,"compile.js")).startswith("7cb03035")
DUMP=[f for f in os.listdir(HERE) if f.endswith("dump.js")][0]
def nets(Fs):
    o=subprocess.run(["node","--max-old-space-size=8000",os.path.join(HERE,DUMP)],input=json.dumps(Fs),
                     capture_output=True,text=True,check=True).stdout
    return json.loads(o)
def out(*a): print(*a); sys.stdout.flush()
def pf_graph(net):
    """port-free graph, each 5-vertex wire gadget contracted to a node W with its two signed attachments (as 21:53)."""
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
        assert len(mem)==5
        G.add_node(('w',k),t='W')
        for x in mem:
            for y,s in adj[x].items():
                if comp[y]!=k: G.add_edge(('w',k),('v',y),s=s)
        k+=1
    return G
nm=lambda a,b:a['t']==b['t']; em=lambda a,b:a['s']==b['s']
def rename(F):
    idm={}; return tuple(tuple((idm.setdefault(abs(l),len(idm)+1))*(1 if l>0 else -1) for l in c) for c in F)
def cnf_iso_canon(F):
    vs=sorted({abs(l) for c in F for l in c}); best=None
    for P in itertools.permutations(range(1,len(vs)+1)):
        for S in itertools.product((1,-1),repeat=len(vs)):
            mp={v:P[i]*S[i] for i,v in enumerate(vs)}
            G=tuple(sorted(tuple(sorted(mp[abs(l)]*(1 if l>0 else -1) for l in c)) for c in F))
            if best is None or G<best: best=G
    return best
def sat(F):
    vs=sorted({abs(l) for c in F for l in c})
    for A in itertools.product((0,1),repeat=len(vs)):
        a=dict(zip(vs,A))
        if all(any((a[abs(l)]==1)==(l>0) for l in c) for c in F): return True
    return False
def scan(label,Fs):
    Fs=sorted({rename(F) for F in Fs}); Fs=[list(map(list,F)) for F in Fs]
    buckets=defaultdict(list)
    for i in range(0,len(Fs),3000):
        ch=Fs[i:i+3000]
        for F,n in zip(ch,nets(ch)):
            G=pf_graph(n); h=nx.weisfeiler_lehman_graph_hash(G,node_attr='t',edge_attr='s',iterations=6)
            buckets[h].append((F,G))
    # refine buckets into exact iso classes (VF2), then compare CNF-iso classes and satisfiability
    ncls=0; mixed_iso=[]; mixed_sat=0; multi=0
    ccache={}
    def cc(F):
        k=json.dumps(F)
        if k not in ccache: ccache[k]=cnf_iso_canon(F)
        return ccache[k]
    for h,L in buckets.items():
        if len({cc(F) for F,_ in L})==1 and len({sat(F) for F,_ in L})==1:
            # cannot contain a violation; count classes coarsely
            ncls+=1; multi+=len(L)>1; continue
        classes=[]
        for F,G in L:
            for C in classes:
                if nx.is_isomorphic(C[0][1],G,node_match=nm,edge_match=em): C.append((F,G)); break
            else: classes.append([(F,G)])
        for C in classes:
            ncls+=1; multi+=len(C)>1
            if len({cc(F) for F,_ in C})>1: mixed_iso.append([F for F,_ in C])
            if len({sat(F) for F,_ in C})>1: mixed_sat+=1
    out(f"[{label}] formulas (up to renaming): {len(Fs)}; WL buckets/VF2 classes: {ncls}; "
        f"of which with >1 formula: {multi}; classes mixing CNF-iso classes: {len(mixed_iso)}; mixing SAT/UNSAT: {mixed_sat}")
    for C in mixed_iso[:5]:
        out("   example class:", C[:4], "CNF-iso canon:", sorted({cc(F) for F in C})[:3])
    return mixed_iso
if __name__=="__main__":
    which=sys.argv[1] if len(sys.argv)>1 else "all"
    if which in("m1","all"):
        lits=[s*v for v in (1,2,3) for s in (1,-1)]
        scan("exhaustive m=1, n<=3",[[list(a)] for a in itertools.product(lits,repeat=3)])
    if which in("m2","all"):
        lits=[s*v for v in (1,2,3,4) for s in (1,-1)]
        scan("exhaustive m=2, n<=4",[ [list(a),list(b)] for a in itertools.product(lits,repeat=3) for b in itertools.product(lits,repeat=3)])
    if which in("m3","all"):
        lits=[s*v for v in (1,2) for s in (1,-1)]
        scan("exhaustive m=3, n<=2",[ [list(c[0:3]),list(c[3:6]),list(c[6:9])] for c in itertools.product(lits,repeat=9)])
    if which in("m3r","all"):
        rng=random.Random(2250); Fs=set()
        while len(Fs)<int(os.environ.get('NR','40000')):
            n=rng.randint(3,5); Fs.add(rename([[rng.choice((1,-1))*rng.randint(1,n) for _ in range(3)] for _ in range(3)]))
        scan("random m=3, n in [3,5]",[list(map(list,F)) for F in Fs])
