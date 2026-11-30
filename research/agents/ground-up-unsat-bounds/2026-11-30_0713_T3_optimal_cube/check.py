import itertools as it, random, json, hashlib, time, collections, resource, sys
import networkx as nx

def enc(n,C):
    return (f'p cnf {n} {len(C)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in C)).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def truth(l,x):return x[abs(l)] ^ (l<0)
def violation(C,x):return tuple(j for j,c in enumerate(C) if not any(truth(l,x) for l in c))
def balance(n,C):
    cnt=collections.Counter(l for c in C for l in c)
    assert all(cnt[i]==cnt[-i]==2 for i in range(1,n+1))
    assert all(len(c)==len(set(map(abs,c)))==3 for c in C)
    assert len(set(tuple(sorted(c)) for c in C))==len(C) and 3*len(C)==4*n

def optimal_cube(n,C,x,G,exact):
    T=[tuple(abs(l) for l in c if truth(l,x)) for c in C]
    bad={j for j,t in enumerate(T) if not t};F=set(G)
    if exact:F.update(abs(l) for j in bad for l in C[j])
    R={j for j,t in enumerate(T) if t and F.isdisjoint(t)}
    occ=collections.defaultdict(list)
    for j in R:
        for v in T[j]:occ[v].append(j)
    H=nx.Graph();H.add_nodes_from(R)
    for v,js in occ.items():
        assert v not in F and 1<=len(js)<=2
        if len(js)==2:H.add_edge(*js,var=v)
    M=[]
    for comp in nx.connected_components(H):
        if len(comp)>1:M.extend(nx.max_weight_matching(H.subgraph(comp),maxcardinality=True))
    A={H[u][v]['var'] for u,v in M};matched={j for uv in M for j in uv}
    for j in R-matched:A.add(T[j][0])
    assert len(A)==len(R)-len(M)
    fixed=F|A;W=set(range(1,n+1))-fixed
    assert len(W)==n-len(F)-len(R)+len(M)
    assert all(set(t)&fixed for t in T if t)
    if exact:assert all(W.isdisjoint(map(abs,C[j])) for j in bad)
    return W,dict(energy=len(bad),fixed_initial=len(F),R=len(R),mu=len(M),q=len(W),edges=H.number_of_edges(),largest_component=max(map(len,nx.connected_components(H)),default=0))

def brute_cube(n,C,x,G,exact):
    T=[set(abs(l) for l in c if truth(l,x)) for c in C]
    F=set(G)
    if exact:F.update(abs(l) for j,t in enumerate(T) if not t for l in C[j])
    free=sorted(set(range(1,n+1))-F);best=0;checks=0;count=0
    for k in range(1<<len(free)):
        W={v for i,v in enumerate(free) if k>>i&1};checks+=1
        if all(not t or not t<=W for t in T):best=max(best,len(W));count+=1
    return best,checks,count

def stable_cap(n,C,x,G,exact,K):
    T=[tuple(abs(l) for l in c if truth(l,x)) for c in C];F=set(G)
    if exact:F.update(abs(l) for j,t in enumerate(T) if not t for l in C[j])
    V=sorted(set(range(1,n+1))-F);occ=collections.defaultdict(list);d=list(map(len,T))
    for j,t in enumerate(T):
        for v in t:occ[v].append(j)
    count=0;probes=0
    def visit(start):
        nonlocal count,probes
        count+=1
        if count>=K:return
        for i in range(start,len(V)):
            v=V[i];probes+=1
            if any(d[j]<=1 for j in occ[v]):continue
            for j in occ[v]:d[j]-=1
            visit(i+1)
            for j in occ[v]:d[j]+=1
            if count>=K:return
    visit(0)
    return count,probes

def random_root(n,rng):
    slots=[v for i in range(1,n+1) for v in (i,i,-i,-i)]
    while True:
        rng.shuffle(slots);C=[tuple(slots[i:i+3]) for i in range(0,len(slots),3)]
        if all(len(set(map(abs,c)))==3 for c in C) and len({tuple(sorted(c)) for c in C})==len(C):return C

def grid(L):
    g=L*L;v=lambda i,j:6*i+j+1
    C=[(v(i,j),-v(i,(j+1)%6),-v((i+1)%g,j)) for i in range(g) for j in range(6)]
    C += [(v(i,0),v(i,1),v(i,2)) for i in range(g)]
    C += [(v(i,3),v((i+L)%g,4),v(i,5)) for i in range(g)]
    return 6*g,C

def chain_counts(L,emax,forced):
    g=L*L;dp={(0,0):1}
    for i in range(1,g):
        nxt=collections.defaultdict(int)
        for (prev,e),z in dp.items():
            for b in (0,1):
                if i==L and forced and not b:continue
                ee=e+int(b and not prev)
                if ee<=emax:nxt[b,ee]+=z*(1 if i==L or not b else 2)
        dp=nxt
    return [sum(z for (b,h),z in dp.items() if h==e) for e in range(emax+1)]

def chain_word(L,e,forced):
    g=L*L;n=6*g;zeros={g-2*j for j in range(1,e)}
    assert L not in zeros and all(1<i<g-1 for i in zeros)
    U={6*i+2 for i in range(1,g) if i not in zeros}
    if forced:U.add(6*L+1)
    W={6*i+1 for i in range(1,g) if i not in zeros and i!=L}
    x=[0]+[int(i not in U) for i in range(1,n+1)]
    return x,W

def common(extra,sat):
    S=lambda l,a,b,c:[(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
    P=lambda l,a,b,c:[(l[0],a,-b),(l[1],b,c),(l[2],-a,c),(a,-b,-c),(-a,b,-c)]
    F=[tuple(v if not(k>>i)&1 else -v for i,v in enumerate((1,2,3))) for k in range(8)]
    if sat:F[7]=F[0]
    n=3
    for _ in range(extra):F.append((1,n+1,n+2));n+=2
    s,p,q=n+1,n+2,n+3;gn=q;G=[];ts=[]
    for a,b,c in F:
        for _ in range(2):gn+=1;ts.append(gn);G.extend([(s,a,gn),(-gn,b,c)])
    for u in (p,-p):
        for v in (q,-q):G.append((-s,u,v))
    H=[];ports=[];groups=[[] for _ in range(gn+1)];sec=[None];h=0
    for c in G:
        row=[]
        for l in c:
            h+=1;groups[abs(l)].append(h);row.append(h if l>0 else -h);ports.append(-row[-1]);sec.append(abs(l))
        H.append(tuple(row))
    for g in groups:
        if not g:continue
        assert len(g)>=2
        for j,u in enumerate(g):
            v=g[(j+1)%len(g)];a,z=h+1,h+2;h+=2;H.append((-u,v,-a));ports.append(-a);sec.extend(['1','0'])
            for l in ((a,z,z),(a,-z,-z)):
                H.extend(S(l,h+1,h+2,h+3));h+=3;sec.extend(['1','0','0'])
    for i in range(0,len(ports),3):H.extend(P(ports[i:i+3],h+1,h+2,h+3));h+=3;sec.extend(['1','1','1'])
    def lift(x):return [0]+[int(v) if isinstance(v,str) else x[v] for v in sec[1:]]
    x=[0]*(gn+1);x[s]=1;near=lift(x)
    y=[0]*(gn+1);y[1:n+1]=[1]*n
    for j,t in enumerate(ts):y[t]=int(not truth(F[j//2][0],y))
    yes=lift(y) if sat else None
    assert len(violation(H,near))==1
    if sat:assert not violation(F,[0]+[1]*n) and not violation(H,yes)
    else:assert all(any(not any(truth(l,[0]+list(x)) for l in c) for c in F[:8]) for x in it.product((0,1),repeat=3))
    balance(h,H)
    return F,n,H,h,near,yes

def main():
    start=time.perf_counter();rng=random.Random(11307);small=collections.Counter();examples=[]
    for n in (6,9,12):
        for _ in range(12):
            C=random_root(n,rng);balance(n,C);small['roots']+=1
            for _ in range(16):
                x=[0]+[rng.randrange(2) for i in range(n)];G=set(rng.sample(range(1,n+1),rng.randrange(4)))
                bad=set(violation(C,x));small['anchors']+=1
                for exact in (False,True):
                    W,z=optimal_cube(n,C,x,G,exact);b,c,stable=brute_cube(n,C,x,G,exact);assert len(W)==b;small['candidate_masks']+=c;small['optimum_comparisons']+=1
                    K=16;count,probes=stable_cap(n,C,x,G,exact,K);assert count==min(K,stable);small['stable_cap_comparisons']+=1;small['stable_cap_probes']+=probes
                    small['extra_saturation']+=int(2**len(W)<K<=stable)
                    for mask in range(1<<len(W)):
                        y=x[:]
                        for i,v in enumerate(sorted(W)):
                            if mask>>i&1:y[v]^=1
                        b2=set(violation(C,y));assert (b2==bad if exact else b2<=bad);small['cube_words']+=1
    grids=[]
    for L in (2,3,4,5,8,12,16,24,32):
        n,C=grid(L);balance(n,C);g=L*L;rows=[]
        for forced in (False,True):
            G=set(range(1,7))|{6*L+1};counts=chain_counts(L,3,forced)
            U=(2**L-1)*(2**(g-L)-1);T=2**(g+1)-2*g-2;assert counts[1]==(U if forced else T-U)
            for e in range(1,min(3,(g-L-1)//2+1)+1):
                x,W=chain_word(L,e,forced);bad=violation(C,x);assert len(bad)==e and len(W)==g-e-1
                # Check all clause supports, an exact all-subsets certificate.
                assert all(set(map(abs,C[j])).isdisjoint(W) for j in bad)
                assert all(any(truth(l,x) and abs(l) not in W for l in c) for j,c in enumerate(C) if j not in bad)
                assert x[6*L+1]==int(not forced) and all(x[i] for i in range(1,7))
                opt,z=optimal_cube(n,C,x,G,True);assert len(opt)>=len(W)
                rows.append(dict(forced=forced,e=e,chain_q=len(W),opt_q=len(opt),R=z['R'],mu=z['mu'],fixed_initial=z['fixed_initial'],count_bits=counts[e].bit_length(),count_mod=counts[e]%1000000007,capped_n2=min(n*n,counts[e])))
            if L==2:
                brute=[0]*4
                for opts in it.product((0,1,2),repeat=g-1):
                    # 0 none, 1 column1 only, 2 columns0 and1.
                    if (opts[L-1]==2)!=forced:continue
                    x=[0]+[1]*n
                    for i,o in enumerate(opts,1):
                        if o:x[6*i+2]=0
                        if o==2:x[6*i+1]=0
                    e=len(violation(C,x));assert e<4;brute[e]+=1
                assert brute==counts
        grids.append(dict(L=L,n=n,N=8*len(enc(n,C)),sha256=sha(enc(n,C)),rows=rows))
    commons=[]
    for extra in (0,4,16,64,256):
        for sat in (False,True):
            F,n,C,h,near,yes=common(extra,sat);b=enc(h,C);s=enc(n,F);rows=[]
            for kind,x in [('near',near)]+([('sat',yes)] if sat else []):
                W,z=optimal_cube(h,C,x,set(),True);rows.append(dict(kind=kind,**z))
            commons.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),sourceSha256=sha(s),sourceN=8*len(s),sha256=sha(b),N=8*len(b),n=h,m=len(C),nearWitnessSha256=sha(''.join(map(str,near[1:])).encode()),satWitnessSha256=sha(''.join(map(str,yes[1:])).encode()) if sat else None,rows=rows))
    print(json.dumps(dict(small=small,grids=grids,common=commons,elapsed_s=time.perf_counter()-start,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,python=sys.version,networkx=nx.__version__),indent=2))
if __name__=='__main__':main()
