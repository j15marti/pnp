# Check: the trivial language (all n-bit strings, trivial witness) with tape (r,s),
# witness issued iff r != 0^n or x <= s, has universal density 1-2^-n+2^-2n and an
# ordered ladder over tapes (0,s), s=0..2^n-1, with acceptance matrix [x<=s]: full rank over GF(2).
from fractions import Fraction
def rank_gf2(rows):
    rows=[int(''.join(map(str,r)),2) for r in rows]; rk=0
    for bit in reversed(range(max(1,len(rows)))):
        piv=next((i for i in range(rk,len(rows)) if rows[i]>>bit&1),None)
        if piv is None: continue
        rows[rk],rows[piv]=rows[piv],rows[rk]
        for i in range(len(rows)):
            if i!=rk and rows[i]>>bit&1: rows[i]^=rows[rk]
        rk+=1
    return rk
for n in range(1,7):
    N=2**n
    acc=lambda x,r,s: r!=0 or x<=s
    univ=sum(all(acc(x,r,s) for x in range(N)) for r in range(N) for s in range(N))
    assert Fraction(univ,N*N)==1-Fraction(1,N)+Fraction(1,N*N)
    M=[[int(acc(x,0,s)) for s in range(N)] for x in range(N)]
    assert rank_gf2(M)==N
    print(n,"density ok, ladder length",N,"GF(2) rank",N)
