"""Cactus grain-hub contraction. Python 3 + networkx. Prior HFX module for independent baselines."""
import itertools as I, collections as C, random, json, hashlib, time, tracemalloc
import networkx as nx
from polycrystal_hub_forest import energy, brute, dpll, fill, measure, discover, ring
BITS=(0,1)

def match(F,w,pins,unary):
    G=nx.Graph(); mandatory=set(); occ=C.defaultdict(list); base=0
    for i,(c,v) in enumerate(zip(F,w)):
        k=sum(pins[abs(x)]^(x<0) for x in c if abs(x) in pins)
        free=[x for x in c if abs(x) not in pins]
        R=lambda j:v*int(0<j<len(c));base+=R(k)
        for j,x in enumerate(free):
            p=('p',i,j);mandatory.add(p);occ[abs(x)].append((p,int(x<0)))
            for l in range(len(free)):G.add_edge(p,('s',i,l),w=R(k+l+1)-R(k+l))
    for x,ports in occ.items():
        if len(ports)==1:
            p,s=ports[0];G.add_edge(p,('d',x),w=0)
        elif len(ports)==2:
            (p,s),(q,t)=ports
            if s==t:G.add_edge(p,q,w=0)
            else:
                z=('z',x);mandatory.add(z);G.add_edge(p,z,w=0);G.add_edge(q,z,w=0)
        else:raise ValueError('not read twice')
    # Charge a unary cost on exactly one occurrence, including the both-false edge.
    extra=0
    for x,cost in unary.items():
        if x in pins:extra+=cost[pins[x]];continue
        p,s=occ[x][0]
        for q in G[p]:G[p][q]['w']-=cost[int(q[0]=='s')^s]
    B=1+2*sum(abs(d['w']) for _,_,d in G.edges(data=True))
    for p,q,d in G.edges(data=True):d['weight']=d['w']+B*((p in mandatory)+(q in mandatory))
    pairs=nx.max_weight_matching(G);mate={p:q for a,b in pairs for p,q in ((a,b),(b,a))}
    assert mandatory<=mate.keys();a=dict(pins)
    for x,ports in occ.items():
        b={int(mate[p][0]=='s')^s for p,s in ports};assert len(b)==1;a[x]=b.pop()
    val=energy(F,w,a)+sum(cost[a[x]] for x,cost in unary.items())
    assert val==sum(w)-base-sum(G.edges[e]['w'] for e in pairs)+extra
    return val,a

def pair_gadget(a,b,f,p):
    # f order 00,01,10,11; one pinned NAE plus two unary terms and constant.
    delta=f[0]-f[1]-f[2]+f[3];v=abs(delta)
    c=(-a,-b,p) if delta>=0 else (-a,b,p)
    z=[f[2*x+y]-v*int(x==1 and y==int(delta>=0)) for x,y in I.product(BITS,repeat=2)]
    assert z[0]+z[3]==z[1]+z[2]
    return c,v,z[0],(0,z[2]-z[0]),(0,z[1]-z[0])

