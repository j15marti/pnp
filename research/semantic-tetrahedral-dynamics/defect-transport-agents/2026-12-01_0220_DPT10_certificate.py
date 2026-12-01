"""Small standalone DPT10 checker. Requires Python 3.10+, NetworkX.
Checks the pinned K33 source/split certificate and all 511 local masks.
Exhaustive enumeration here is finite verification only, not a general terminal.
"""
import json, hashlib, itertools
import networkx as nx

def basis(vectors):
    b={}
    for x in vectors:
        while x:
            j=x.bit_length()-1
            if j in b: x^=b[j]
            else: b[j]=x; break
    return b

def red(x,b):
    for j,y in sorted(b.items(),reverse=True):
        if x>>j&1: x^=y
    return x

def stars(E,k):
    z=[0]*k
    for i,(a,b) in enumerate(E):
        z[a]^=1<<i
        z[b]^=1<<i
    return z

def main():
    cl=[[0,2,29],[0,1,7],[1,2,27],[3,5,8],[3,4,23],[4,5,6],[5,6,8],[6,7,13],[3,7,8],[9,10,14],[4,10,11],[9,11,12],[1,12,13],[10,13,14],[9,12,14],[15,17,20],[11,15,16],[16,17,18],[17,18,20],[18,19,25],[15,19,20],[21,22,26],[16,22,23],[21,23,24],[24,25,38],[22,25,26],[21,24,26],[2,27,29],[27,28,34],[0,28,29],[30,32,35],[19,30,31],[31,32,33],[32,33,35],[33,34,40],[30,34,35],[36,37,41],[31,37,38],[36,38,39],[28,39,40],[37,40,41],[36,39,41]]
    n=len(cl); raw=json.dumps(cl,separators=(',',':')).encode()
    assert len(raw)*8==3464
    assert hashlib.sha256(raw).hexdigest()=='d9493ea9ad13cee19b7632e089c5505b62e5ef05c23e01c5870f824d1d011b79'
    G=nx.Graph();G.add_nodes_from(range(2*n))
    G.add_edges_from((v,n+c) for c,row in enumerate(cl) for v in row)
    assert nx.is_connected(G) and nx.is_bipartite(G) and nx.check_planarity(G)[0]
    assert all(d==3 for _,d in G.degree())
    assert all(len(set(row))==3 for row in cl)
    A=[sum(1<<i for i in row) for row in cl]
    dim=n-len(basis(A)); assert dim==5
    E=[(0,0)]*n;k=1
    for v,u in [(0,14168),(0,58032128),(0,1901596770304),(0,31810575363),(0,3161595052269)]:
        old=basis(stars(E,k))
        assert red(u,old) and all((a&u).bit_count()%2==0 for a in A)
        for i,(a,b) in enumerate(E):
            if u>>i&1:
                assert v in (a,b)
                E[i]=(k,b) if a==v else (a,k)
        k+=1;new=basis(stars(E,k))
        assert len(new)==len(old)+1 and not red(u,new)
        assert all(not red(t,new) for t in old.values())
    assert len(basis(stars(E,k)))==dim
    Q=nx.Graph(); Q.add_nodes_from(range(k)); Q.add_edges_from((a,b) for a,b in E if a!=b)
    assert nx.is_connected(Q) and not nx.check_planarity(Q)[0]
    result=set()
    for z in range(1<<k):
        x=sum((1^(z>>a&1)^(z>>b&1))<<i for i,(a,b) in enumerate(E))
        assert all((x&a).bit_count()%2==1 for a in A)
        if x.bit_count()*3==n:
            assert all((x&a).bit_count()==1 for a in A);result.add(x)
    assert sorted(result)==[697013933129,697013936913,697029432393,697029436177,709228120138,1204893815881,1204893819665,1204909315145,1204909318929,2483909072036]
    counts=[0,0,0]
    for mask in range(1,512):
        R=[(i,j) for i in range(3) for j in range(3) if mask>>(3*i+j)&1]
        F={0}|{(1<<i)|(1<<(3+j)) for i,j in R}
        W={0}
        for u in F:W|={v^u for v in W}
        H=nx.Graph();H.add_nodes_from(range(6));H.add_edges_from((i,3+j) for i,j in R)
        C=list(nx.connected_components(H))
        assert W=={w for w in range(64) if all(sum(w>>i&1 for i in c)%2==0 for c in C)}
        cap={w for w in W if (w&7).bit_count()<=1 and (w>>3).bit_count()<=1}
        rect=all((i,j) in R for c in C for i in c if i<3 for j in range(3) if 3+j in c)
        functional=all(sum(i==a for a,b in R)<=1 for i in range(3))
        assert (F==cap)==rect and (not functional or rect)
        counts[0]+=rect;counts[1]+=W!=F;counts[2]+=functional
    assert counts==[127,502,63]
    print('DPT10 certificate passed: 5 splits, 10 covers, 511 masks',counts)
if __name__=='__main__':main()
