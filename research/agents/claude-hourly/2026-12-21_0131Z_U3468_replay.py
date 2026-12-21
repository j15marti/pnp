import random, itertools
def verts(e): return [(0,e[0]),(1,e[1]),(2,e[2])]
def run(m,trials,seed):
    R=random.Random(seed); ok=fails=0; tests=0
    T=list(itertools.product(range(m),repeat=3))
    for _ in range(trials):
        p1=list(range(m)); p2=list(range(m)); R.shuffle(p1); R.shuffle(p2)
        W={(i,p1[i],p2[i]) for i in range(m)}
        avail=set(W)|{t for t in T if R.random()<0.3}
        # pick F: random triples (any, available or not) keeping vertex degree<=2, must include some W triples
        F=[];deg={}
        cand=T[:];R.shuffle(cand)
        for e in cand:
            if len(F)>=R.randint(1,2*m): break
            if all(deg.get(v,0)<2 for v in verts(e)):
                F.append(e)
                for v in verts(e): deg[v]=deg.get(v,0)+1
        Fs=set(F); P=W-Fs
        # extendibility: W∩F completes P; algorithm only sees avail, P, F topology
        occ={v:0 for e in F for v in verts(e)}
        for e in P:
            for v in verts(e):
                if v in occ: occ[v]=1
        inc={}
        for e in F:
            for v in verts(e): inc.setdefault(v,[]).append(e)
        pins=[]; edges=[]
        for e in F:
            if e not in avail: pins.append((e,0))
        for v,L in inc.items():
            if len(L)==1: pins.append((L[0],1-occ[v]))
            else:
                edges.append((L[0],L[1],1-occ[v]))
                if occ[v]: pins+= [(L[0],0),(L[1],0)]
        # union-find with parity via BFS over fixed forest
        adj={e:[] for e in F}
        for a,b,l in edges: adj[a].append((b,l)); adj[b].append((a,l))
        par={};root={}
        for e in F:
            if e in par: continue
            par[e]=0;root[e]=e;st=[e]
            while st:
                u=st.pop()
                for w,l in adj[u]:
                    if w not in par: par[w]=par[u]^l; root[w]=e; st.append(w)
        rv={}
        for e,val in pins:
            if val^par[e]: rv[root[e]]=1
        x={e:rv.get(root[e],0)^par[e] for e in F}
        out=P|{e for e in F if x[e]}
        cover={}
        for e in out:
            for v in verts(e): cover[v]=cover.get(v,0)+1
        good = all(e in avail for e in out) and len(cover)==3*m and all(c==1 for c in cover.values())
        tests+=1; ok+=good
    return tests,ok
for m in (3,4,5,6): print(m,run(m,20000,m))
