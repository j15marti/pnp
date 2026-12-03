import random
from itertools import product

def lin(cols,x):
    y=0
    for i,c in enumerate(cols):
        if (x>>i)&1:y^=c
    return y

def reduce(v,basis):
    for b in basis:
        if v & (1<<(b.bit_length()-1)):v^=b
    return v

def sparse_game(base, moves, quant, basis, targets, complement=False):
    # targets are sparse exceptional cosets; complement means true outside them.
    basis=sorted(basis,reverse=True)
    E={reduce(t,basis) for t in targets}
    base=reduce(base,basis)
    original=len(E)
    for a,q in zip(reversed(moves),reversed(quant)):
        a=reduce(a,basis)
        if not a:continue
        # On the exceptions use the dual quantifier when truth is co-sparse.
        use_or=(q=='E') ^ complement
        p=1<<(a.bit_length()-1)
        counts={}
        for t in E:
            u=t^a if t&p else t
            counts[u]=counts.get(u,0)+1
        E={u for u,k in counts.items() if use_or or k==2}
        if base&p:base^=a
        basis=sorted(basis+[a],reverse=True)
        assert len(E)<=original
    return (base in E)^complement

def transform(start, mats, offsets, d):
    P=[1<<i for i in range(d)]
    base=0; moves=[]
    for B,(c0,c1) in zip(reversed(mats),reversed(offsets)):
        base^=lin(P,c0)
        moves.append(lin(P,c0^c1))
        P=[lin(P,c) for c in B]
    return base^lin(P,start),list(reversed(moves))

def brute(start,mats,offsets,quant,accept,i=0):
    if i==len(quant):return accept(start)
    vals=[brute(lin(mats[i],start)^c,mats,offsets,quant,accept,i+1) for c in offsets[i]]
    return any(vals) if quant[i]=='E' else all(vals)

def main():
    rng=random.Random(328); count=0; leafchecks=0
    for d in range(1,7):
        for _ in range(200):
            n=rng.randrange(1,9); start=rng.randrange(1<<d)
            mats=[[rng.randrange(1<<d) for _ in range(d)] for _ in range(n)]
            offsets=[(rng.randrange(1<<d),rng.randrange(1<<d)) for _ in range(n)]
            quant=[rng.choice('EA') for _ in range(n)]
            basis=[]
            for _ in range(rng.randrange(d+1)):
                b=reduce(rng.randrange(1<<d),basis)
                if b:basis=sorted(basis+[b],reverse=True)
            targets={reduce(rng.randrange(1<<d),basis) for _ in range(rng.randrange(9))}
            base,moves=transform(start,mats,offsets,d)
            for bits in product((0,1),repeat=n):
                s=start; z=base
                for i,b in enumerate(bits):
                    s=lin(mats[i],s)^offsets[i][b]
                    if b:z^=moves[i]
                assert s==z;leafchecks+=1
            for comp in (False,True):
                exact=brute(start,mats,offsets,quant,lambda x:(reduce(x,basis) in targets)^comp)
                assert exact==sparse_game(base,moves,quant,basis,targets,comp);count+=1
    # Independently check branch-dependent diagonal encoding of CNF and QBF.
    diagchecks=0; qchecks=0
    for _ in range(400):
        n=rng.randrange(1,7); c=rng.randrange(1,8)
        clauses=[[ (rng.randrange(n),rng.randrange(2)) for _ in range(rng.randrange(4))] for _ in range(c)]
        masks=[[sum((not any(i==j and b==v for j,v in cl))<<k for k,cl in enumerate(clauses)) for b in (0,1)] for i in range(n)]
        vals={}
        for bits in product((0,1),repeat=n):
            s=(1<<c)-1
            for i,b in enumerate(bits):s&=masks[i][b]
            expected=all(any(bits[j]==v for j,v in cl) for cl in clauses)
            assert (s==0)==expected; vals[bits]=expected;diagchecks+=1
        quant=[rng.choice('EA') for _ in range(n)]
        def game(i,s,prefix):
            if i==n:return s==0,vals[prefix]
            a,b=zip(*(game(i+1,s&masks[i][v],prefix+(v,)) for v in (0,1)))
            op=any if quant[i]=='E' else all
            return op(a),op(b)
        x,y=game(0,(1<<c)-1,());assert x==y;qchecks+=1
    print(f'{count} sparse/co-sparse games; {leafchecks} affine leaf checks; {diagchecks} diagonal assignment checks; {qchecks} diagonal QBF checks; zero failures')
if __name__=='__main__':main()
