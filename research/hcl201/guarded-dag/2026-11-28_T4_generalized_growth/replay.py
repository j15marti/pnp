"""T4: exact additive signature bounds; run with a directory containing pinned-compiler
JOINT-24.eb.json/.map.json/.cnf and RANDOM-3CNF-40.eb.json/.map.json/.cnf.
Requires Python 3 and sympy. No source-map contents are used as solver advice.
Native result is a root-scoped structural rank audit, not a decision certificate.
"""
import itertools, hashlib, json, random, collections, time, sys
from pathlib import Path
from sympy import Matrix
from sympy.matrices.normalforms import hermite_normal_form
def rank2(rows,n):
    basis={}
    for row in rows:
        w=sum((int(a)&1)<<i for i,a in enumerate(row))
        while w:
            p=w.bit_length()-1
            if p in basis:w^=basis[p]
            else:basis[p]=w;break
    return len(basis)

def normalize(net):
    n=4*len(net['types']);p=list(range(n));sz=[1]*n;sg=[0]*n
    def find(a):
        if p[a]==a:return a,0
        b,s=find(p[a]);sg[a]^=s;p[a]=b;return b,sg[a]
    def union(a,b,s):
        ra,sa=find(a);rb,sb=find(b)
        if ra==rb:assert sa^sb==s;return
        if sz[ra]<sz[rb]:ra,rb=rb,ra;sa,sb=sb,sa
        p[rb]=ra;sg[rb]=sa^sb^s;sz[ra]+=sz[rb]
    for a,b,s in net['edges']:union(a,b,s)
    for v,t in enumerate(net['types']):
        if t=='E':
            for j in range(1,4):union(4*v,4*v+j,0)
    rows={};original_ids={}
    for v,t in enumerate(net['types']):
        if t!='B':continue
        row=tuple(sorted(find(4*v+j) for j in range(4)))
        comp=tuple(sorted((a,1-s) for a,s in row));key=min(row,comp)
        rows[key]=None;original_ids.setdefault(key,[]).append(v)
    # Exact unary occupancy closure; no semantic/global closure claim.
    D={r:{0,1} for row in rows for r,s in row};checks=0;deletions=0;changed=True
    while changed:
        changed=False
        for row in rows:
            scope=sorted(set(a for a,s in row));supports={a:set() for a in scope}
            for vals in itertools.product(*(sorted(D[a]) for a in scope)):
                checks+=1;d=dict(zip(scope,vals))
                if sum(d[a]^s for a,s in row)==2:
                    for a in scope:supports[a].add(d[a])
            for a in scope:
                if supports[a]!=D[a]:
                    deletions+=len(D[a])-len(supports[a]);D[a]=supports[a];changed=True
            assert all(D[a] for a in scope)
    occ=collections.Counter(a for row in rows for a,s in row if len(D[a])==2)
    high=sorted(a for a,count in occ.items() if count>2)
    coeff=[[sum((1-2*s) for a,s in row if a==h) for h in high] for row in rows]
    modrank=rank2(coeff,len(high));q=modrank if modrank==len(high) else Matrix(coeff).rank()
    return dict(carriers=len(D),rows=len(rows),high=len(high),forced_bits=deletions,occupancy_word_checks=checks,rank_Q=int(q),rank_F2=modrank,high_carrier_roots=high)


expected=[('JOINT-24','68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b','e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209','dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998',5363624),('RANDOM-3CNF-40','cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67','8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb','3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3',5027816)]
base=Path(sys.argv[1])
results=[]
for name,h1,h2,h3,N in expected:
    start=time.perf_counter()
    d,nb,mb=[(base/(name+ext)).read_bytes() for ext in ('.cnf','.eb.json','.map.json')]
    assert [hashlib.sha256(x).hexdigest() for x in (d,nb,mb)]==[h1,h2,h3] and len(nb)*8==N
    res=normalize(json.loads(nb));res.update(name=name,sha256=h2,cnf_sha256=h1,map_sha256=h3,N_bits=N,elapsed_seconds=time.perf_counter()-start)
    results.append(res);print(json.dumps(res),flush=True)
# General integer rows bounded by 4 physical terms; independent Boolean choices, arbitrary GF(2) tags.
rng=random.Random(271128);tests=0;prefix_checks=0;strict_improvement=0;examples=[]
for trial in range(300):
    n=rng.randrange(1,9);m=rng.randrange(1,7);g=rng.randrange(0,6)
    A=[[0]*n for _ in range(m)]
    for row in A:
        for _ in range(rng.randrange(5)):row[rng.randrange(n)]+=rng.choice([-1,1])
    G=[[rng.randrange(2) for _ in range(n)] for _ in range(g)]
    H=hermite_normal_form(Matrix(A));q=H.cols
    C=H.gauss_jordan_solve(Matrix(A))[0] if q else Matrix.zeros(0,n)
    assert all(x.q==1 for x in C)
    crows=[[int(C[i,j]) for j in range(n)] for i in range(q)]
    assert rank2(crows,n)==q
    t=rank2(crows+G,n);s=t-q;old=rank2(A+G,n)-rank2(A,n)
    if s<old:
        strict_improvement+=1
        if len(examples)<2:examples.append(dict(A=A,G=G,q=q,s=s,old=old))
    cols=[tuple(A[i][j] for i in range(m))+tuple(G[i][j] for i in range(g)) for j in range(n)]
    S={(0,)*(m+g)}
    for v in cols:
        translated={tuple(a+b if k<m else a^b for k,(a,b) in enumerate(zip(x,v))) for x in S}
        oldsize=len(S);overlap=len(S&translated);S |= translated;assert len(S)==2*oldsize-overlap;prefix_checks+=1
    brute={tuple(sum(A[i][j]*x[j] for j in range(n)) for i in range(m))+tuple(sum(G[i][j]*x[j] for j in range(n))%2 for i in range(g)) for x in itertools.product((0,1),repeat=n)}
    assert S==brute and 2**t<=len(S)<=5**q*2**s,(A,G,q,s,len(S))
    tests+=1
out=dict(native=results,synthetic=dict(tests=tests,prefix_checks=prefix_checks,strict_tag_rank_reduction=strict_improvement,examples=examples,discrepancies=0))
print(json.dumps(out,indent=2))
