import sys, json
# Complete enumeration of every candidate scope W with |W|<=K that is the union of the
# supports of a CONNECTED set of clauses (connected = clause graph sharing a variable).
# Completeness: any connected clause set can be built one clause at a time, each new clause
# intersecting the current union; so BFS over unions with dedupe is exhaustive.
# For every such W we compute the EXACT affine hull dimension of Sol(F_W),
# F_W = all clauses of F whose variables lie inside W.  Scopes that are not unions of
# clause supports reduce to their support-union (free coordinates add full directions).
def read(path):
    L=open(path).read().rstrip('\n').split('\n')
    n=int(L[0].split()[2])
    return n,[tuple(int(t) for t in l.split()[:-1]) for l in L[1:]]

def local(W,cls,idx):
    out=[]
    for c in cls:
        if all(abs(l) in idx for l in c):
            out.append([(idx[abs(l)],1 if l>0 else 0) for l in c])
    return out

def hull_dim(W,cls):
    idx={v:i for i,v in enumerate(W)}; k=len(W)
    loc=local(W,cls,idx); sols=[]
    for a in range(1<<k):
        ok=True
        for c in loc:
            if not any(((a>>i)&1)==p for i,p in c): ok=False; break
        if ok: sols.append(a)
    if not sols: return -1,len(loc)
    base=sols[0]; basis=[]
    for s in sols[1:]:
        v=s^base
        for b in basis:
            hb=b.bit_length()-1
            if (v>>hb)&1: v^=b
        if v:
            basis.append(v); basis.sort(reverse=True)
    return len(basis),len(loc)

def double_sat(W,cls):
    idx={v:i for i,v in enumerate(W)}; k=len(W)
    loc=local(W,cls,idx)
    if not loc: return True
    for a in range(1<<k):
        if all(sum(1 for i,p in c if ((a>>i)&1)==p)>=2 for c in loc): return True
    return False

def run(path,K,cap=3_000_000):
    n,cls=read(path)
    occ={}
    for i,c in enumerate(cls):
        for l in c: occ.setdefault(abs(l),set()).add(i)
    sup=[frozenset(abs(l) for l in c) for c in cls]
    seen=set(); frontier=[]
    for s in sup:
        if len(s)<=K and s not in seen: seen.add(s); frontier.append(s)
    truncated=False
    while frontier:
        if len(seen)>cap: truncated=True; break
        W=frontier.pop()
        cand=set()
        for v in W: cand |= occ.get(v,set())
        for j in cand:
            nw=W|sup[j]
            if len(nw)<=K and nw not in seen:
                seen.add(nw); frontier.append(nw)
    deficient=[]; nds=0
    for W in seen:
        Ws=sorted(W); d,nl=hull_dim(Ws,cls)
        if d<len(Ws):
            deficient.append((len(Ws),d,nl,Ws))
            if not double_sat(Ws,cls): nds+=1
    deficient.sort()
    return dict(instance=path,n=n,m=len(cls),K=K,distinct_scopes=len(seen),truncated=truncated,
      deficient_scopes=len(deficient),not_doubly_satisfiable=nds,
      kappa_le=(deficient[0][0] if deficient else None),
      kappa_gt=(K if not deficient and not truncated else None),
      examples=[{'size':r[0],'hull_dim':r[1],'clauses_inside':r[2],'vars':r[3]} for r in deficient[:4]])
if __name__=='__main__':
    print(json.dumps(run(sys.argv[1],int(sys.argv[2])),indent=1))
