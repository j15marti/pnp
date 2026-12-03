"""Boundary T-join metric certificate, independently compared with brute force.
Python 3, networkx. Seed 20261203. No SAT oracle."""
import random, itertools
from collections import defaultdict
import networkx as nx

def edge(a,b): return tuple(sorted((a,b)))
def face_edges(f): return [edge(a,b) for a,b in zip(f,f[1:]+f[:1])]

def compile_disk(b, faces, J):
    # The outer ring is already present; it may have nonzero couplings.
    ring=face_edges(tuple(range(b)))
    fs=faces+[tuple(range(b))]
    inc=defaultdict(list)
    for i,f in enumerate(fs):
        for e in face_edges(f): inc[e].append(i)
    assert set(inc)==set(J) and all(len(x)==2 for x in inc.values())
    T=set()
    for i,f in enumerate(fs):
        if sum(J[e]>0 for e in face_edges(f))%2: T.add(i)
    D=nx.Graph();D.add_nodes_from(range(len(fs)))
    for e,(i,j) in inc.items():
        if e in ring: continue
        w=2*abs(J[e])
        if not D.has_edge(i,j) or w<D[i][j]['weight']:
            D.add_edge(i,j,weight=w,primal=e)
    R=[tuple(inc[e]) for e in ring]
    A=T.union(*(set(x) for x in R))
    dist={}; paths={}
    for i in sorted(A):
        ds,ps=nx.single_source_dijkstra(D,i)
        for j in A:
            if j>i and j in ds:
                dist[i,j]=ds[j]; paths[i,j]=[D[u][v]['primal'] for u,v in zip(ps[j],ps[j][1:])]
    return ring,R,T,dist,paths

def solve(b, J, cert, s):
    ring,R,T,dist,paths=cert; T=set(T); defect=set()
    for e,(i,j) in zip(ring,R):
        a,c=e; bad=(s[a]*s[c] != (-1 if J[e]>0 else 1))
        if bad: T.symmetric_difference_update((i,j)); defect.add(e)
    H=nx.Graph();H.add_nodes_from(T)
    for (i,j),w in dist.items():
        if i in T and j in T: H.add_edge(i,j,weight=w)
    mat=nx.min_weight_matching(H)
    assert 2*len(mat)==len(T)
    cost=-sum(map(abs,J.values()))+sum(2*abs(J[e]) for e in defect)
    for i,j in mat:
        ij=edge(i,j);cost+=dist[ij]; defect.symmetric_difference_update(paths[ij])
    assert cost==-sum(map(abs,J.values()))+sum(2*abs(J[e]) for e in defect)
    G=nx.Graph(); G.add_edges_from(J); spins={0:s[0]}; stack=[0]
    while stack:
        u=stack.pop()
        for v in G[u]:
            e=edge(u,v); val=spins[u]*(-1 if J[e]>0 else 1)*(-1 if e in defect else 1)
            if v in spins: assert spins[v]==val
            else: spins[v]=val;stack.append(v)
    assert tuple(spins[i] for i in range(b))==s
    assert sum(w*spins[u]*spins[v] for (u,v),w in J.items())==cost
    return cost

def brute(b,J,s,n):
    return min(sum(w*x[u]*x[v] for (u,v),w in J.items()) for tail in itertools.product((-1,1),repeat=n-b) for x in [s+tail])

def main():
    rng=random.Random(20261203); cases=0; assignments=0; max_marks=0
    for _ in range(180):
        b=rng.randint(3,8); n=b+1; faces=[(i,(i+1)%b,b) for i in range(b)]
        for j in range(rng.randint(0,4)):
            a,c,d=faces.pop(rng.randrange(len(faces)));faces.extend([(a,c,n),(c,d,n),(d,a,n)]);n+=1
        J={e:rng.randint(-5,5) for f in faces for e in face_edges(f)}
        # Include both signed weighted ring cases and pure zero-weight auxiliary rings.
        if _%2==0:
            for e in face_edges(tuple(range(b))): J[e]=0
        cert=compile_disk(b,faces,J);max_marks=max(max_marks,len(cert[2].union(*(set(x) for x in cert[1]))))
        for tail in itertools.product((-1,1),repeat=b-1):
            s=(1,)+tail; assert solve(b,J,cert,s)==brute(b,J,s,n);assignments+=1
        cases+=1
    # Faithful 3SAT-to-two-NAE pointwise clause minimum.
    def nae(*v):return int(len(set(v))==1)
    for a,b,c in itertools.product((0,1),repeat=3):
        assert min(nae(a,b,u)+nae(1-u,c,0) for u in (0,1))==int(not(a or b or c))
    print(f'disk_graphs={cases} boundary_assignments={assignments} reconstructed_optima={assignments} max_marked_faces={max_marks} clause_cases=8 discrepancies=0')
if __name__=='__main__': main()

def test_seams():
    rng=random.Random(3112026); checks=0
    for _ in range(100):
        faces=[(i,(i+1)%4,4) for i in range(4)]
        ring=face_edges((0,1,2,3))
        J=[{e:(0 if e in ring else rng.randint(-7,7)) for f in faces for e in face_edges(f)} for j in range(2)]
        cert=[compile_disk(4,faces,j) for j in J]
        D=nx.Graph(); T=set(); ports=[]
        for z,(rr,R,F,dist,paths) in enumerate(cert):
            T.update((z,i) for i in F if i!=4)
            for (i,j),w in dist.items():
                if i!=4 and j!=4:D.add_edge((z,i),(z,j),weight=w)
            ports.append({e:(z,next(i for i in p if i!=4)) for e,p in zip(rr,R)})
        # Seam path 0-1-2 in both local labelings; maps to same physical path.
        for e in [(0,1),(1,2)]: D.add_edge(ports[0][e],ports[1][e],weight=0)
        mp=[(0,4,1,2,5),(0,4,1,3,6)] # global boundary 0,1,2,3; shared mid 4
        joint=defaultdict(int)
        for z in range(2):
            for (i,j),w in J[z].items():joint[edge(mp[z][i],mp[z][j])]+=w
        for tail in itertools.product((-1,1),repeat=3):
            s=(1,)+tail; U=set(T)
            for z in range(2):
                for e in [(2,3),(0,3)]:
                    i,j=e
                    if s[mp[z][i]]!=s[mp[z][j]]:U.symmetric_difference_update([ports[z][e]])
            H=nx.Graph();H.add_nodes_from(U)
            for i,j in itertools.combinations(sorted(U),2):H.add_edge(i,j,weight=nx.shortest_path_length(D,i,j,weight='weight'))
            mat=nx.min_weight_matching(H);assert 2*len(mat)==len(U)
            value=-sum(abs(w) for jj in J for w in jj.values())+sum(H[i][j]['weight'] for i,j in mat)
            assert value==brute(4,joint,s,7); checks+=1
    print(f'seam_pairs=100 seam_boundary_checks={checks} discrepancies=0')

if __name__=='__main__':test_seams()