def solve(F,w,pins):
    assert all(v>=0 for v in w)
    groups,Q,cut,q=discover(F,pins);H={x[1] for x in Q if x[0]=='h'}
    gid={i:j for j,g in enumerate(groups) for i in g}
    # Subdivide incidence multiedges to preserve separate local ports.
    R=nx.Graph();R.add_nodes_from(Q);local=[[] for _ in groups];ww=[[] for _ in groups]
    p=max([abs(x) for c in F for x in c]+list(pins)+[0])+1;nextid=p+1;porthub={}
    for i,c in enumerate(F):
        g=gid[i];cc=[]
        for x in c:
            if abs(x) not in H:cc.append(x);continue
            z=nextid;nextid+=1;porthub[z]=abs(x)
            R.add_edge(('g',g),('p',z));R.add_edge(('p',z),('h',abs(x)))
            cc.append(z if x>0 else -z)
        local[g].append(tuple(cc));ww[g].append(w[i])
    blocks=[R.edge_subgraph(es).copy() for es in nx.biconnected_component_edges(R)]
    meta=dict(q=q,forest_cut=len(cut),hubs=len(H),grains=len(groups),max_boundary=max((Q.degree(v) for v in Q if v[0]=='g'),default=0),blocks=len(blocks),cycles=0,matching_calls=0,block_states=0,grain_states=0)
    for B in blocks:
        if B.number_of_edges()==1:continue
        if any(d!=2 for _,d in B.degree()):return None,None,meta|{'status':'noncactus'}
        meta['cycles']+=1
    adj=C.defaultdict(list)
    for i,B in enumerate(blocks):
        for v in B:adj[v].append(i)
    INF=sum(w)+1
    def combine(a,b):
        if a is None or b is None:return None
        return a[0]+b[0],a[1]|b[1]
    def best(xs):return min((x for x in xs if x is not None),key=lambda x:x[0],default=None)
    def node(v,parent):
        # A table indexed by the bits on the 0, 1 or 2 edges to the parent block.
        pn=sorted(blocks[parent][v]) if parent is not None else []
        children=[(i,sorted(blocks[i][v]),block(i,v)) for i in adj[v] if i!=parent]
        out={}
        for b in I.product(BITS,repeat=len(pn)):
            if v[0]!='g':
                candidates=[]
                for bit in BITS:
                    if any(x!=bit for x in b):continue
                    ans=(0,{v[1]:bit})
                    for i,ns,t in children:ans=combine(ans,t[(bit,)*len(ns)])
                    candidates.append(ans)
                out[b]=best(candidates);continue
            meta['grain_states']+=1
            f=list(local[v[1]]);weights=list(ww[v[1]]);pp=dict(pins)|{p:0}|{z[1]:x for z,x in zip(pn,b)}
            unary={};const=0
            for i,ns,t in children:
                vals=[INF if t[k] is None else t[k][0] for k in I.product(BITS,repeat=len(ns))]
                if len(ns)==1:unary[ns[0][1]]=tuple(vals)
                else:
                    a,c=(z[1] for z in ns);cl,wt,k,ua,ub=pair_gadget(a,c,vals,p)
                    f.append(cl);weights.append(wt);const+=k;unary[a]=ua;unary[c]=ub
            val,a=match(f,weights,pp,unary);meta['matching_calls']+=1;val+=const
            if val>=INF:out[b]=None;continue
            ans=(val,a)
            for i,ns,t in children:
                k=tuple(a[z[1]] for z in ns);assert t[k] is not None
                ans=(val,ans[1]|t[k][1])
            out[b]=ans
        return out
    def block(i,v):
        B=blocks[i];ns=sorted(B[v]);out={}
        if len(ns)==1:
            t=node(ns[0],i);meta['block_states']+=2;return t
        # Remove v, leaving a path. Compute each vertex table once.
        path=nx.shortest_path(nx.restricted_view(B,[v],[]),ns[0],ns[1]);tables={z:node(z,i) for z in path}
        for b,c in I.product(BITS,repeat=2):
            dp={b:(0,{})};prev=v
            for j,z in enumerate(path):
                nxt=path[j+1] if j+1<len(path) else v
                nd={};order=sorted(B[z])
                for y in BITS:
                    if nxt==v and y!=c:continue
                    nd[y]=best(combine(ans,tables[z][tuple({prev:x,nxt:y}[k] for k in order)]) for x,ans in dp.items())
                dp=nd;prev=z
            out[b,c]=dp.get(c);meta['block_states']+=1
        return out
    ans=(0,{})
    for comp in nx.connected_components(R):ans=combine(ans,node(min(comp),None)[()])
    assert ans is not None;val,a=ans
    assert all(a[z]==a[h] for z,h in porthub.items())
    a={x:a[x] for x in {abs(x) for c in F for x in c}}|pins
    assert energy(F,w,a)==val
    return val,a,meta|{'status':'exact'}

