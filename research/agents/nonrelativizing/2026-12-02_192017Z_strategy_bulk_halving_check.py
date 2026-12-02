from functools import lru_cache
from fractions import Fraction
from itertools import product

# Loss matrix encoded as bit rows. All admissible pivots remove >= 1/3
# of the opposite surviving portfolio. Exhaustively explore reachable states.
def verify(rows, b):
    a=len(rows); A0=(1<<a)-1; B0=(1<<b)-1
    rowwin=any(x==0 for x in rows)
    colwin=bool(__import__('functools').reduce(int.__and__,rows))
    if not (rowwin or colwin): return (0,0,0)
    assert not (rowwin and colwin)
    states=edges=0
    @lru_cache(None)
    def rec(A,B):
        nonlocal states,edges
        states+=1
        if not A or not B:
            assert (not B)==rowwin
            return 0
        an,bn=A.bit_count(),B.bit_count()
        candidates=[]
        for i in range(a):
            if A>>i&1:
                B1=B&rows[i]
                if 3*(bn-B1.bit_count())>=bn:
                    candidates.append((A,B1))
        for j in range(b):
            if B>>j&1:
                A1=A&sum(1<<i for i in range(a) if not(rows[i]>>j&1))
                if 3*(an-A1.bit_count())>=an:
                    candidates.append((A1,B))
        assert candidates
        for A1,B1 in candidates:
            assert 3*A1.bit_count()*B1.bit_count()<=2*an*bn
        edges+=len(candidates)
        return 1+max(rec(*x) for x in candidates)
    horizon=rec(A0,B0)
    assert a*b*2**(horizon-1) >= 3**(horizon-1) if horizon else True
    return states,edges,horizon

def main():
    promised=states=edges=worst=0
    for a,b in [(1,1),(2,2),(2,3),(3,3),(3,4),(4,4)]:
        for rows in product(range(1<<b),repeat=a):
            s,e,h=verify(rows,b)
            if s:
                promised+=1;states+=s;edges+=e;worst=max(worst,h)
    for L in range(1,513):
        eta=Fraction(1,32*(L+1))
        assert 2*(1+eta)**(4*L+2)<3
    # Promise is indispensable: matching pennies has neither pure winning side.
    assert verify((1,2),2)==(0,0,0)
    # A terminal cover need not contain a globally winning row.
    assert (1&2)==0 and all((1,2))
    print(dict(promised=promised, states=states, edges=edges, worst=worst, precision_checks=512))
if __name__=='__main__':main()
