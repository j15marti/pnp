"""DPT02 square-sparse native octahedral duals. Python 3 + NetworkX."""
import hashlib,json
from itertools import product
from collections import defaultdict
import networkx as nx

def octa(k):
    triangles=[]
    for sx,sy,sz in product([-1,1],repeat=3):
        def v(i,j):return (sx*i,sy*j,sz*(k-i-j))
        for i in range(k):
            for j in range(k-i):
                triangles.append((v(i,j),v(i+1,j),v(i,j+1)))
                if i+j<k-1:triangles.append((v(i+1,j),v(i+1,j+1),v(i,j+1)))
    E=defaultdict(list)
    for t,T in enumerate(triangles):
        for i in range(3):E[tuple(sorted((T[i],T[(i+1)%3])))].append(t)
    assert all(len(a)==2 for a in E.values())
    G=nx.Graph();G.add_edges_from(E.values());co=nx.bipartite.color(G)
    X=sorted(i for i in G if co[i]==0);Y=sorted(i for i in G if co[i]==1);yi={i:j for j,i in enumerate(Y)}
    C=[sorted(yi[j] for j in G[i]) for i in X]
    assert len(C)==4*k*k and nx.is_connected(G) and nx.check_planarity(G)[0] and all(d==3 for _,d in G.degree())
    return G,C

def parity_certificate(C,cap=20):
    n=len(C);rows=[0]*n
    for i,cs in enumerate(C):
        for c in cs:rows[c]|=1<<i
    b={}
    for x in rows:
        while x:
            p=x.bit_length()-1
            if p in b:x^=b[p]
            else:b[p]=x;break
    free=[i for i in range(n) if i not in b]
    if len(free)>cap:return {'nullity':len(free),'answer':'DECLINE','enumerated':0}
    bas=[]
    for f in free:
        x=1<<f
        for p,y in sorted(b.items()):
            if (x&y).bit_count()&1:x|=1<<p
        assert all((x&y).bit_count()%2==0 for y in rows)
        bas.append(x)
    assert all(((x>>f)&1)==int(i==j) for i,x in enumerate(bas) for j,f in enumerate(free))
    x=(1<<n)-1;last=0;best=n;witness=None
    for j in range(1<<len(bas)):
        gray=j^(j>>1)
        if j:x^=bas[(gray^last).bit_length()-1]
        last=gray;best=min(best,x.bit_count())
        if x.bit_count()*3==n and witness is None:
            witness=[i for i in range(n) if (x>>i)&1]
            assert all(sum(c in C[i] for i in witness)==1 for c in range(n))
    return {'nullity':len(free),'answer':'SAT' if witness is not None else 'UNSAT','enumerated':1<<len(bas),'min_weight':best,'witness':witness}

def main():
    results=[]
    for k in [3,6,9,12,15,18,21,24,27,30]:
        G,C=octa(k);n=len(C)
        pairs=defaultdict(list)
        for i,(a,b,c) in enumerate(C):
            for pair in [(a,b),(a,c),(b,c)]:pairs[pair].append(i)
        assert max(map(len,pairs.values()))<=2
        squares=sum(len(a)==2 for a in pairs.values());assert squares==6
        raw=json.dumps(C,separators=(',',':')).encode()
        result={'k':k,'n':n,'N_bits':8*len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'squares':squares,'r_min_bound':2*n//3-6,**parity_certificate(C)}
        results.append(result)
        print(json.dumps({a:b for a,b in result.items() if a!='witness'}),flush=True)
    with open('DPT02_octa_results.json','w') as f:json.dump(results,f,indent=2)
if __name__=='__main__':main()
