from itertools import product
from random import Random
from hashlib import sha256
# Monomials are variable masks, including mask 0 for constant.
def mul(a,b):
    out=set()
    for x in a:
        for y in b:
            v=x|y
            if v in out: out.remove(v)
            else: out.add(v)
    return out
def evaluate(p,x): return sum((m&x)==m for m in p)%2
def gauss_sum(p,d):
    p=set(p); remaining=(1<<d)-1; factor=1
    while True:
        pair=next((m for m in sorted(p) if m.bit_count()==2),None)
        if pair is None:
            if any(m!=0 for m in p): return 0
            return (-1 if 0 in p else 1)*factor*(1<<remaining.bit_count())
        x=pair&-pair; y=pair^x
        L={m^x for m in p if m&x and not m&y}
        K={m^y for m in p if m&y and not m&x}
        R={m for m in p if not m&pair}
        p=R^mul(L,K); remaining^=pair; factor*=2
def rowbasis(ps):
    basis={}
    for p in ps:
        p=set(p)
        while p:
            pivot=max(p)
            if pivot not in basis: basis[pivot]=p; break
            p^=basis[pivot]
    return list(basis.values())
def fourier_count(ps,d):
    ps=rowbasis(ps); h=len(ps); total=0; acc=set(); prev=0
    for k in range(1<<h):
        g=k^(k>>1)
        if k: acc^=ps[(g^prev).bit_length()-1]
        total+=gauss_sum(acc,d); prev=g
    assert total%(1<<h)==0
    return total>>h
def affine_parameterize(rows,d):
    piv={}
    for p in rows:
        mask=0; rhs=int(0 in p)
        for m in p-{0}:
            assert m.bit_count()==1
            mask^=m
        while mask:
            i=mask.bit_length()-1
            if i not in piv: piv[i]=(mask,rhs); break
            m,r=piv[i]; mask^=m; rhs^=r
        else:
            if rhs: return None
    free=[i for i in range(d) if i not in piv]; z={i:{1<<j} for j,i in enumerate(free)}
    for i in sorted(piv):
        mask,rhs=piv[i]; f={0} if rhs else set(); mask^=1<<i
        while mask:
            v=mask&-mask; mask^=v; f^=z[v.bit_length()-1]
        z[i]=f
    return [z[i] for i in range(d)],len(free)
def substitute(p,z):
    out=set()
    for m in p:
        a={0}
        while m:
            v=m&-m; m^=v; a=mul(a,z[v.bit_length()-1])
        out^=a
    return out
def reduce_kernel(linear,quadratic,d):
    while True:
        ans=affine_parameterize(linear,d)
        if ans is None: return None
        z,d=ans; quadratic=[substitute(p,z) for p in quadratic]
        basis={}; linear=[]
        for q in quadratic:
            q=set(q)
            while True:
                terms=[m for m in q if m.bit_count()==2]
                if not terms:
                    if q: linear.append(q)
                    break
                p=max(terms)
                if p not in basis: basis[p]=q; break
                q^=basis[p]
        quadratic=list(basis.values())
        if not linear: return d,quadratic
def count_system(linear,quadratic,d):
    r=reduce_kernel(linear,quadratic,d)
    if r is None: return 0,0,0
    d,qs=r
    return fourier_count(qs,d),d,len(qs)
def encode(clauses):
    return ([{0,*[1<<v for v in cl]} for cl in clauses],
            [{(1<<cl[0])|(1<<cl[1])} for cl in clauses])
def exact_one(clauses,d): return count_system(*encode(clauses),d)
def prism(n):
    assert n%2==0 and n>=4
    return [((i-1)%n,i,(i+1)%n) for i in range(n)]
def joined_prisms(t,cube=False):
    sizes=[6]*t+([4] if cube else []); offsets=[]; total=0; C=[]
    for n in sizes:
        offsets.append(total); C.extend(tuple(total+v for v in cl) for cl in prism(n)); total+=n
    C=[list(cl) for cl in C]
    for k in range(len(sizes)-1):
        a,b=offsets[k:k+2]; c=a+1; e=b+sizes[k+1]-1
        C[c][C[c].index(a)]=b; C[e][C[e].index(b)]=a
    return [tuple(cl) for cl in C],total
def main():
    import networkx as nx
    rng=Random(39273)
    for d in range(1,9):
        terms=[0]+[1<<i for i in range(d)]+[(1<<i)|(1<<j) for i in range(d) for j in range(i)]
        for _ in range(100):
            p={m for m in terms if rng.randrange(2)}
            assert gauss_sum(p,d)==sum((-1)**evaluate(p,x) for x in range(1<<d))
            L=[{m for m in terms[:d+1] if rng.randrange(2)} for _ in range(rng.randrange(4))]
            Q=[{m for m in terms if rng.randrange(2)} for _ in range(rng.randrange(7))]
            assert count_system(L,Q,d)[0]==sum(all(not evaluate(p,x) for p in L+Q) for x in range(1<<d))
    print('800 Gauss sums and 800 mixed systems passed')
    for n in range(4,13,2):
        C=prism(n); assert exact_one(C,n)[0]==sum(all(sum((x>>i)&1 for i in cl)==1 for cl in C) for x in range(1<<n))==(3 if n%3==0 else 0)
    for n in [4,6,12,24,48,96,192]: print('prism',n,exact_one(prism(n),n))
    for t in [1,2,4,8]:
        C=[(3*i,3*i+1,3*i+2) for i in range(t)]
        assert exact_one(C,3*t)==(3**t,2*t,t)
    for n in [4,8,12]:
        Q=[{(1<<i)|(1<<((i+1)%n))} for i in range(n)]
        assert count_system([],Q,n)[0]==sum(all(not evaluate(p,x) for p in Q) for x in range(1<<n))
    for t in [1,2,3,4,6,8,12,24]:
        for cube in [False,True]:
            C,n=joined_prisms(t,cube); G=nx.Graph(); G.add_nodes_from(range(2*n)); G.add_edges_from((v,n+j) for j,cl in enumerate(C) for v in cl)
            assert nx.is_connected(G) and nx.check_planarity(G)[0] and set(dict(G.degree()).values())=={3}
            if cube:
                assert n%3!=0
                if t==1: assert exact_one(C,n)[0]==0
                continue
            d,qs=reduce_kernel(*encode(C),n); assert (d,len(qs))==(t+1,t)
            for j in range(-1,t+1):
                g=int(j==0); y=[int(j==i+1) for i in range(t)]
                v=sum((g if a%3==0 else y[i] if a%3==1 else 1^g^y[i])<<(6*i+a) for i in range(t) for a in range(6))
                assert all(sum((v>>x)&1 for x in cl)==1 for cl in C)
            if t<=3:
                brute=sum(all(sum((v>>i)&1 for i in cl)==1 for cl in C) for v in range(1<<n))
                assert brute==exact_one(C,n)[0]==2**t+1
            print('joined prism',t,n,d,len(qs),sha256(repr(C).encode()).hexdigest())
    print('Eight connected SAT/UNSAT pairs verified')
if __name__=='__main__': main()
