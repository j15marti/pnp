from balanced_uniformity import gen,dimacs,sha,audit,source_dec
from collections import defaultdict,Counter
import itertools,json,time

def eval_lit(l,x):return x[abs(l)]==(l>0)
def canon(c):
    s=set(c)
    if any(-l in s for l in s):return None
    return tuple(sorted(s))

def project(B):
    inc=defaultdict(set);same=defaultdict(list)
    for i,c in enumerate(B):
        same[tuple(sorted(map(abs,c)))].append(i)
        for l in c:inc[abs(l)].add(i)
    used=set();priv=set();boundary=set();blocks=[];out=[];visits=0;rows=0;probes=0
    for V,ids in sorted(same.items()):
        if len(ids)<2:continue
        probes+=1
        I=set().union(*(inc[v] for v in V))
        if len(I)!=5 or I&used or set(V)&boundary:continue
        local=[B[i] for i in sorted(I)]
        ext=sorted({abs(l) for c in local for l in c}-set(V))
        if len(ext)>3 or set(ext)&priv:continue
        tab={}
        for e in itertools.product([0,1],repeat=len(ext)):
            x=dict(zip(ext,e));rows+=1
            for w in itertools.product([0,1],repeat=3):
                x.update(zip(V,w));visits+=1
                if all(any(eval_lit(l,x) for l in c) for c in local):
                    tab[e]=w;break
            if e not in tab:out.append(tuple(-v if b else v for v,b in zip(ext,e)))
        blocks.append((V,ext,tab));priv.update(V);boundary.update(ext);used.update(I)
    out.extend(tuple(c) for i,c in enumerate(B) if i not in used)
    return out,blocks,dict(probes=probes,blocks=len(blocks),private_removed=len(priv),boundary_words=rows,local_candidate_words=visits,projected_clauses=len(out))

def simplify(F,x,stat):
    out=set()
    for c in F:
        stat['clause_visits']+=1
        if any(abs(l) in x and eval_lit(l,x) for l in c):continue
        r=canon(l for l in c if abs(l) not in x)
        if r is not None:out.add(r)
    return sorted(out)

def close(F,x,stat,pure=False):
    while True:
        F=simplify(F,x,stat)
        if () in F:return None
        u={c[0] for c in F if len(c)==1}
        binary={c for c in F if len(c)==2}
        for a,b in binary:
            if tuple(sorted((a,-b))) in binary:u.add(a)
            if tuple(sorted((-a,b))) in binary:u.add(b)
        if any(-l in u for l in u):return None
        if not u and pure:
            L={l for c in F for l in c};u={l for l in L if -l not in L}
        if not u:return F
        for l in u:x[abs(l)]=int(l>0)
        stat['forced']+=len(u)

def scc(F,stat):
    A=defaultdict(list);R=defaultdict(list);nodes={l for c in F for l in c};nodes|={-l for l in nodes}
    for c in F:
        if len(c)==2:
            a,b=c
            for u,v in [(-a,b),(-b,a)]:A[u].append(v);R[v].append(u);stat['implication_edges']+=1
    seen=set();order=[]
    for v in sorted(nodes):
        if v in seen:continue
        seen.add(v);stack=[(v,0)]
        while stack:
            u,i=stack[-1]
            if i<len(A[u]):
                w=A[u][i];stack[-1]=(u,i+1)
                if w not in seen:seen.add(w);stack.append((w,0))
            else:order.append(u);stack.pop()
    comp={};groups=[]
    for v in reversed(order):
        if v in comp:continue
        j=len(groups);g=[];stack=[v];comp[v]=j
        while stack:
            u=stack.pop();g.append(u)
            for w in R[u]:
                if w not in comp:comp[w]=j;stack.append(w)
        groups.append(g)
    if any(comp[l]==comp[-l] for l in nodes):return None,None
    mp={}
    for g in groups:
        rep=min(g,key=abs)
        for l in g:mp[l]=rep
    assert all(mp[-l]==-mp[l] for l in nodes)
    out=set()
    for c in F:
        r=canon(mp[l] for l in c)
        if r is not None:out.add(r)
    stat['scc_eliminated']=len(nodes)//2-len({abs(l) for l in mp.values()})
    return sorted(out),mp

def dpll(F,x,stat):
    stat['nodes']+=1
    F=close(F,x,stat,True)
    if F is None:return None
    if not F:return x
    c=Counter(abs(l) for c in F for l in c);v=min(c,key=lambda v:(-c[v],v))
    for b in [0,1]:
        y=dpll(F,{**x,v:b},stat)
        if y is not None:return y
    return None

def solve(B,n):
    stat=dict(clause_visits=0,forced=0,implication_edges=0,nodes=0,scc_eliminated=0)
    F,blocks,cost=project(B);stat.update(cost);x={};F=close(F,x,stat)
    if F is None:return 'UNSAT',stat,None
    F,mp=scc(F,stat)
    if F is None:return 'UNSAT',stat,None
    stat['post_scc_clauses']=len(F);stat['post_scc_vars']=len({abs(l) for c in F for l in c})
    y=dpll(F,{},stat)
    if y is None:return 'UNSAT',stat,None
    for v in {abs(l) for l in mp.values()}:y.setdefault(v,0)
    for l,r in mp.items():
        if l>0:x[l]=int(eval_lit(r,y))
    for v in range(1,n+1):x.setdefault(v,0)
    for V,ext,tab in blocks:
        w=tab[tuple(x[v] for v in ext)];x.update(zip(V,w))
    assert all(any(eval_lit(l,x) for l in c) for c in B)
    return 'SAT',stat,sha(''.join(str(x[v]) for v in range(1,n+1)).encode())

if __name__=='__main__':
    rows=[];start=time.perf_counter()
    for extra in [0,4,16,64,256]:
        for sat in [False,True]:
            F,sn,B,n,_,_=gen(extra,sat);audit(B,n);t=time.perf_counter();decision,stat,w=solve(B,n);assert decision==('SAT' if sat else 'UNSAT')
            rows.append(dict(id=f'BAL-NEAR-{extra}-{decision}',sha256=sha(dimacs(B,n)),N=8*len(dimacs(B,n)),decision=decision,stats=stat,witnessHash=w,seconds=time.perf_counter()-t))
    print(json.dumps(dict(rows=rows,seconds=time.perf_counter()-start),indent=2))
