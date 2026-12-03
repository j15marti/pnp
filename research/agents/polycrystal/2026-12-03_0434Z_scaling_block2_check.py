"""Exact SAT by 2-port-per-block matching/2-SAT. No SAT oracle."""
import itertools as I, collections as C, random, json, hashlib
import networkx as nx
from polycrystal_cactus import match, pair_gadget, cactus, faithful, original_sat, energy, dpll, discover, fill, measure, brute, BITS

def two_sat(n,clauses):
    G=nx.DiGraph();G.add_nodes_from([x for i in range(1,n+1) for x in (i,-i)])
    for a,b in clauses:G.add_edge(-a,b);G.add_edge(-b,a)
    K=nx.condensation(G);m=K.graph['mapping'];order={v:i for i,v in enumerate(nx.topological_sort(K))}
    if any(m[i]==m[-i] for i in range(1,n+1)):return None
    a={i:int(order[m[i]]>order[m[-i]]) for i in range(1,n+1)}
    assert all((a[abs(x)]==int(x>0)) or (a[abs(y)]==int(y>0)) for x,y in clauses)
    return a

def solve(F,pins):
    groups,Q,cut,q=discover(F,pins);H={x[1] for x in Q if x[0]=='h'};gid={i:j for j,g in enumerate(groups) for i in g}
    R=nx.Graph();R.add_nodes_from(Q);local=[[] for _ in groups]
    p=max([abs(x) for c in F for x in c]+list(pins)+[0])+1;nextid=p+1;porthub={}
    for i,c in enumerate(F):
        g=gid[i];cc=[]
        for x in c:
            if abs(x) not in H:cc.append(x);continue
            z=nextid;nextid+=1;porthub[z]=abs(x);R.add_edge(('g',g),('p',z));R.add_edge(('p',z),('h',abs(x)));cc.append(z if x>0 else -z)
        local[g].append(tuple(cc))
    blocks=[R.edge_subgraph(es).copy() for es in nx.biconnected_component_edges(R)];adj=C.defaultdict(list)
    meta=dict(q=q,forest_cut=len(cut),hubs=len(H),grains=len(groups),max_boundary=max((Q.degree(v) for v in Q if v[0]=='g'),default=0),blocks=len(blocks),max_grain_block_degree=max((d for B in blocks for v,d in B.degree() if v[0]=='g'),default=0),matching_calls=0,scc_calls=0)
    if meta['max_grain_block_degree']>2:return None,None,meta|{'status':'outside'}
    for i,B in enumerate(blocks):
        for v in B:adj[v].append(i)
    def states(v,i):return list(I.product(BITS,repeat=(len(blocks[i][v]) if v[0]=='g' else 1) if i is not None else 0))
    def node(v,parent):
        children=[(i,block(i,v)) for i in adj[v] if i!=parent];out={}
        for b in states(v,parent):
            if v[0]!='g':
                out[b]=None
                for bit in (b if b else BITS):
                    if all(t[(bit,)] is not None for _,t in children):
                        a={v[1]:bit}
                        for _,t in children:a.update(t[(bit,)])
                        out[b]=a;break
                continue
            f=list(local[v[1]]);w=[1]*len(f);pp=dict(pins)|{p:0}
            if parent is not None:pp.update({z[1]:x for z,x in zip(sorted(blocks[parent][v]),b)})
            unary={};const=0
            for i,t in children:
                ns=sorted(blocks[i][v]);vals=[int(t[k] is None) for k in states(v,i)]
                if len(ns)==1:unary[ns[0][1]]=tuple(vals)
                else:
                    a,c=(z[1] for z in ns);cl,wt,k,ua,ub=pair_gadget(a,c,vals,p);f.append(cl);w.append(wt);const+=k;unary[a]=ua;unary[c]=ub
            val,a=match(f,w,pp,unary);meta['matching_calls']+=1
            if val+const!=0:out[b]=None;continue
            for i,t in children:
                k=tuple(a[z[1]] for z in sorted(blocks[i][v]));assert t[k] is not None;a.update(t[k])
            out[b]=a
        return out
    def block(i,parent):
        B=blocks[i];eid={frozenset(e):j for j,e in enumerate(B.edges(),1)}
        def edges(v):return [eid[frozenset((v,z))] for z in sorted(B[v])]
        def lit(e,b):return e if b else -e
        ts={v:node(v,i) for v in B if v!=parent};clauses=[]
        for v,t in ts.items():
            es=edges(v)
            if v[0]=='g':
                for b,a in t.items():
                    if a is None:
                        c=[lit(e,1-x) for e,x in zip(es,b)];clauses.append((c[0],c[-1]))
            else:
                for e in es[1:]:clauses.extend([(es[0],-e),(-es[0],e)])
                for (b,),a in t.items():
                    if a is None:c=lit(es[0],1-b);clauses.append((c,c))
        out={}
        for b in states(parent,i):
            es=edges(parent);ps=[lit(e,x) for e,x in zip(es,b if parent[0]=='g' else b*len(es))]
            z=two_sat(len(eid),clauses+[(x,x) for x in ps]);meta['scc_calls']+=1
            if z is None:out[b]=None;continue
            a={}
            for v,t in ts.items():
                k=tuple(z[e] for e in edges(v)) if v[0]=='g' else (z[edges(v)[0]],);assert t[k] is not None;a.update(t[k])
            out[b]=a
        return out
    a=dict(pins)
    for comp in nx.connected_components(R):
        t=node(min(comp),None)[()]
        if t is None:return False,None,meta|{'status':'exact'}
        a.update(t)
    assert all(a[z]==a[h] for z,h in porthub.items())
    a={x:a[x] for x in {abs(x) for c in F for x in c}}|pins;assert energy(F,[1]*len(F),a)==0
    return True,a,meta|{'status':'exact'}