def cactus(h,seed,kind='ring',hostile=False):
    F,w,pins=ring(h,seed,0,kind);rng=random.Random(seed+1);p=min(pins)
    # h/2 hub-disjoint cycles sharing the central matching grain.
    for a in range(1,h,2):F.append((a*rng.choice((-1,1)),(a+1)*rng.choice((-1,1)),p));w.append(rng.randint(1,5))
    if hostile:F.append((1,3,p));w.append(2)
    return F,w,pins

def faithful(n,seed):
    rng=random.Random(seed);m=round(4.26*n);C=[tuple(x*rng.choice((-1,1)) for x in rng.sample(range(1,n+1),3)) for _ in range(m)]
    g=n+m+1;F=[]
    for i,(a,b,c) in enumerate(C):u=n+i+1;F.extend([(a,b,u),(-u,c,g)])
    return C,F,[1]*len(F),{g:0}

def original_sat(C):
    def rec(cs):
        while cs:
            if any(not c for c in cs):return False
            l=next((c[0] for c in cs if len(c)==1),None)
            if l is None:break
            cs=[tuple(x for x in c if x!=-l) for c in cs if l not in c]
        if not cs:return True
        return any(rec([tuple(x for x in c if x!=-l) for c in cs if l not in c]) for l in (cs[0][0],-cs[0][0]))
    return rec(C)

def main():
    # All integer binary tables in [-1,2]^4, direct gadget semantics.
    ncheck=0
    for f in I.product(range(-1,3),repeat=4):
        cl,w,k,ua,ub=pair_gadget(1,2,f,3)
        for x,y in I.product(BITS,repeat=2):assert energy([cl],[w],{1:x,2:y,3:0})+k+ua[x]+ub[y]==f[2*x+y];ncheck+=1
    small=positive=parallel=0
    for seed in range(48):
        F,w,pins=cactus(4,seed);v,a,m=solve(F,w,pins);assert v==brute(F,w,pins);small+=1;positive+=v>0
        # One hub with two occurrences in one grain, and a separate pinned leaf.
        F=[(1,2,4),(-1,2,5),(1,4,5)];w=[1+seed%4,2,3];pins={4:seed%2,5:(seed//2)%2}
        v,a,m=solve(F,w,pins);assert v==brute(F,w,pins);parallel+=1
    print(json.dumps(dict(binary_table_checks=ncheck,small_exact=small,positive=positive,parallel_exact=parallel,networkx=nx.__version__)),flush=True)
    for kind in ('ring','mixed'):
        for h in (4,8,16,32,64):
            seed=20261203+100*h+(kind=='mixed');F,w,pins=cactus(h,seed,kind)
            report(F,w,pins,kind,h,seed)
    for h in (8,16):
        seed=20261203+200*h;F,w,pins=cactus(h,seed,'mixed',True);report(F,w,pins,'overlap',h,seed)
    for n in (12,18,24,36):
        seed=20261203+n;C,F,w,pins=faithful(n,seed);a=original_sat(C);r=report(F,w,pins,'3sat',n,seed,original=C);assert a==r

def report(F,w,pins,kind,h,seed,original=None):
    enc=json.dumps([F,w,pins],sort_keys=True,separators=(',',':')).encode();src=enc if original is None else json.dumps(original,separators=(',',':')).encode()
    (v,a,m),dt,peak=measure(lambda:solve(F,w,pins));(b,calls),st,sm=measure(lambda:dpll(F,pins));sat=b is not None
    if sat:assert energy(F,w,{abs(x):b.get(abs(x),0) for c in F for x in c})==0
    if v is not None:assert (v==0)==sat
    (width,added,rank),ft,fm=measure(lambda:fill(F,pins))
    print(json.dumps(dict(kind=kind,seed=seed,size=h,Nbits=8*len(src),sha256=hashlib.sha256(src).hexdigest(),compiled_Nbits=8*len(enc),compiled_sha256=hashlib.sha256(enc).hexdigest(),opt=v,sat=sat,seconds=dt,peak=peak,dpll_s=st,dpll_peak=sm,dpll_calls=calls,fill_s=ft,fill_peak=fm,width=width,fill=added,cycle_rank=rank,**m)),flush=True);return sat

if __name__=='__main__':main()
