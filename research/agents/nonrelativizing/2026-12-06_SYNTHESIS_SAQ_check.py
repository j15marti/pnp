"""M49-SAQ finite truth-table controls; exhaustive oracle, not SAT benchmark."""
from itertools import product

def recover(f,m,bank):
    reps=[0]; cols=[]
    sig=lambda v:tuple(f[x^v] for x in bank)
    seen={sig(0):0}
    for i in range(m):
        e=1<<i; s=sig(e)
        if s not in seen:
            old=reps[:]; bit=len(reps)
            reps += [v^e for v in old]
            for j in range(bit,len(reps)):
                z=sig(reps[j]); assert z not in seen
                seen[z]=j
        cols.append(seen[s])
    return reps,cols

def code(x,cols):
    out=0
    for i,c in enumerate(cols):
        if x>>i&1: out^=c
    return out

def rank(vs):
    b={}
    for v in vs:
        while v:
            j=v.bit_length()-1
            if j in b: v^=b[j]
            else: b[j]=v; break
    return len(b)

functions=values=periods=divisibility=0
for m in range(1,5):
    N=1<<m
    # exhaust all truth tables through dimension 3, structured examples in 4
    tables=range(1<<N) if m<=3 else list(range(0,1<<N,97))+[0,(1<<N)-1]
    for t in tables:
        f=[(t>>x)&1 for x in range(N)]
        P=[v for v in range(N) if all(f[x]==f[x^v] for x in range(N))]
        r=m-rank(P)
        reps,cols=recover(f,m,range(N))
        assert len(reps)==1<<r
        functions+=1
        for x in range(N):
            assert f[x]==f[reps[code(x,cols)]]; values+=1
            assert (code(x,cols)==0)==(x in P); periods+=1
        # split on first m-1 bits, last bit universal
        a=m-1; W=[x for x in range(1<<a) if f[x] and f[x^(1<<a)]]
        rA=rank(cols[:a]); assert len(W)%(1<<(a-rA))==0; divisibility+=1
# Verify promise-bank signatures with every affine flat of codim <=2 in dimension 4.
# An explicit bank: all vectors of Hamming weight <=2; any 2 equations have a solution on <=2 pivot columns.
m=4; bank=[x for x in range(1<<m) if x.bit_count()<=2]; promise=0
for a,b in product(range(1<<m),repeat=2):
    for tab in range(16):
        f=[(tab>>(((a&x).bit_count()%2)+2*((b&x).bit_count()%2)))&1 for x in range(1<<m)]
        reps,cols=recover(f,m,bank)
        assert all(f[x]==f[reps[code(x,cols)]] for x in range(1<<m)); promise+=1
print(dict(functions=functions,value_checks=values,period_checks=periods,winning_count_checks=divisibility,promise_bank_functions=promise))