def build(h,seed,bad=False,kind='ring'):
    F,_,pins=cactus(h,seed,kind);F=F[:-h//2];p=min(pins);rng=random.Random(seed+99);nxt=max(abs(x) for c in F for x in c)+1
    # Each pair of central ports connects to a separate K4 hub core.
    for a in range(1,h,2):
        for x,y in I.combinations((a,a+1,nxt,nxt+1),2):F.append((x,y,p))
        nxt+=2
    ass={abs(x):rng.randrange(2) for c in F for x in c}|pins;out=[]
    for c in F:
        c=tuple(abs(x)*rng.choice((-1,1)) for x in c)
        if energy([c],[1],ass):c=(-c[0],c[1],c[2])
        out.append(c)
    if bad:out.extend((a,b,p) for a,b in I.product((1,-1),(2,-2)))
    return out,pins
if __name__=='__main__':
    tests=0
    for seed in range(40):
        F,p=build(2,seed,seed%2==1);s,a,m=solve(F,p);assert s==(brute(F,[1]*len(F),p)==0);tests+=1
    for seed in range(40):
        F,w,p=cactus(4,seed);s,a,m=solve(F,p);assert s==(brute(F,[1]*len(F),p)==0);tests+=1
    print(json.dumps(dict(exhaustive_labels=tests)),flush=True)
    for kind in ('ring','mixed'):
        for h in (4,16,64):
            for bad in (False,True):
                seed=20261203+h*100+bad;F,p=build(h,seed,bad,kind);w=[1]*len(F)
                (s,a,m),t,mem=measure(lambda:solve(F,p));(b,calls),dt,dm=measure(lambda:dpll(F,p));assert s==(b is not None)==(not bad)
                if b is not None:assert energy(F,w,{abs(x):b.get(abs(x),0) for c in F for x in c})==0
                enc=json.dumps([F,w,p],sort_keys=True,separators=(',',':')).encode();(width,added,rank),ft,fm=measure(lambda:fill(F,p))
                print(json.dumps(dict(kind=kind,h=h,bad=bad,seed=seed,sat=s,Nbits=8*len(enc),sha256=hashlib.sha256(enc).hexdigest(),seconds=t,peak=mem,dpll_s=dt,dpll_peak=dm,dpll_calls=calls,width=width,fill=added,cycle_rank=rank,fill_s=ft,fill_peak=fm,**m)),flush=True)
    for n in (12,18,24,36):
        cnf,F,w,p=faithful(n,20261203+n);s,a,m=solve(F,p);assert s is None;print(json.dumps(dict(kind='3sat',n=n,**m)),flush=True)
