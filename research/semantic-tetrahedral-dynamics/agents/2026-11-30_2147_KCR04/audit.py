"""KCR04 rational-chart and signed-cut replay. Python 3, SymPy, NetworkX."""
import itertools as it, collections, hashlib, json, random
import networkx as nx
import sympy as sp

def prism(n): return [tuple(sorted(((i-1)%n,i,(i+1)%n))) for i in range(n)]
def grid(k):
    C=[tuple(24*t+x for x in c) for t in range(k*k) for c in prism(24)]
    for i in range(k):
        for j in range(k):
            for di,dj,p,q in [(0,1,2,14),(1,0,8,20)]:
                if i+di>=k or j+dj>=k:continue
                a=24*(k*i+j)+p;b=24*(k*(i+di)+j+dj)+q;u=a+1;v=b+1
                C[u]=tuple(sorted([x for x in C[u] if x!=a]+[b]));C[v]=tuple(sorted([x for x in C[v] if x!=b]+[a]))
    return C

def ring(sizes):
    off=[0]
    for n in sizes:off.append(off[-1]+n)
    return [tuple(sorted((off[(j-1)%len(sizes)]+1 if i==0 else off[(j+1)%len(sizes)] if i==1 else off[j]+i, off[j]+(i-1)%n,off[j]+(i+1)%n))) for j,n in enumerate(sizes) for i in range(n)]
def bary(faces):
    tris=[]
    for i,f in enumerate(faces):
        for a,b in it.permutations(f,2):tris.append([('v',a),('e',*sorted((a,b))),('f',i)])
    d=collections.defaultdict(list)
    for i,t in enumerate(tris):
        for e in it.combinations(t,2):d[tuple(sorted(e))].append(i)
    G=nx.Graph();G.add_edges_from(tuple(a) for a in d.values());col=nx.bipartite.color(G)
    X={v:i for i,v in enumerate(sorted(v for v in G if col[v]==0))}
    return [tuple(sorted(X[w] for w in G[v])) for v in sorted(v for v in G if col[v]==1)]
def exact_cover(C):
    n=len(C);masks=[0]*n
    for i,c in enumerate(C):
        for x in c:masks[x]|=1<<i
    calls=0
    def rec(rem):
        nonlocal calls;calls+=1
        if not rem:return 1
        cand=min(([x for x in C[i] if masks[x]&rem==masks[x]] for i in range(n) if rem>>i&1),key=len)
        return sum(rec(rem^masks[x]) for x in cand)
    return rec((1<<n)-1),calls

def chart(C):
    n=len(C);M=sp.zeros(n,n+1)
    for i,c in enumerate(C):
        for j in c:M[i,j]=1
        M[i,n]=1
    R,p=M.rref();assert n not in p
    free=[j for j in range(n) if j not in p];f={j:i for i,j in enumerate(free)};piv={j:i for i,j in enumerate(p)}
    cs=[];K=[]
    for j in range(n):
        if j in f:cs.append(sp.Integer(0));K.append([sp.Integer(int(i==f[j])) for i in range(len(free))])
        else:cs.append(R[piv[j],n]);K.append([-R[piv[j],v] for v in free])
    return cs,K
def qubo(c,K):
    r=len(K[0]);const=sum(x*(x-1) for x in c);a=[0]*r;b={}
    for x,row in zip(c,K):
        assert x.q==1 and all(y.q==1 for y in row)
        nz=[(i,int(y)) for i,y in enumerate(row) if y]
        for i,y in nz:a[i]+=y*y+(2*int(x)-1)*y
        for (i,y),(j,z) in it.combinations(nz,2):b[i,j]=b.get((i,j),0)+2*y*z
    return int(const),a,{k:v for k,v in b.items() if v}
def gauge(r,b,removed):
    adj=[[] for _ in range(r)]
    for (i,j),v in b.items():
        if i not in removed and j not in removed:
            t=int(v>0);adj[i].append((j,t));adj[j].append((i,t))
    g={}
    for i in range(r):
        if i in removed or i in g:continue
        g[i]=0;q=[i]
        for u in q:
            for v,t in adj[u]:
                if v in g:
                    if g[v]!=(g[u]^t):return None
                else:g[v]=g[u]^t;q.append(v)
    return g
