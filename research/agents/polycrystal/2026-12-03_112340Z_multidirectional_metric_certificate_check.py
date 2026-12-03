from itertools import combinations, product
from collections import Counter
import hashlib, json, time, sys, resource

# A clause is three (variable, negated) pairs. g=n; u_i=n+1+i.
def source(n, unsat=False):
    triples=list(combinations(range(n),3))
    alive=list(product(range(2),repeat=n)); F=[]
    for T in triples:
        if unsat:
            c=Counter(tuple(x[j] for j in T) for x in alive)
            b=max(product(range(2),repeat=3),key=lambda b:c[b])
            alive=[x for x in alive if tuple(x[j] for j in T)!=b]
        else: b=(0,0,0) # all-one planted witness
        F.append(tuple(zip(T,b)))
    return F

def bag(n,i,C):
    # Each row has mass 1/8; coordinates ordered a,b,c,g,u.
    for L in ((0,0,1),(0,1,0),(1,0,0),(1,1,1)):
        u=int(L[0]==L[1]==0)
        for g in (0,1):
            yield tuple((L[j]^C[j][1]^g) for j in range(3))+(g,u^g)

def metric(n,F):
    # D is in quarter units; all unspecified pairs are 2.
    V=n+1+len(F); D=[[2]*V for _ in range(V)]
    for i in range(V): D[i][i]=0
    for i,C in enumerate(F):
        u=n+1+i
        for j,(v,s) in enumerate(C):
            d=3 if j<2 else 1
            D[u][v]=D[v][u]=4-d if s else d
        D[u][n]=D[n][u]=1
    return D

def marginal(rows,inds):
    return Counter(tuple(row[i] for i in inds) for row in rows)

def four_dist(D,T):
    # Relative spins to first terminal; mass denominator 16 before global flip.
    terms=[]
    for s in product((-1,1),repeat=3):
        ss=(1,)+s
        base=2+sum((2-D[T[i]][T[j]])*ss[i]*ss[j] for i,j in combinations(range(4),2))
        terms.append((s,base,s[0]*s[1]*s[2]))
    lo=max(-b for _,b,p in terms if p==1)
    hi=min(b for _,b,p in terms if p==-1)
    assert lo<=hi
    weights=[(s,b+lo*p) for s,b,p in terms]
    assert sum(w for _,w in weights)==16 and min(w for _,w in weights)>=0
    for i,j in combinations(range(4),2):
        assert sum(w for s,w in weights if ((1,)+s)[i]!=((1,)+s)[j])==4*D[T[i]][T[j]]
    return weights

def certificate(n,F,full=False):
    D=metric(n,F); V=len(D); prescribed={}; tcount=0; fcount=0
    for i,C in enumerate(F):
        T=tuple(v for v,s in C)+(n,n+1+i); rows=list(bag(n,i,C))
        for row in rows:
            a,b,c=(row[j]^C[j][1] for j in range(3)); g,u=row[3:]
            assert len({a,b,u})==2 and len({1-u,c,g})==2
        for j,k in combinations(range(5),2):
            assert sum(row[j]!=row[k] for row in rows)==2*D[T[j]][T[k]]
        for inds in combinations(range(5),4):
            key=tuple(T[j] for j in inds); assert key not in prescribed
            prescribed[key]=marginal(rows,inds)
    for i,j,k in combinations(range(V),3):
        a,b,c=D[i][j],D[i][k],D[j][k]
        assert a+b+c<=8 and 2*max(a,b,c)<=a+b+c
        tcount+=1
    if full:
        for T in combinations(range(V),4):
            if T not in prescribed: four_dist(D,T)
            fcount+=1
    return dict(vertices=V,triangles=tcount,four_sets=fcount,clause_bags=len(F),prescribed_four_sets=len(prescribed))

def exact(n,F):
    for x in product(range(2),repeat=n):
        if all(any(x[v]^s for v,s in C) for C in F): return True
    return False

if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 8
    unsat=sys.argv[2]=='unsat' if len(sys.argv)>2 else True
    mode=sys.argv[3] if len(sys.argv)>3 else 'full'
    start=time.process_time(); F=source(n,unsat)
    out={'n':n,'m':len(F),'requested_unsat':unsat,'mode':mode,'source_sha256':hashlib.sha256(json.dumps(F,separators=(',',':')).encode()).hexdigest()}
    if mode=='exact': out['sat']=exact(n,F)
    else: out.update(certificate(n,F,mode=='full'))
    out.update(cpu_s=time.process_time()-start,maxrss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    print(json.dumps(out))

# Importable test of exact opposite-parity clause pairing, weighted or unweighted.
def pair_energy_test():
    signs=list(product(range(2),repeat=3)); count=0
    for s in signs:
        for t in signs:
            diff=[j for j in range(3) if s[j]!=t[j]]
            if len(diff)%2!=1: continue
            for x in signs:
                a=tuple(x[j]^s[j] for j in range(3))
                b=tuple(x[j]^t[j] for j in range(3))
                direct=int(not any(a))+int(not any(b))
                projected=int(not any(a[j] for j in range(3) if j not in diff)) if len(diff)==1 else int(len(set(a))==1)
                assert direct==projected
                count+=1
    return count
