from itertools import product
from math import comb
from fractions import Fraction


def parity(x):
    return x.bit_count() & 1


def image(rows, y):
    return sum(parity(r & y) << i for i,r in enumerate(rows))


def check_moment():
    M=d=3; n=1<<M
    # One nonlinear precomputed cell and one dense parity cell.
    cells=[tuple(((y&1)!=0) and ((y&2)!=0) for y in range(n)),
           tuple(parity(7&y) for y in range(n))]
    funcs=sorted(set([tuple([0]*n),tuple([1]*n)]+cells+[tuple(1-x for x in v) for v in cells]))
    outputs=[tuple(sum(int(fs[i][y])<<i for i in range(d)) for y in range(n)) for fs in product(funcs,repeat=d)]
    maps=[tuple(image(rows,y) for y in range(n)) for rows in product(range(n),repeat=d)]
    checks=0
    for f in outputs:
        for t in range(2):
            V=sum(comb(d,j) for j in range(t+1))
            counts=[sum((a^b).bit_count()<=t for a,b in zip(g,f)) for g in maps]
            for s in range(M):
                r=M-s; threshold=1<<r
                prob=Fraction(sum(c>=threshold for c in counts),len(maps))
                bound=min(Fraction(1),Fraction((1<<(s+1))*V,1<<d)**r)
                assert prob<=bound,(f,t,s,prob,bound)
                checks+=1
    return len(outputs),len(maps),checks


def check_independence():
    M=3;n=1<<M
    seqs={}
    def rec(prefix,span):
        if prefix: seqs.setdefault(len(prefix),[]).append(prefix)
        if len(prefix)==M:return
        for y in range(n):
            if y not in span:rec(prefix+(y,),span|{x^y for x in span})
    rec((),{0});checks=0
    for C in range(1,1<<n):
        p=Fraction(C.bit_count(),n)
        for s in range(M):
            r=M-s
            if C.bit_count()<1<<r:continue
            vals=seqs[r]
            hits=sum(all(C>>x&1 for x in seq) for seq in vals)
            assert Fraction(hits,len(vals)) >= (p/2)**r
            checks+=1
    return checks


def check_hash():
    M=3;n=1<<M;checks=0
    for t in (1,2):
        images=[]
        for rows in product(range(n),repeat=t):
            for b in range(1<<t):
                images.append(sum(1<<y for y in range(n) if image(rows,y)==b))
        for C in range(1<<n):
            mu=Fraction(C.bit_count(),1<<t)
            prob=Fraction(sum(bool(C&h) for h in images),len(images))
            assert mu/(1+mu)<=prob<=min(1,mu)
            checks+=1
    return checks

if __name__=='__main__':
    print('vector tree functions, linear maps, moment inequalities:',check_moment())
    print('independent sample inequalities:',check_independence())
    print('hash-hit inequalities:',check_hash())
    print('all checks passed')
