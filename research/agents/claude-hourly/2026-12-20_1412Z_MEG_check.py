# MEG-1 checker: positive existential 3-CNF encoding of monotone functions.
# For every monotone f on n<=4 vars, build E(y)=exists x,g: AND_i(~x_i|y_i) & Tseitin(C_f)(x,g) & g_out,
# where C_f is the DNF-of-minterms circuit with fan-in-2 gates (negation only on x/gates, y positive).
# Verify E == f exhaustively and that y occurs only positively.
import itertools, sys
def monotone_funcs(n):
    pts=list(range(1<<n)); res=[]
    for tt in range(1<<(1<<n)):
        ok=all(not((tt>>a)&1) or ((tt>>b)&1) for a in pts for b in pts if a&b==a)
        if ok: res.append(tt)
    return res
def build(n,tt):
    # variables: y 0..n-1, x n..2n-1, gates after
    cls=[]; nv=[2*n]
    def new(): nv[0]+=1; return nv[0]-1
    lit=lambda v,s: (v,s)  # s=True positive
    for i in range(n): cls.append([(n+i,False),(i,True)])
    def AND(a,b):
        g=new(); cls.extend([[(g,False),(a,True)],[(g,False),(b,True)],[(g,True),(a,False),(b,False)]]); return g
    def OR(a,b):
        g=new(); cls.extend([[(g,True),(a,False)],[(g,True),(b,False)],[(g,False),(a,True),(b,True)]]); return g
    terms=[]
    for m in range(1<<n):
        if (tt>>m)&1:
            vs=[n+i for i in range(n) if (m>>i)&1]
            if not vs: t=new(); cls.append([(t,True)])
            else:
                t=vs[0]
                for v in vs[1:]: t=AND(t,v)
            terms.append(t)
    if not terms: o=new(); cls.append([(o,False)])
    else:
        o=terms[0]
        for t in terms[1:]: o=OR(o,t)
    cls.append([(o,True)])
    return cls,nv[0]
def sat_given_y(cls,nvars,n,y):
    # brute force over x, derive gates by unit propagation is overkill; brute over x then propagate gates deterministically
    free=list(range(n,nvars))
    # gates are functionally determined; brute force only over x and check existence via search on remaining small set
    from itertools import product
    for xs in product([0,1],repeat=n):
        a={i:(y>>i)&1 for i in range(n)}; a.update({n+i:xs[i] for i in range(n)})
        rest=[v for v in range(2*n,nvars)]
        # gates in creation order are determined by inputs: solve by trying unit propagation
        changed=True
        while changed:
            changed=False
            for c in cls:
                un=[l for l in c if l[0] not in a]
                if any(l[0] in a and a[l[0]]==l[1] for l in c): continue
                if len(un)==1: a[un[0][0]]=1 if un[0][1] else 0; changed=True
        if all(v in a for v in rest) and all(any(a[v]==s for v,s in c) for c in cls): return True
    return False
tot=0
for n in range(1,5):
    for tt in monotone_funcs(n):
        cls,nv=build(n,tt)
        assert all(s for c in cls for v,s in c if v<n), "y negative"
        assert all(len(c)<=3 for c in cls)
        for y in range(1<<n):
            assert sat_given_y(cls,nv,n,y)==bool((tt>>y)&1),(n,tt,y)
            tot+=1
print("MEG-1 positive encoding: all monotone f, n<=4, checks:",tot,"discrepancies: 0")
