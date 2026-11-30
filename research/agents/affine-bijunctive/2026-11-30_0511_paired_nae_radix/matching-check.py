import itertools, random, json
import networkx as nx

def solve(v,edges,pins):
    G=nx.Graph(); slots=[('s',u,j) for u in range(v) for j in range(3)]
    G.add_nodes_from(slots)
    for a,b in itertools.combinations(slots,2): G.add_edge(a,b,weight=0)
    for i,(u,w) in enumerate(edges):
        a,b=('e',i,0),('e',i,1); G.add_nodes_from([a,b])
        if pins.get(i)!=1: G.add_edge(a,b,weight=0)
        if pins.get(i)!=0:
            for j,c in enumerate((-1,0,1)):
                G.add_edge(a,('s',u,j),weight=c)
                G.add_edge(b,('s',w,j),weight=c)
    M=nx.min_weight_matching(G)
    assert 2*len(M)==len(G)
    return v+sum(G[a][b]['weight'] for a,b in M)

def audit():
    rng=random.Random(20261130)
    graphs=[(2,[(0,1)]*3),(4,list(itertools.combinations(range(4),2))),
            (6,[(i,j) for i in range(3) for j in range(3,6)]),
            (6,[(0,1),(1,2),(2,0),(3,4),(4,5),(5,3),(0,3),(1,4),(2,5)])]
    matches=exact_checks=cumulative_checks=words=radix_hist_checks=0
    for v,edges in graphs:
        n=len(edges); I=[[i for i,e in enumerate(edges) if u in e] for u in range(v)]
        energies=[sum(sum((x>>i)&1 for i in row) in (0,3) for row in I) for x in range(1<<n)]
        def pm(mask):
            if not mask: return 1
            u=(mask&-mask).bit_length()-1
            return sum(pm(mask^(1<<u)^(1<<w)) for a,b in edges
                       for w in ([b] if a==u else [a] if b==u else [])
                       if (mask>>w)&1)
        assert sum((-3)**e for e in energies)==(1<<n)*pm((1<<v)-1)
        radix_hist_checks+=1
        guards=[{},dict.fromkeys(I[0],0),dict.fromkeys(I[0],1)]
        for _ in range(40): guards.append({i:rng.randrange(2) for i in rng.sample(range(n),rng.randrange(min(n,5)+1))})
        for pins in guards:
            hist=[0]*(v+1)
            for x,e in enumerate(energies):
                words+=1
                if all(((x>>i)&1)==b for i,b in pins.items()): hist[e]+=1
            e0=next(i for i,z in enumerate(hist) if z)
            assert solve(v,edges,pins)==e0
            matches+=1; z=0; r=len(pins)
            for e,c in enumerate(hist):
                z+=c
                if c:
                    a=max(0,n-v+e-r); b=max(0,n-v-2*e-r)
                    assert z>=2**((a+2)//3)
                    assert c>=2**((b+2)//3)
                    cumulative_checks+=1; exact_checks+=1
    return dict(graphs=len(graphs),matches=matches,exact_checks=exact_checks,cumulative_checks=cumulative_checks,words=words,radix_hist_checks=radix_hist_checks)
if __name__=='__main__': print(json.dumps(audit(),indent=2))