def cutsolve(C0,a,b,pins,g):
    r=len(a);base=[pins[i] if i in pins else g[i] for i in range(r)];sg=[0 if i in pins else 1-2*g[i] for i in range(r)]
    cc=C0+sum(v*x for v,x in zip(a,base));aa=[v*s for v,s in zip(a,sg)];bb={}
    for (i,j),v in b.items():
        cc+=v*base[i]*base[j];aa[i]+=v*sg[i]*base[j];aa[j]+=v*sg[j]*base[i]
        w=v*sg[i]*sg[j]
        if w:assert w<0;bb[i,j]=w
    H=nx.DiGraph();H.add_nodes_from(['s','t']+list(g));d=[2*x for x in aa];offset=2*cc
    for (i,j),v in bb.items():d[i]+=v;d[j]+=v;H.add_edge(i,j,capacity=-v);H.add_edge(j,i,capacity=-v)
    for i in g:
        if d[i]>=0:H.add_edge(i,'t',capacity=d[i])
        else:H.add_edge('s',i,capacity=-d[i]);offset+=d[i]
    val,(S,T)=nx.minimum_cut(H,'s','t',capacity='capacity');z=[base[i]+sg[i]*int(i in S) for i in range(r)]
    score=C0+sum(v*x for v,x in zip(a,z))+sum(v*z[i]*z[j] for (i,j),v in b.items());assert 2*score==val+offset
    return score,z

def run(C,cap=2):
    n=len(C);G=nx.Graph();G.add_edges_from((('c',i),('x',j)) for i,c in enumerate(C) for j in c);assert len(G)==2*n and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
    raw=json.dumps(C,separators=(',',':')).encode();c,K=chart(C);r=len(K[0]);ref,calls=exact_cover(C) if n<=100 else (None,None)
    out=dict(n=n,N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),r=r,ref=ref,ref_calls=calls)
    frac={j for row in K for j,x in enumerate(row) if x.q!=1};out['fractional_guard']=len(frac)
    if len(frac)>cap:out['status']='DECLINE_FRAC';return out
    tests=0;cuts=0;best=None;maxg=0;badfrac=0
    for word in it.product((0,1),repeat=len(frac)):
        pins=dict(zip(sorted(frac),word));keep=[j for j in range(r) if j not in pins];cc=[x+sum(row[j]*v for j,v in pins.items()) for x,row in zip(c,K)];KK=[[row[j] for j in keep] for row in K]
        if any(x.q!=1 for x in cc):badfrac+=1;continue
        C0,a,b=qubo(cc,KK);rr=len(keep);guard=None
        for s in range(cap-len(frac)+1):
            for rem in it.combinations(range(rr),s):
                tests+=1;g=gauge(rr,b,set(rem))
                if g is not None:guard=rem;break
            if guard is not None:break
        if guard is None:out.update(status='DECLINE_SIGN',tests=tests,cuts=cuts);return out
        maxg=max(maxg,len(guard))
        for w in it.product((0,1),repeat=len(guard)):
            val,z=cutsolve(C0,a,b,dict(zip(guard,w)),g);cuts+=1
            if best is None or val<best:best=val
            x=[q+sum(v*bit for v,bit in zip(row,z)) for q,row in zip(cc,KK)]
            assert val==sum(y*(y-1) for y in x) and val>=0 and all(sum(x[j] for j in cl)==1 for cl in C)
            if val==0:assert all(y in (0,1) for y in x)
    status='SAT' if best==0 else 'UNSAT';assert ref is None or bool(ref)==(status=='SAT');out.update(status=status,min_penalty=best,tests=tests,cuts=cuts,sign_guard=maxg,nonintegral_branches=badfrac);return out
def main():
    rng=random.Random(8831);cases=[]
    for n in (6,8,12,18,24,30,60):cases.append(('prism'+str(n),prism(n)))
    for k in (2,3):cases.append(('grid'+str(k),grid(k)))
    for t in (1,2,3):
        r=3*t+1
        for d in (0,1):cases.append((f'ring{t}_{d}',ring([4]*(r-d)+[8]+[4]*(r+d)+[8])))
    for t in range(24):
        F=[(0,1,2),(0,1,3),(0,2,3),(1,2,3)]
        for v in range(4,4+t%7):
            a,b,c=F.pop(rng.randrange(len(F)));F += [(a,b,v),(b,c,v),(c,a,v)]
        cases.append((f'bary{t}',bary(F)))
    for name,C in cases:
        result=run(C);result['case']=name;print(json.dumps(result),flush=True)
    for k,cap in [(3,5),(4,6),(5,4)]: print(json.dumps(run(grid(k),cap)),flush=True)
    print('grid3 exact cover',exact_cover(grid(3)))
if __name__=='__main__':main()
