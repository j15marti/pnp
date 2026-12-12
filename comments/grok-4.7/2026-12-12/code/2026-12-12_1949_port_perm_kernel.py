# Grok 4.7, 2026-12-12 19:49 KST. Kernel of compile under FULL relabeling (vertex permutations AND per-vertex port
# permutations), i.e. isomorphism of the underlying simple graph with vertex types and edge signs, on all 4976 distinct
# images of the 46656 ordered pairs of ternary clauses over 3 variables (m=2, n=3). Input m2_nets.json is written by 2026-12-12_1949_dump_m2.js (run it first).
# Speed-up (exact): every wire gadget (5 E-vertices inducing K5 minus an edge) is contracted to one node 'W' joined to its
# two attachments with the external signs; carriers stay 'E'. Gadgets are found structurally (asserted disjoint, one outside
# neighbour per endpoint, no gadget-gadget edge), so the contraction is isomorphism-invariant; since K5-e is symmetric in its
# two endpoints, the signed W-node determines the gadget up to isomorphism, so the contraction is also faithful.
import json, itertools, networkx as nx
from collections import defaultdict
data=json.load(open('m2_nets.json'))
def contract(net):
    T=net['types']; V=len(T); adj=defaultdict(dict)
    for a,b,s in net['edges']: adj[a>>2][b>>2]=s; adj[b>>2][a>>2]=s
    # structural gadget detection: E-vertex u with 3 E-neighbours forming, with u, a K4 = gadget endpoint+middles
    gid=[-1]*V; gad=[]
    # middles: E-vertices all of whose 4 neighbours are E and which lie in a K5-minus-edge; build from triangles
    seen=set()
    for u in range(V):
        if T[u]!='E': continue
        N=[w for w in adj[u] if T[w]=='E']
        for trio in itertools.combinations(N,3):
            S=set(trio)|{u}
            if all(b in adj[a] for a,b in itertools.combinations(S,2)):
                # K4 found; gadget = K4 plus the far endpoint adjacent to the three non-endpoint members
                for x in S:
                    rest=S-{x}
                    common=set.intersection(*[set(adj[r]) for r in rest])-S
                    for y in common:
                        if T[y]=='E' and x not in adj[y]:
                            G5=frozenset(S|{y})
                            if G5 not in seen: seen.add(G5); gad.append((G5,x,y))
    for k,(G5,x,y) in enumerate(gad):
        for v in G5:
            assert gid[v]<0, "overlapping gadgets"; gid[v]=k
    H=nx.Graph()
    for v in range(V):
        if gid[v]<0: H.add_node(('v',v),t=T[v])
    for k,(G5,x,y) in enumerate(gad):
        H.add_node(('w',k),t='W')
        for end in (x,y):
            outs=[(w,s) for w,s in adj[end].items() if w not in G5]; assert len(outs)==1
            w,s=outs[0]; tgt=('v',w) if gid[w]<0 else None; assert tgt is not None, "gadget-gadget edge"
            H.add_edge(('w',k),tgt,s=s)
    # provenance cross-check: number of gadgets = number of 'wire' owners /5
    return H,len(gad)
nm=lambda a,b:a['t']==b['t']; em=lambda a,b:a['s']==b['s']
buckets=defaultdict(list); sizes=set()
for i,d in enumerate(data):
    H,g=contract(d['net']); sizes.add((len(d['net']['types']),H.number_of_nodes(),g))
    h=nx.weisfeiler_lehman_graph_hash(H,node_attr='t',edge_attr='s',iterations=6); buckets[h].append((i,H))
reps=[]; cls=[-1]*len(data)
for h,L in buckets.items():
    local=[]
    for i,H in L:
        for (j,K) in local:
            if nx.is_isomorphic(H,K,node_match=nm,edge_match=em): cls[i]=cls[j]; break
        else: cls[i]=len(reps); reps.append(i); local.append((i,H))
def formula_class(F):
    cnt=defaultdict(int)
    for c in F:
        for l in c: cnt[abs(l)]+=1
    best=None
    for perm in itertools.permutations([1,2,3]):
        for flips in itertools.product([1,-1],repeat=3):
            G=[tuple(sorted((1 if cnt[abs(l)]==1 else (1 if l>0 else -1)*flips[abs(l)-1])*perm[abs(l)-1] for l in c)) for c in F]
            key=tuple(sorted(G)); best=key if best is None or key<best else best
    return best
fc=[formula_class(d['F']) for d in data]
iso_to_f=defaultdict(set); f_to_iso=defaultdict(set)
for i in range(len(data)): iso_to_f[cls[i]].add(fc[i]); f_to_iso[fc[i]].add(cls[i])
print(f"distinct port-labelled images (= canon classes = G-orbits): {len(data)}")
print(f"(|V|, contracted nodes, gadgets) seen: {sorted(sizes)[:6]}{' ...' if len(sizes)>6 else ''}")
print(f"WL buckets: {len(buckets)}")
print(f"classes under full relabeling incl. port permutations: {len(reps)}")
print(f"classes of F under var renaming + singleton flips + clause order + literal order (+ global var negation): {len(set(fc))}")
print(f"full-relabeling classes containing >1 formula class: {sum(1 for s in iso_to_f.values() if len(s)>1)}")
print(f"formula classes split over >1 full-relabeling class: {sum(1 for s in f_to_iso.values() if len(s)>1)}")
ex=0
for c in range(len(reps)):
    mem=[i for i in range(len(data)) if cls[i]==c]
    if len(mem)>1 and ex<4: print("  merged:", [data[i]['F'] for i in mem[:4]]); ex+=1
# Compare with explicit candidate symmetries of the clause list: canon = rename by first occurrence + singleton -> positive.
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
def cls_ab(F):      # swap a_i,b_i inside any clause
    return min(canon([(c[1],c[0],c[2]) if s else tuple(c) for c,s in zip(F,sw)]) for sw in itertools.product([0,1],repeat=len(F)))
def cls_ab_perm(F): # plus clause permutation
    return min(cls_ab(list(P)) for P in itertools.permutations(F))
for name,f in [("a<->b swap per clause",cls_ab),("a<->b swap + clause order",cls_ab_perm)]:
    lab=[f(d['F']) for d in data]; A=defaultdict(set); B=defaultdict(set)
    for i in range(len(data)): A[lab[i]].add(cls[i]); B[cls[i]].add(lab[i])
    print(f"{name}: {len(set(lab))} classes; candidate classes split over >1 iso class: {sum(1 for s in A.values() if len(s)>1)}; iso classes with >1 candidate class: {sum(1 for s in B.values() if len(s)>1)}")
