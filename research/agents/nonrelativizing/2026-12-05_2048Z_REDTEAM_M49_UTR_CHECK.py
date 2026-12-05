"""UTR finite checks: source-rank normal form, state-selected topology and minterm synthesis."""
import random, itertools, math
rng=random.Random(49)

def parity(x): return x.bit_count()&1
def evalc(c,y,a,z,n,k,s):
    v=y | (a<<n) | (z<<(n+k)) | (1<<(n+k+s))
    base=n+k+s+1
    gates,out=c
    for j,(l,r) in enumerate(gates):
        v |= (parity(l&v)&parity(r&v))<<(base+j)
    return parity(out&v)

def circuit(n,k,s,g):
    base=n+k+s+1
    gates=[(rng.randrange(1<<(base+j)),rng.randrange(1<<(base+j))) for j in range(g)]
    return gates,rng.randrange(1<<(base+g))

def forms(c,n):
    gates,o=c; mask=(1<<n)-1
    return [a&mask for p in gates for a in p]+[o&mask]

def key(c,y,n): return tuple(parity(f&y) for f in forms(c,n))

checks=0; combined=0; entropy_checks=0; minterm_checks=0
for n in range(1,7):
  for _ in range(80):
    k=2;s=rng.randrange(4);g=rng.randrange(5)
    # arbitrarily nonlinear cache and state-selected library of two circuits
    Z=[rng.randrange(1<<s) for _ in range(1<<n)]
    libs=[[circuit(n,k,s,g) for _ in range(2)] for z in range(1<<s)]
    seen={}
    for y,z in enumerate(Z):
        cs=libs[z]; K=(z,tuple(key(c,y,n) for c in cs))
        F=tuple(evalc(cs[a%2],y,a,z,n,k,s) for a in range(1<<k))
        assert K not in seen or seen[K]==F
        seen[K]=F; checks+=1
    assert len(seen)<=2**(s+2*(2*g+1)); combined+=1
    # uniform source indexed identity, arbitrary predictions: Shannon/rate-distortion
    preds=[tuple(evalc(libs[z][a%2],y,a,z,n,k,s) for a in range(4)) for y,z in enumerate(Z)]
    d=min(n,4); E=sum(preds[y][i]!=((y>>i)&1) for y in range(1<<n) for i in range(d))/(d*(1<<n))
    H=0 if E in (0,1) else -E*math.log2(E)-(1-E)*math.log2(1-E)
    assert s+2*(2*g+1)+1e-9>=d*(1-H); entropy_checks+=1

def all_minterms(a,b):
    # recursive one AND and one XOR per prefix at each level after first
    vals=[1]; count=0
    for j in range(b):
        bit=(a>>j)&1
        if j==0: vals=[1^bit,bit]; continue
        nxt=[0]*(2*len(vals))
        for i,p in enumerate(vals):
            q=p&bit; count+=1
            nxt[i]=p^q; nxt[i+len(vals)]=q
        vals=nxt
    assert count==max(0,(1<<b)-2)
    return vals,count

for k in range(1,9):
    u=k//2;v=k-u
    for _ in range(20):
        y=rng.getrandbits(1<<k)
        for a in range(1<<k):
            l,lc=all_minterms(a&((1<<u)-1),u);r,rc=all_minterms(a>>u,v)
            out=0
            for i,li in enumerate(l):
                row=0
                for j,rj in enumerate(r): row ^= rj & ((y>>(i+(j<<u)))&1)
                out ^= li&row
            assert out==((y>>a)&1)
            assert lc+rc+len(l)<=3*2**math.ceil(k/2)
            minterm_checks+=1
print(dict(factorization=checks,library_counts=combined,entropy_controls=entropy_checks,minterm_synthesis=minterm_checks))

# Check four-clause mux relation, and full tree CNF with fixed source/index.
def mux_clauses(a,u,v0,v1):
    return (a or not u or v0) and (a or u or not v0) and (not a or not u or v1) and (not a or u or not v1)
for a,u,v0,v1 in itertools.product((0,1),repeat=4):
    assert bool(mux_clauses(a,u,v0,v1)) == (u==(v1 if a else v0))
for l,p,q in itertools.product((0,1),repeat=3):
    assert bool((l or p or q) and (l or p or not q) and (l or not p or q) and (l or not p or not q))==bool(l)
native_checks=0
for k in range(1,4):
    d=1<<k
    for y in range(1<<d):
        for a in range(d):
            nodes=[0]*d+[(y>>i)&1 for i in range(d)]
            for depth in reversed(range(k)):
                b=(a>>(k-1-depth))&1
                for u in range(1<<depth,1<<(depth+1)):
                    nodes[u]=nodes[2*u+b]
                    assert mux_clauses(b,nodes[u],nodes[2*u],nodes[2*u+1])
            assert nodes[1]==((y>>a)&1)
            native_checks+=1
print(dict(mux_local=16,unit_gadget=8,native_tree_inputs=native_checks))
