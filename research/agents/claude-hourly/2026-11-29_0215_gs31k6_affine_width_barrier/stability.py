import sys, json, itertools
# (k,d)-stability check.  For EVERY guard rho of size <= d (all 2^d sign patterns on all
# d-subsets of variables), run unit propagation to fixpoint; if no conflict, search the
# UP-residual exhaustively for an affinely deficient scope of size <= k (unions of residual
# clause supports, BFS with dedupe, exact hull by enumeration).
# Output: whether any guard of depth <= d admits a row exclusion / new equation.
def read(p):
    L=open(p).read().rstrip('\n').split('\n'); n=int(L[0].split()[2])
    return n,[tuple(int(t) for t in l.split()[:-1]) for l in L[1:]]

def up(cls, assign):
    """assign: dict var->0/1. returns (conflict, assign, residual clauses)"""
    assign=dict(assign); changed=True
    while changed:
        changed=False; res=[]
        for c in cls:
            sat=False; free=[]
            for l in c:
                v=abs(l); p=1 if l>0 else 0
                if v in assign:
                    if assign[v]==p: sat=True; break
                else: free.append(l)
            if sat: continue
            if not free: return True, assign, []
            if len(free)==1:
                l=free[0]; v=abs(l); p=1 if l>0 else 0
                if v in assign and assign[v]!=p: return True, assign, []
                if v not in assign: assign[v]=p; changed=True
            res.append(tuple(free))
        if not changed:
            return False, assign, [c for c in res if len(c)>=2]
    return False, assign, []

def hull_full(W, cls):
    idx={v:i for i,v in enumerate(W)}; k=len(W)
    loc=[]
    for c in cls:
        if all(abs(l) in idx for l in c):
            loc.append([(idx[abs(l)],1 if l>0 else 0) for l in c])
    if not loc: return True
    sols=[]
    for a in range(1<<k):
        ok=True
        for c in loc:
            if not any(((a>>i)&1)==p for i,p in c): ok=False; break
        if ok: sols.append(a)
    if not sols: return False
    base=sols[0]; basis=[]
    for s in sols[1:]:
        v=s^base
        for b in basis:
            hb=b.bit_length()-1
            if (v>>hb)&1: v^=b
        if v: basis.append(v); basis.sort(reverse=True)
    return len(basis)==k

def deficient_scope(cls, K):
    occ={}
    for i,c in enumerate(cls):
        for l in c: occ.setdefault(abs(l),set()).add(i)
    sup=[frozenset(abs(l) for l in c) for c in cls]
    seen=set(); fr=[]
    for s in sup:
        if len(s)<=K and s not in seen: seen.add(s); fr.append(s)
    while fr:
        W=fr.pop()
        cand=set()
        for v in W: cand|=occ.get(v,set())
        for j in cand:
            nw=W|sup[j]
            if len(nw)<=K and nw not in seen: seen.add(nw); fr.append(nw)
    for W in seen:
        Ws=sorted(W)
        if not hull_full(Ws, cls): return Ws, len(seen)
    return None, len(seen)

def run(path, d, K):
    n,cls=read(path)
    guards=0; conflicts=[]; deficient=[]
    base_conf, base_as, base_res = up(cls, {})
    rep=dict(instance=path,n=n,m=len(cls),depth=d,scope_bound=K,
             root_up_conflict=base_conf, root_up_forced=len(base_as))
    for size in range(1, d+1):
        for S in itertools.combinations(range(1,n+1), size):
            for bits in range(1<<size):
                rho={S[i]:(bits>>i)&1 for i in range(size)}
                guards+=1
                conf, a, res = up(cls, rho)
                if conf: conflicts.append(rho); continue
                W, nsc = deficient_scope(res, K)
                if W is not None: deficient.append((rho, W))
    rep.update(guards_tested=guards, up_conflicts=len(conflicts),
               guards_with_deficient_scope=len(deficient),
               first_deficient=(None if not deficient else
                   {'guard':deficient[0][0],'scope':deficient[0][1]}),
               verdict=('NO ADMISSION POSSIBLE at depth<=%d, scope<=%d'%(d,K)
                        if not conflicts and not deficient else 'admission possible'))
    return rep
if __name__=='__main__':
    print(json.dumps(run(sys.argv[1], int(sys.argv[2]), int(sys.argv[3])), indent=1))
