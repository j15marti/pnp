from itertools import product
from bisect import bisect_left
import json, hashlib, networkx as nx

# Exhaustive finite check of weighted partition (not of alternating simulation).
partitions=0
for n in range(1,8):
    for seq in product(range(1,5), repeat=n):
        prefix=[0]
        for x in seq: prefix.append(prefix[-1]+x)
        W=prefix[-1]
        for B in range(1,7):
            indices=[bisect_left(prefix,(i*W+B-1)//B) for i in range(B+1)]
            assert indices[0]==0 and indices[-1]==n
            assert all(i<=j for i,j in zip(indices,indices[1:]))
            assert max(prefix[j]-prefix[i] for i,j in zip(indices,indices[1:])) <= (W+B-1)//B+max(seq)
            partitions+=1

# ERT06 original variable-indexed source and independent exact cover enumeration.
V=[[3,5,17],[7,10,14],[3,5,13],[3,11,13],[0,19,20],[4,18,21],[6,7,9],[4,18,20],[4,9,21],[0,1,2],[1,2,15],[11,12,17],[0,1,6],[12,14,17],[2,5,8],[6,15,16],[8,9,13],[7,10,16],[11,12,14],[18,19,20],[8,19,21],[10,15,16]]
raw=json.dumps(V,separators=(',',':')).encode()
assert len(raw)*8==1704
assert hashlib.sha256(raw).hexdigest()=='27acc51f947c12a1c99243a33b550840b6967776605a6590fa1f2b8bfb9653c2'
G=nx.Graph(); G.add_edges_from((('v',v),('c',i)) for v,cs in enumerate(V) for i in cs)
assert nx.is_connected(G) and nx.check_planarity(G)[0] and set(dict(G.degree()).values())=={3} and nx.edge_connectivity(G)==3
cs=set(range(22))-{9}; vs={v:set(V[v])&cs for v in range(22) if v!=6}; masks={}; nodes=0
for a,b in product(range(2),repeat=2):
    covered=({6} if a else set())|({7} if b else set())
    def dfs(rem,chosen):
        global nodes
        nodes+=1
        if not rem:
            assert all(sum(i in V[v] for v in chosen)+(a if i==6 else b if i==7 else 0)==1 for i in cs)
            w=(1-(8 in chosen))+2*(1-(16 in chosen))+4*a+8*b
            masks.setdefault(w,[]).append(sum(1<<v for v in chosen)); return
        i=min(rem,key=lambda i:sum(i in x and x<=rem for x in vs.values()))
        for v,x in vs.items():
            if i in x and x<=rem: dfs(rem-x,chosen|{v})
    dfs(cs-covered,set())
assert masks=={3:[1084038],5:[459825],10:[2650376],12:[2949889]}
delta=0
for w in masks.values(): delta^=w[0]
assert delta==1244350 and delta&2
# Test all 2^21 scalar tag rows against four-point affine readout criterion.
rows=[v for v in range(22) if v!=6]
# Enumerate all affine scalar functions of the four boundary bits on the four words.
words=sorted(masks); aff=set()
for coef in range(16):
    for const in range(2):
        aff.add(sum((((coef&w).bit_count()&1)^const)<<j for j,w in enumerate(words)))
assert len(aff)==8
lifts=[masks[w][0] for w in words]; admissible=0
for compact in range(1<<21):
    tag=(compact&63)|((compact>>6)<<7)
    values=sum(((tag&x).bit_count()&1)<<j for j,x in enumerate(lifts))
    ok=values in aff
    assert ok==((tag&delta).bit_count()%2==0)
    admissible+=ok
assert admissible==1<<20
print(json.dumps(dict(weighted_partitions=partitions, native_nodes=nodes, masks=masks, defect=delta, scalar_tags=1<<21, affine_tags=admissible, discrepancies=0),sort_keys=True))
