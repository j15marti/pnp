from itertools import product
from random import Random

rng = Random(20261202)

def dot(a,b): return (a & b).bit_count() & 1

def rank(rows):
    basis = {}
    for x in rows:
        while x:
            i=x.bit_length()-1
            if i in basis: x ^= basis[i]
            else: basis[i]=x; break
    return len(basis)

def path(bank, tree, depth):
    node=0; out=[]
    for _ in range(depth):
        a=tree[node]; z=bank[a]; out.append((a,z)); node=2*node+1+z
    return out,node

def check(bank, features, tree, depth, dim, adversarial):
    actual,end=path(bank,tree,depth)
    P=dict(actual); s=rank(features[a] for a in P)
    e=min(sum(dot(b,features[a])!=z for a,z in P.items()) for b in range(1<<dim))
    # Integer weights proportional to 2^(-loss) after t counterexamples.
    weights=[1]*(1<<dim); seen={}; t=0; verified=0
    while True:
        total=sum(weights); virtual=[]
        for a,f in enumerate(features):
            if a in seen: virtual.append(seen[a]); continue
            w1=sum(w for b,w in enumerate(weights) if dot(b,f)); w0=total-w1
            permitted=[z for z,w in enumerate((w0,w1)) if 3*w>=total]
            z=rng.choice(permitted) if adversarial else int(w1>w0)
            virtual.append(z)
        trial,terminal=path(virtual,tree,depth)
        mismatch=next(((a,bank[a]) for a,z in trial if bank[a]!=z),None)
        verified+=1
        if mismatch is None:
            assert terminal==end
            assert (6**t) <= (5**t)*(2**(s+e))
            return t, s, e, verified
        a,y=mismatch
        assert a in P and a not in seen
        seen[a]=y
        weights=[w*(2 if dot(b,features[a])==y else 1) for b,w in enumerate(weights)]
        assert 3*sum(weights)<=5*total
        t+=1
        assert sum(weights)*2**(s+e)>=2**(dim+t)
        assert 6**t<=5**t*2**(s+e)
        assert t<=len(P)

def main():
    n=rounds=failures=maxfail=0
    for fs in product(range(4),repeat=3):
        for b in product(range(2),repeat=3):
            for tree in product(range(3),repeat=3):
                t,s,e,v=check(b,fs,tree,2,2,True)
                n+=1; rounds+=v; failures+=t; maxfail=max(maxfail,t)
    exhaustive=n
    for _ in range(3000):
        dim=rng.randrange(1,9); m=rng.randrange(2,17); depth=rng.randrange(1,9)
        fs=[rng.randrange(1<<dim) for _ in range(m)]
        b=[rng.randrange(2) for _ in range(m)]; tree=[rng.randrange(m) for _ in range((1<<depth)-1)]
        t,s,e,v=check(b,fs,tree,depth,dim,True)
        n+=1; rounds+=v; failures+=t; maxfail=max(maxfail,t)
    # Check multiplicity conversion to exact unweighted counts, separately.
    identities=0
    for _ in range(300):
        dim=rng.randrange(1,5); t=rng.randrange(0,6)
        rows=[(rng.randrange(1<<dim),rng.randrange(2)) for _ in range(t)]
        f=rng.randrange(1<<dim)
        for z in (0,1):
            expected=sum(2**sum(dot(b,a)==y for a,y in rows) for b in range(1<<dim) if dot(b,f)==z)
            counted=sum(all(not((u>>i)&1) or dot(b,a)==y for i,(a,y) in enumerate(rows)) for b in range(1<<dim) for u in range(1<<t) if dot(b,f)==z)
            assert expected==counted; identities+=1
    quotient_checks=0
    for _ in range(500):
        dim=rng.randrange(1,9); t=rng.randrange(0,9)
        rows=[(rng.randrange(1<<dim),rng.randrange(2)) for _ in range(t)]
        f=rng.randrange(1<<dim)
        vectors=[a for a,_ in rows]+[f]
        basis=[]
        for a in vectors:
            if rank(basis+[a])>len(basis): basis.append(a)
        coord={0:0}
        for i,a in enumerate(basis):
            coord.update({v^a:c^(1<<i) for v,c in list(coord.items())})
        for z in (0,1):
            full=sum(2**sum(dot(b,a)==y for a,y in rows) for b in range(1<<dim) if dot(b,f)==z)
            small=sum(2**sum(dot(b,coord[a])==y for a,y in rows) for b in range(1<<len(basis)) if dot(b,coord[f])==z)
            assert full==small*2**(dim-len(basis)); quotient_checks+=1
    print(dict(quotient_checks=quotient_checks,exhaustive=exhaustive,random=n-exhaustive,batches=rounds,failures=failures,max_failures=maxfail,multiplicity_checks=identities,discrepancies=0))
if __name__=='__main__': main()
