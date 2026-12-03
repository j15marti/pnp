import itertools as it, random, sys, json, time, resource, subprocess
from collections import deque

def assignments(v):
    v=tuple(sorted(v))
    for bits in it.product((0,1),repeat=len(v)):
        yield {x for x,b in zip(v,bits) if b}

def solve(grains, initial=(), branch=True):
    # grain = (boundary set, exact pin-test returning witness or None)
    calls=nodes=0
    def test(i,pos,neg=()):
        nonlocal calls
        calls+=1
        return grains[i][1](set(pos),set(neg))
    def search(seed):
        nonlocal nodes
        nodes+=1
        seed=set(seed)
        while True:
            before=len(seed)
            for i,(B,_) in enumerate(grains):
                p=seed&B
                if test(i,p) is None: return False,None
                for x in sorted(B-p):
                    if test(i,p,{x}) is None: seed.add(x)
                p=seed&B; zeros=B-p
                if test(i,p,zeros) is None:
                    if not branch: return None,None
                    # Guarded positive disjunction; minimize zeros by pin deletion.
                    C=set(zeros)
                    for x in sorted(zeros):
                        if test(i,p,C-{x}) is None: C.remove(x)
                    assert C
                    for x in sorted(C):
                        ok,w=search(seed|{x})
                        if ok: return ok,w
                    return False,None
            if len(seed)==before:
                witnesses=[test(i,seed&B,B-seed) for i,(B,_) in enumerate(grains)]
                assert all(w is not None for w in witnesses)
                return True,set(seed).union(*witnesses)
    ok,w=search(initial)
    return ok,w,calls,nodes

def table_oracle(rows):
    return lambda p,n: next((s for s in rows if p<=s and not s&n),None)

def horn_oracle(clauses):
    rules=[]
    for c in clauses:
        pos=[x for x in c if x>0]; assert len(pos)<=1
        rules.append((set(-x for x in c if x<0),pos[0] if pos else None))
    def test(p,n):
        s=set(p)
        if s&n: return None
        while True:
            size=len(s)
            for a,h in rules:
                if a<=s:
                    if h is None or h in n: return None
                    s.add(h)
            if len(s)==size: return s
    return test

def satisfied(c,s):return any((x>0)==(abs(x) in s) for x in c)

def regression():
    rng=random.Random(1948); count=0; unknown=0; sat=0; horn=0
    for trial in range(600):
        n=rng.randint(2,7); gs=[]; original=[]
        for j in range(rng.randint(1,6)):
            B=set(rng.sample(range(1,n+1),rng.randint(1,min(4,n))))
            rows=[a for a in assignments(B) if rng.random()<.6]
            if trial%2==0:
                rows=set(map(frozenset,rows))
                while True:
                    nxt=rows|{a&b for a in rows for b in rows}
                    if nxt==rows: break
                    rows=nxt
                rows=list(map(set,rows))
            original.append((B,rows)); gs.append((B,table_oracle(rows)))
        truth=any(all(s&B in rows for B,rows in original) for s in assignments(range(1,n+1)))
        ok,w,calls,nodes=solve(gs); assert ok==truth
        if ok: assert all(w&B in rows for B,rows in original);sat+=1
        ok2,w2,_,_=solve(gs,branch=False)
        if ok2 is None: unknown+=1
        else: assert ok2==truth
        if trial%2==0: assert ok2==truth;horn+=1
        count+=1
    print(json.dumps(dict(regression=count,meet_closed=horn,sat=sat,nonbranch_unknown=unknown,discrepancies=0)))

def bfs_tree(r):
    root=(0,0); queue=deque([root]); seen={root}; edges=[]; order=[]
    while queue and len(order)<r:
        x,y=queue.popleft(); order.append((x,y))
        for v in [(x-1,y),(x+1,y),(x,y+(1 if (x+y)%2==0 else -1))]:
            if v not in seen: seen.add(v);queue.append(v);edges.append(((x,y),v))
    ids={p:i for i,p in enumerate(order)}
    return [(ids[a],ids[b]) for a,b in edges if b in ids]

