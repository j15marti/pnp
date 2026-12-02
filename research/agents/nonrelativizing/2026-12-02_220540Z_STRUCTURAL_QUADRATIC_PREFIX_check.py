"""QAC-1: deterministic small-instance independent verification (no dependencies)."""
import random,itertools
R=random.Random(20261202)

def parity(x): return x.bit_count()&1

def rref(rows,n):
    rows=list(rows); j=0
    for i in range(n):
        h=next((h for h in range(j,len(rows)) if rows[h]>>i&1),None)
        if h is None: continue
        rows[j],rows[h]=rows[h],rows[j]
        for h in range(len(rows)):
            if h!=j and rows[h]>>i&1: rows[h]^=rows[j]
        j+=1
    if any(a==(1<<n) for a in rows): return None
    return tuple(rows[:j])

def inside(A,x,n): return A is not None and all(parity(a&x)==(a>>n) for a in A)

def project(A,n,m):
    # eliminate high n-m coordinates first, keep low m
    if A is None: return None,None
    # rotate bit layout so eliminated coordinates pivot first
    d=n-m; low=(1<<m)-1
    rows=[((a&low)<<d)|((a>>m)&((1<<d)-1))|((a>>n)<<n) for a in A]
    rows=rref(rows,n)
    pr=[a>>d for a in rows if not a&((1<<d)-1)]
    return rref(pr,m),len(rows)-len(pr)

def eval_poly(P,x): return sum((x&a)==a for a in P)&1

def anf(values,n):
    a=list(values)
    for i in range(n):
        for j in range(1<<n):
            if j>>i&1:a[j]^=a[j^(1<<i)]
    return {i for i,v in enumerate(a) if v}

def value(rep,x,n):
    guards,labels,P=rep
    for i,b in enumerate(labels):
        if not inside(guards[i+1],x,n):return b
    return eval_poly(P,x)

def eliminate(rep,n,m,universal):
    guards,labels,P=rep
    b=0 if universal else 1
    # compute existential attainment of b, complement for universal
    proj=[project(A,n,m) for A in guards]
    out=[proj[0][0]]; labs=[]
    for i,label in enumerate(labels):
        if label==b and (proj[i+1][0] is None or proj[i+1][1]>proj[i][1]):
            # constant true inside current projected guard
            return out,[v^universal for v in labs],({0} if not universal else set())
        labs.append(int(label==b)); out.append(proj[i+1][0])
        if out[-1] is None:
            return out,[v^universal for v in labs],set()
    # Find affine section and basis of fiber kernel. For checker only,
    # derive section by solving a permuted RREF with quantified pivots first.
    A=guards[-1]; d=n-m; low=(1<<m)-1
    rows=rref([((a&low)<<d)|((a>>m)&((1<<d)-1))|((a>>n)<<n) for a in A],n)
    piv={ (a&-a).bit_length()-1:a for a in rows }
    yp={i:a for i,a in piv.items() if i<d}
    free=[i for i in range(d) if i not in yp]
    def subst(x,z):
        t=(x<<d)|sum(((z>>j)&1)<<i for j,i in enumerate(free))
        for i,a in yp.items():
            if parity(a&t)^(a>>n):t|=1<<i
        return x|((t&((1<<d)-1))<<m)
    # For verification use small Hamming ball to recover all quadratic coefficients.
    qdim=m+len(free)
    def f(t):return eval_poly(P,subst(t&low,t>>m))
    c=f(0); linear=[f(1<<i)^c for i in range(qdim)]
    coeff={(i,j):f((1<<i)|(1<<j))^linear[i]^linear[j]^c for i in range(qdim) for j in range(i+1,qdim)}
    if any(v for (i,j),v in coeff.items() if i>=m):
        tail={0}; return out,[v^universal for v in labs],tail^{0} if universal else tail
    eqs=[]
    for j in range(m,qdim):
        eqs.append(sum(coeff[i,j]<<i for i in range(m))|(linear[j]<<m))
    E=rref(list(out[-1])+eqs,m)
    tail=({0} if c^(1-b) else set())|{1<<i for i in range(m) if linear[i]}|{(1<<i)|(1<<j) for (i,j),v in coeff.items() if j<m and v}
    # q(x,0)==b; outside E a nonconstant affine fiber attains both polarities
    labs.append(1);out.append(E)
    if universal: tail^={0}
    return out,[v^universal for v in labs],tail

def run():
    comparisons=0;steps=0;maxguards=0
    for trial in range(2000):
        n=R.randrange(1,10); P={a for a in range(1<<n) if a.bit_count()<=2 and R.randrange(2)}
        rep=([()],[],P)
        while n:
            m=R.randrange(n); universal=R.randrange(2)
            new=eliminate(rep,n,m,universal)
            for x in range(1<<m):
                vals=[value(rep,x|(y<<m),n) for y in range(1<<(n-m))]
                expected=int(all(vals) if universal else any(vals))
                assert value(new,x,m)==expected,(trial,n,m,rep,new,x,expected)
                comparisons+=1
            assert len(new[1])<=len(rep[1])+1
            maxguards=max(maxguards,len(new[1]));steps+=1;n=m;rep=new
    print(dict(random_quadratic_matrices=2000,elimination_steps=steps,pointwise_comparisons=comparisons,max_guards=maxguards,discrepancies=0))
if __name__=='__main__':run()

def converse_checks():
    count=0; nflags=0; prefix_checks=0
    for trial in range(500):
        n=R.randrange(1,8); P={a for a in range(1<<n) if a.bit_count()<=2 and R.randrange(2)}
        guards=[()]; labels=[]; rows=[]; bits=[]
        # random nested affine spaces via independent or dependent new equations
        for j in range(R.randrange(n+2)):
            bit=R.randrange(2); newrows=[R.randrange(1<<(n+1)) for _ in range(R.randrange(1,4))]
            labels.append(bit); guards.append(rref(list(guards[-1])+newrows,n))
            rows.extend(newrows); bits.extend([bit]*len(newrows))
            if guards[-1] is None:break
        # compress to independent rows, retaining at most one contradiction
        reduced=[]; rb=[]; A=()
        for a,b in zip(rows,bits):
            new=rref(list(A)+[a],n)
            if new is None:
                reduced.append(1<<n); rb.append(b); break
            if len(new)>len(A):reduced.append(a);rb.append(b)
            A=new
        assert len(reduced)<=n+1
        # explicit quantified quadratic expression q + sum_j z_j*g_j(x)
        for x in range(1<<n):
            def game(j,p):
                if j<0:return p
                g=parity(reduced[j]&x)^(reduced[j]>>n)
                # z_j is the outermost remaining quantifier; first guard is innermost
                u,v=game(j-1,p),game(j-1,p^g)
                return (u|v) if rb[j] else (u&v)
            assert game(len(reduced)-1,eval_poly(P,x))==value((guards,labels,P),x,n)
            count+=1
        nflags+=1
        # independent check: block elimination labels are subsequence of reverse prefix
        rep=([()],[],P); seq=[]
        while n:
            m=R.randrange(n); u=R.randrange(2);seq.append(1-u)
            rep=eliminate(rep,n,m,u)
            it=iter(seq)
            assert all(any(s==b for s in it) for b in rep[1]);prefix_checks+=1;n=m
    print(dict(random_flags=nflags,converse_pointwise_comparisons=count,prefix_subsequence_checks=prefix_checks,discrepancies=0))

if __name__=='__main__':converse_checks()
