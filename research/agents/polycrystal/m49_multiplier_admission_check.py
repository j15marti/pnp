#!/usr/bin/env python3
"""M49-WPC independent low-AND admission and quadratization controls."""
from itertools import combinations
import random, json, time, resource
from m49_weighted_pebble_check import monomials, rank_feasible, weighted_reach, plain_pebble

def parity(x): return x.bit_count()&1

def af_eval(f,x,n): return parity(f&((1<<n)|x))

def solve_affine(eqs,n):
    rows={}
    for f in eqs:
        for i in sorted(rows,reverse=True):
            if f>>i&1: f^=rows[i]
        a=f&((1<<n)-1)
        if not a:
            if f>>n&1: return None
            continue
        rows[a.bit_length()-1]=f
    free=[i for i in range(n) if i not in rows]
    def fill(x,constant):
        for i in sorted(rows):
            if parity(rows[i]&x) ^ (constant*(rows[i]>>n&1)): x^=1<<i
        return x
    return fill(0,1),[fill(1<<i,0) for i in free]

def combine(mask,forms):
    ans=0
    for i in range(len(forms)):
        if mask>>i&1: ans^=forms[i]
    return ans

def poly(p,x): return sum((x&u)==u for u in p)&1

def brute(n,ps,gates,outs):
    for x in range(1<<n):
        v=1|(x<<1)
        for i,(a,b) in enumerate(gates): v|=(parity(a&v)&parity(b&v))<<(n+1+i)
        if sum(poly(p,x)*parity(o&v) for p,o in zip(ps,outs))&1 !=1: return False
    return True

def leaf_verify(n,ps,gates,outs):
    # Degree of P_i B_i on any affine branch is at most 3.
    stack=[(0,[],[1<<n]+[1<<i for i in range(n)])]
    leaves=points=0; good=True
    while stack:
        k,eqs,forms=stack.pop(); space=solve_affine(eqs,n)
        if space is None: continue
        if k<len(gates):
            a,b=(combine(z,forms) for z in gates[k]);
            for v in [0,1]: stack.append((k+1,eqs+[a^(v<<n)],forms+[b if v else 0]))
            continue
        leaves+=1; x0,bs=space; os=[combine(o,forms) for o in outs]
        for j in range(min(3,len(bs))+1):
            for inds in combinations(range(len(bs)),j):
                x=x0
                for i in inds: x^=bs[i]
                points+=1
                if sum(poly(p,x)*af_eval(o,x,n) for p,o in zip(ps,os))&1 !=1: good=False
    return good,leaves,points

def quadratized(pred):
    n=len(pred); ps=[]; lift=[]
    for i,p in enumerate(pred):
        if p.bit_count()==2:
            bit=1<<(n+len(lift)); lift.append(p)
            ps.extend([[bit,p],[bit,bit|(1<<i)]])
        else: ps.append([p,p|(1<<i)])
    ps.append([1<<(n-1)])
    return n+len(lift),ps

def main():
    t=time.perf_counter(); rng=random.Random(4907); valid=leaves=points=0
    for j in range(600):
        n=rng.randrange(2,10); g=rng.randrange(5); m=rng.randrange(2,5)
        mons=[u for u in range(1<<n) if u.bit_count()<=2]
        ps=[[u for u in mons if rng.randrange(2)] for _ in range(m)]
        gates=[(rng.randrange(1<<(n+1+i)),rng.randrange(1<<(n+1+i))) for i in range(g)]
        outs=[rng.randrange(1<<(n+1+g)) for _ in range(m)]
        if j%4==0:
            ps[1]=list(set(ps[0])^{0}); outs=[1,1]+[0]*(m-2)
        a=brute(n,ps,gates,outs); b,l,p=leaf_verify(n,ps,gates,outs); assert a==b
        valid+=a; leaves+=l; points+=p
    quad=[]
    for j in range(60):
        n=rng.randrange(3,7); pred=[0]+[(1<<(i-1))|((1<<rng.randrange(i-1)) if i>1 and rng.randrange(2) else 0) for i in range(1,n)]
        N,ps=quadratized(pred); mon=monomials(N)
        vals=[sum(poly(p,x)<<x for x in range(1<<N)) for p in ps]
        d=next(d for d in range(N+1) if rank_feasible(N,vals,mon,d))
        d0=next(d for d in range(n+1) if weighted_reach(pred,d))
        r=next(s for s in range(1,n+1) if plain_pebble(pred,s))
        assert d0<=2*d and r<=2*d+3
        quad.append((n,N,d0,d,r))
    print(json.dumps({'admission_tests':600,'valid':valid,'feasible_leaves':leaves,'low_weight_evaluations':points,'quadratization_tests':len(quad),'wall_seconds':time.perf_counter()-t,'peak_RSS_KiB_Linux':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,'physical_CM':'not measured'},indent=2))
if __name__=='__main__': main()