def formula(r,unsat):
    # Build OR leaf requirements and AND aggregation along outward BFS tree.
    edges=bfs_tree(r); children=[[] for _ in range(r)]
    for a,b in edges: children[a].append(b)
    a=[2*i+1 for i in range(r)]; b=[2*i+2 for i in range(r)]
    z=2*r+1; nextvar=z+1; outs=[z]+[z+1+i for i in range(r-1)]; nextvar=z+r
    core=[]
    for i in range(r):
        local=nextvar;nextvar+=1
        core.extend([(-a[i],local),(-b[i],local)])
        antecedents=[local]+[outs[c] for c in children[i]]
        while len(antecedents)>2:
            t=nextvar;nextvar+=1
            core.append((-antecedents[0],-antecedents[1],t));antecedents=[t]+antecedents[2:]
        core.append(tuple(-x for x in antecedents)+(outs[i],))
    seeds=[(x,) for x in a]; sink=[(-z if unsat else z,)]
    blocks=[core]+[[c] for c in seeds]+[sink]; boundaries=[set(a+b+[z])]+[{x} for x in a]+[{z}]
    # Exact distinct-variable 3-CNF padding, private variables; then NAE source.
    source=[]; pad=[]
    for block in blocks:
        for c in block:
            extra=tuple(range(nextvar,nextvar+3-len(c)));nextvar+=len(extra);pad+=list(extra)
            for signs in it.product((-1,1),repeat=len(extra)):
                source.append(c+tuple(s*x for s,x in zip(signs,extra)))
    g=nextvar;nextvar+=1;triangles=[]
    for aa,bb,cc in source:
        u=nextvar;nextvar+=1;triangles.extend([(aa,bb,u),(-u,cc,g)])
    return blocks,boundaries,source,triangles,g,z

def verify(w,source,triangles,g):
    assert g not in w and all(satisfied(c,w) for c in source)
    def nae(c,s): return len({(x>0)==(abs(x) in s) for x in c})==2
    for i in range(0,len(triangles),2):
        c,d=triangles[i:i+2];u=c[2]
        if not (nae(c,w) and nae(d,w)):w.add(u)
        assert nae(c,w) and nae(d,w)

def benchmark(r,unsat,method):
    resource.setrlimit(resource.RLIMIT_CPU,(2,3));resource.setrlimit(resource.RLIMIT_AS,(1024*1024**2,)*2)
    start=time.process_time();blocks,Bs,source,triangles,g,z=formula(r,unsat)
    gs=[(B,horn_oracle(c)) for B,c in zip(Bs,blocks)]
    rows=0
    if method=='table':
        compiled=[]
        for B,test in gs:
            rr=[]
            for s in assignments(B):
                w=test(s,B-s)
                if w is not None: rr.append(s)
            rows+=len(rr);compiled.append((B,table_oracle(rr)))
        ok,w,calls,nodes=solve(compiled)
        if ok:
            w=set(w).union(*(test(w&B,B-w) for B,test in gs))
    else:
        ok,w,calls,nodes=solve(gs)
    assert ok != unsat
    if ok: verify(w,source,triangles,g)
    print(json.dumps(dict(r=r,unsat=unsat,method=method,status='complete',seconds=time.process_time()-start,calls=calls,nodes=nodes,rows=rows,source_clauses=len(source),triangles=len(triangles),boundary=2*r+1)))

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='worker':benchmark(int(sys.argv[2]),bool(int(sys.argv[3])),sys.argv[4])
    elif len(sys.argv)>1 and sys.argv[1]=='regression':regression()
    else:
        regression()
        for r in [1,3,5,7,10,32,128,256]:
            for unsat in [0,1]:
                for method in ['least','table'] if r<=10 else ['least']:
                    p=subprocess.run([sys.executable,__file__,'worker',str(r),str(unsat),method],capture_output=True,text=True)
                    print(p.stdout.strip() if p.returncode==0 else json.dumps(dict(r=r,unsat=bool(unsat),method=method,status='incomplete',returncode=p.returncode,error=p.stderr[-300:])),flush=True)
