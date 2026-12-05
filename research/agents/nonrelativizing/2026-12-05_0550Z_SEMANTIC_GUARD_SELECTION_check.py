from itertools import product, combinations
from random import Random

def bits(n): return product((0,1),repeat=n)
def subsets(n,k): return (frozenset(s) for j in range(k+1) for s in combinations(range(n),j))
def phi_eval(terms,x): return any(all(x[j]==v for j,v in term) for term in terms)
def guarded(a,b,y,terms):
    return all(not(x and z) for x,z in zip(a,b)) and (any(not(x or z) for x,z in zip(a,b)) or phi_eval(terms,a+y))
def run(g,term,x):
    v=0
    for layer in g:
        j,l,r=layer[v]; v=(l,r)[x[j]]
    return term[v]
def optimum(g,term,a,w):
    n=len(a); target=run(g,term,a)
    bad=[frozenset(j for j in range(n) if x[j]!=a[j]) for x in bits(n) if run(g,term,x)!=target]
    return min(sum(w[j] for j in s) for s in subsets(n,n) if all(s&b for b in bad))
def dp(g,term,a,w):
    R=len(g); occ={j:[] for j in range(len(a))}
    for i,layer in enumerate(g):
        for j,_,_ in layer: occ[j].append(i)
    front=[tuple(j for j,ls in occ.items() if ls and min(ls)<i<=max(ls)) for i in range(R+1)]
    start=[tuple(j for j,ls in occ.items() if ls and min(ls)==i) for i in range(R)]
    states={frozenset([(0,())]):0}
    for i,layer in enumerate(g):
        nxt={}
        for tab,c in states.items():
            for f in subsets(len(start[i]),len(start[i])):
                out=set()
                for v,z in tab:
                    for zz in bits(len(start[i])):
                        if any(zz[t]!=a[start[i][t]] for t in f): continue
                        env=dict(zip(front[i],z)); env.update(zip(start[i],zz))
                        j,l,r=layer[v]; dest=(l,r)[env[j]]
                        out.add((dest,tuple(env[j] for j in front[i+1])))
                key=frozenset(out); cost=c+sum(w[start[i][t]] for t in f)
                nxt[key]=min(nxt.get(key,float('inf')),cost)
        states=nxt
    target=run(g,term,a)
    return min(c for tab,c in states.items() if tab and all(term[v]==target for v,z in tab))

def main():
    rng=Random(20261204); qbf=0; guards=0; conflicts=0; graphs=0
    for m in range(1,4):
        for h in range(0,3):
            for _ in range(25):
                terms=[[(rng.randrange(m+h),rng.randrange(2)) for _ in range(rng.randrange(4))] for _ in range(rng.randrange(5))]
                truth=any(all(phi_eval(terms,x+y) for y in bits(h)) for x in bits(m))
                bad=[frozenset(i for i,t in enumerate(x) if t) for x in bits(2*m+h) if not guarded(x[:m],x[m:2*m],x[2*m:],terms)]
                cert=any(all(s&b for b in bad) for s in subsets(2*m+h,m))
                assert truth==cert; qbf+=1
    for m in range(1,9):
        # Every pair-respecting budget guard has exactly one disjoint bad support.
        for x in bits(m):
            s={i+m*x[i] for i in range(m)}
            comp=set(range(2*m))-s
            aa=tuple(int(i in comp) for i in range(m)); bb=tuple(int(i+m in comp) for i in range(m))
            assert not guarded(aa,bb,(),[])
            # The pair condition is satisfied by any extension of the guard;
            # the only rejecting extension sets all free bits to 1.
            for z in bits(m):
                a1=tuple(int(i in comp)*z[i] for i in range(m)); b1=tuple(int(i+m in comp)*z[i] for i in range(m))
                assert guarded(a1,b1,(),[]) == (not all(z)); conflicts+=1
            guards+=1
    for _ in range(350):
        n=rng.randrange(1,6); width=rng.randrange(1,4); R=rng.randrange(1,7)
        g=[[(rng.randrange(n),rng.randrange(width),rng.randrange(width)) for _ in range(width)] for _ in range(R)]
        term=tuple(rng.randrange(2) for _ in range(width)); a=tuple(rng.randrange(2) for _ in range(n)); w=tuple(rng.randrange(5) for _ in range(n))
        assert dp(g,term,a,w)==optimum(g,term,a,w); graphs+=1
    print(dict(qbf=qbf,pair_guards=guards,conflict_completions=conflicts,weighted_graphs=graphs,failures=0))
if __name__=='__main__': main()
