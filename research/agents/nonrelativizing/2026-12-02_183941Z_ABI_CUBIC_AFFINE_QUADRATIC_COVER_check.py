from itertools import combinations
from random import Random


def payoff(x, m):
    return sum(((x >> (3*i)) & 7) == 7 for i in range(m)) % 2


def polar(a,b,c,m):
    # determinant of each 3x3 block; rank 3 iff independent
    s=0
    for i in range(m):
        x,y,z=(v >> (3*i) & 7 for v in (a,b,c))
        s ^= int(x != 0 and y not in (0,x) and z not in (0,x,y,x^y))
    return s


def spaces(n,c):
    # unique RREF parity check H, kernel basis from free coordinates
    for piv in combinations(range(n),c):
        free=[j for j in range(n) if j not in piv]
        slots=[(i,j) for i,p in enumerate(piv) for j in free if j>p]
        for a in range(1<<len(slots)):
            rows=[1<<p for p in piv]
            for k,(i,j) in enumerate(slots):
                if a>>k&1: rows[i] |= 1<<j
            yield [ (1<<j) | sum(1<<p for p,row in zip(piv,rows) if row>>j&1) for j in free ]


def cubic_on_basis(basis,m):
    return any(polar(a,b,c,m) for a,b,c in combinations(basis,3))


def anf_degree(basis,offset,m):
    n=len(basis); vals=[]
    for mask in range(1<<n):
        v=offset
        for i,b in enumerate(basis):
            if mask>>i&1: v^=b
        vals.append(payoff(v,m))
    for i in range(n):
        for mask in range(1<<n):
            if mask>>i&1: vals[mask]^=vals[mask^(1<<i)]
    return max((mask.bit_count() for mask,v in enumerate(vals) if v),default=0)


def main():
    count=0
    for m in range(1,4):
        per=0
        for c in range(m):
            for basis in spaces(3*m,c):
                assert cubic_on_basis(basis,m),(m,c,basis)
                per+=1
        print('m',m,'high-dimensional direction spaces',per)
        count+=per
    rng=Random(20261202); checks=0
    for m in range(1,5):
        for _ in range(500):
            basis=[]; span={0}
            for _ in range(rng.randrange(min(3*m,7)+1)):
                v=rng.randrange(1<<(3*m))
                if v not in span:
                    basis.append(v); span |= {s^v for s in span}
            offset=rng.randrange(1<<(3*m))
            assert (anf_degree(basis,offset,m)==3)==cubic_on_basis(basis,m)
            checks+=1
    cover=0
    for m in range(1,6):
        for x in range(1<<(3*m)):
            projected=sum(((x>>(3*i))&1)*((x>>(3*i+1))&1)*((x>>(3*i+2))&1) for i in range(m))%2
            assert payoff(x,m)==projected
            cover+=1
    print('total high-dimensional directions',count,'random affine ANF tests',checks,'cover evaluations',cover,'discrepancies 0')


if __name__=='__main__': main()
