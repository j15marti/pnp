from itertools import product
import random

def spaces(n):
    ss={frozenset([0])}; frontier=list(ss)
    for K in frontier:
        for k in range(1,1<<n):
            if k not in K:
                L=K|frozenset(x^k for x in K)
                if L not in ss: ss.add(L);frontier.append(L)
    return list(ss)

def admissible(K,F,O):
    return all(O[x]==O[x^k] and (F[x]^F[x^k]) in K for x in range(len(F)) for k in K)

def fixed(F,O):
    K=frozenset(range(len(F))); steps=0
    while True:
        L=frozenset(k for k in K if all(O[x]==O[x^k] and (F[x]^F[x^k]) in K for x in range(len(F))))
        if L==K: return K,steps
        assert L<K and len(L)&(len(L)-1)==0
        K=L;steps+=1

def quotient_orbit(F,O,K,x,T):
    rep=lambda x:min(x^k for k in K)
    z=rep(x); seen={}; vals=[]
    while z not in seen and len(vals)<=T:
        seen[z]=len(vals);vals.append(O[z]); z=rep(F[z])
    if T<len(vals): return vals[T]
    mu=seen[z];return vals[mu+(T-mu)%(len(vals)-mu)]

def test():
    rng=random.Random(20261206); count=checks=0
    for n in [1,2,3,4]:
        N=1<<n; ss=spaces(n)
        if n<=2: cases=((F,O) for F in product(range(N),repeat=N) for O in product(range(2),repeat=N))
        else: cases=((tuple(rng.randrange(N) for _ in range(N)),tuple(rng.randrange(2) for _ in range(N))) for _ in range(150))
        for F,O in cases:
            K,steps=fixed(F,O); good=[L for L in ss if admissible(L,F,O)]
            assert steps<=n and K in good and all(L<=K for L in good); checks+=1
            O2=tuple(rng.randrange(2) for _ in range(N)); K2,_=fixed(F,O2); both,_=fixed(F,tuple(zip(O,O2)))
            assert both==K&K2;checks+=1
            comp,_=fixed(F,tuple(1^b for b in O));shift,_=fixed(F,tuple(O[F[x]] for x in range(N)))
            assert comp==K and K<=shift;checks+=1
            for _ in range(3):
                x=rng.randrange(N);T=rng.randrange(100); y=x
                for i in range(T):y=F[y]
                assert O[y]==quotient_orbit(F,O,K,x,T);checks+=1
            count+=1
    for n in range(1,10):
        N=1<<n;F=tuple((x+1)%N for x in range(N));O=tuple(x>>(n-1) for x in range(N));K,steps=fixed(F,O)
        assert K==frozenset([0]) and steps<=n; checks+=1
    print(f'{count} transition/observable pairs; {checks} checks; 0 failures')
if __name__=='__main__':test()

def driver_good(K,F):
    return all((F[k]^F[0]) in K and all((F[x]^F[x^k])==(F[k]^F[0]) for x in range(len(F))) for k in K)

def driver_fixed(Fs):
    N=len(Fs[0]);K=frozenset(range(N));steps=0
    while True:
        L=frozenset(k for k in K if all((F[k]^F[0]) in K and all(F[x]^F[x^k]==F[k]^F[0] for x in range(N)) for F in Fs))
        if L==K:return K,steps
        assert L<K and len(L)&(len(L)-1)==0
        K=L;steps+=1

def driver_orbit(F,K,x,T):
    # Identify cosets by their smallest integer representative. Since K is
    # linear, the least representatives constitute a linear complement.
    rep=lambda x:min(x^k for k in K)
    # Represent an affine fiber map by its values on the entire small K;
    # the theorem uses basis images instead of this exhaustive test model.
    def comp(a,b):return {k:a[b[k]] for k in K}
    ident={k:k for k in K}; z=rep(x);w=x^z;seen={};trans=[]; zs=[]
    while z not in seen and len(trans)<T:
        seen[z]=len(trans);zs.append(z);zn=rep(F[z]);trans.append({k:F[z^k]^zn for k in K});z=zn
    if len(trans)==T:
        for a in trans:w=a[w]
        return z^w
    mu=seen[z]; lam=len(trans)-mu
    for a in trans[:mu]:w=a[w]
    cyc=ident
    for a in trans[mu:]:cyc=comp(a,cyc)
    p,s=divmod(T-mu,lam)
    while p:
        if p&1:w=cyc[w]
        cyc=comp(cyc,cyc);p>>=1
    for a in trans[mu:mu+s]:w=a[w]
    return zs[mu+s]^w

def test_driver():
    rng=random.Random(20261206); count=checks=0
    for n in range(1,5):
        N=1<<n;ss=spaces(n)
        if n<=2:cases=product(range(N),repeat=N)
        else:cases=(tuple(rng.randrange(N) for _ in range(N)) for _ in range(150))
        for F in cases:
            K,steps=driver_fixed([F]);good=[L for L in ss if driver_good(L,F)]
            assert steps<=n and K in good and all(L<=K for L in good);checks+=1
            b=rng.randrange(N);K2,_=driver_fixed([tuple(y^b for y in F)])
            assert K2==K;checks+=1
            for _ in range(4):
                x=rng.randrange(N);T=rng.randrange(120);y=x
                for i in range(T):y=F[y]
                assert y==driver_orbit(F,K,x,T);checks+=1
            count+=1
    for n in range(3,9):
        N=1<<n;A=tuple(((x<<1)&(N-1))|(x>>(n-1)) for x in range(N));B=tuple(x^(((x&3)==3)<<2) for x in range(N))
        K1,_=driver_fixed([A]);K2,_=driver_fixed([B]);K12,_=driver_fixed([A,B]);assert len(K1)==N and len(K2)==N//4 and len(K12)==1;checks+=1
        K3,_=driver_fixed([tuple(A[B[x]] for x in range(N))]);assert len(K3)==1;checks+=1
    print(f'{count} individual driver cases; {checks} driver checks; 0 failures')
if __name__=='__main__':test_driver()
