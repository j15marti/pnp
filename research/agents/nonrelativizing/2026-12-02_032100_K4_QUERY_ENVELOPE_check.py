from itertools import product
from random import Random

# Each q[i][prefix] is the address selected after i answer bits.
def transcripts(q):
    J=len(q)
    for z in product((0,1), repeat=J):
        pref=0; addresses=[]; seen={}; consistent=True
        for i,bit in enumerate(z):
            a=q[i][pref]; addresses.append(a)
            if a in seen and seen[a]!=bit: consistent=False
            seen[a]=bit; pref=2*pref+bit
        if consistent: yield tuple(addresses),z

def actual(q,bank):
    pref=0; addresses=[]; z=[]
    for layer in q:
        a=layer[pref]; bit=bank[a]; addresses.append(a); z.append(bit)
        pref=2*pref+bit
    return tuple(addresses),tuple(z)

def enumerate_prefix(feasible, width, cap):
    # Finite semantic model of each existential SAT query, not a SAT solver.
    found=set(); queries=0
    while True:
        remaining=feasible-found; queries+=1
        if not remaining: return found,queries
        if len(found)==cap: return None,queries
        prefix=0
        for shift in reversed(range(width)):
            queries+=1
            if any(a>>shift==2*prefix for a in remaining): prefix*=2
            else: prefix=2*prefix+1
        assert prefix in remaining
        found.add(prefix)

rng=Random(328); comparisons=0; enum_checks=0; tree_pivots=0; strict=0
for _ in range(400):
    width=rng.randrange(1,4); M=2**width; J=rng.randrange(1,6)
    q=[[rng.randrange(M) for _ in range(2**i)] for i in range(J)]
    ts=list(transcripts(q)); E={a for add,z in ts for a in add}
    raw={a for layer in q for a in layer}; strict+=E!=raw
    union=set()
    for bank in product((0,1),repeat=M):
        a,z=actual(q,bank); union.update(a)
        solutions=[(aa,zz) for aa,zz in ts if all(bank[k]==b for k,b in zip(aa,zz))]
        assert solutions==[(a,z)]
        comparisons+=1
    assert union==E
    for cap in range(M+1):
        found,calls=enumerate_prefix(E,width,cap)
        assert (found==E if len(E)<=cap else found is None)
        assert calls <= (cap+1)*(width+1)
        enum_checks+=1
for J in range(1,10):
    q=[[2**i-1+j for j in range(2**i)] for i in range(J)]
    E={a for aa,z in transcripts(q) for a in aa}
    assert len(E)==2**J-1
    # Each last-layer bit is pivotal after fixing its ancestor path.
    for leaf in range(2**(J-1)):
        bank=[0]*(2**J-1); prefix=0
        for i in range(J-1):
            b=(leaf>>(J-2-i))&1; bank[q[i][prefix]]=b; prefix=2*prefix+b
        a,z=actual(q,bank); assert a[-1]==q[-1][leaf]
        bank[a[-1]]=1
        aa,zz=actual(q,bank); assert aa==a and z[-1]==0 and zz[-1]==1
        tree_pivots+=1
print(dict(controllers=400, bank_comparisons=comparisons, enumeration_caps=enum_checks, strict_consistency_reductions=strict, tree_leaf_pivots=tree_pivots, discrepancies=0))
