# F2 degree of LT(i,j)=[i<j] on b-bit indices (2b variables), and GF(2) rank of the 2^b x 2^b matrix
import itertools
def anf_degree(f,nv):
    a=[f(x) for x in range(1<<nv)]
    for i in range(nv):
        for x in range(1<<nv):
            if x>>i&1: a[x]^=a[x^(1<<i)]
    return max((bin(x).count('1') for x in range(1<<nv) if a[x]),default=-1)
def rank2(rows):
    r=0;rows=list(rows)
    for bit in reversed(range(max(rows).bit_length())):
        p=next((k for k in range(r,len(rows)) if rows[k]>>bit&1),None)
        if p is None: continue
        rows[r],rows[p]=rows[p],rows[r]
        for k in range(len(rows)):
            if k!=r and rows[k]>>bit&1: rows[k]^=rows[r]
        r+=1
    return r
for b in range(1,7):
    D=1<<b
    deg=anf_degree(lambda x:int((x&(D-1))<((x>>b))),2*b)
    M=[sum(1<<j for j in range(D) if i<=j) for i in range(D)]  # upper triangular incl diagonal
    print(f"b={b} D={D} F2-degree([i<j])={deg} (2b={2*b}) GF2-rank(triangular)={rank2(M)}")
