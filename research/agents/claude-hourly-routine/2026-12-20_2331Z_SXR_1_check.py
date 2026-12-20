# SXR-1 checker: binary 3-SAT F_w with all id bits fixed (repeats allowed); sign-only G(s) is
# invariant under span W of per-variable occurrence indicators; we measure whether extra linear invariances occur.
import itertools, random, sys
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
def sat(ids, s, nv):
    m=len(ids)
    for a in range(1<<nv):
        if all(any(((a>>ids[c][j])&1) ^ s[3*c+j] ^ 1 for j in range(3)) for c in range(m)): return 1
    return 0
def rank(vecs):
    basis=[]; 
    for v in vecs:
        for b in basis: v=min(v,v^b)
        if v: basis.append(v)
    return len(basis)
stats={'cases':0,'nonconst':0,'extra':0,'equal':0}
for w,m in [(1,2),(1,3),(1,4),(2,3),(2,4)]:
    nv=1<<w; L=3*m
    for trial in range(60):
        ids=[[random.randrange(nv) for _ in range(3)] for _ in range(m)]
        tab=[sat(ids,[(x>>i)&1 for i in range(L)],nv) for x in range(1<<L)]
        stats['cases']+=1
        if len(set(tab))==1: continue
        stats['nonconst']+=1
        W=[sum(1<<(3*c+j) for c in range(m) for j in range(3) if ids[c][j]==v) for v in range(nv)]
        W=[x for x in W if x]
        inv=[d for d in range(1,1<<L) if all(tab[x]==tab[x^d] for x in range(1<<L))]
        # W must be contained in inv
        assert all(all(tab[x]==tab[x^d] for x in range(1<<L)) for d in W)
        ri=rank(inv); rw=rank(W)
        if ri>rw: stats['extra']+=1
        else: stats['equal']+=1
print(stats)
