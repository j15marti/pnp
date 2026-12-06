from itertools import product
from random import Random

def matrix(n, z):
    return [[(z >> (i*n+j)) & 1 for j in range(n)] for i in range(n)]

def mul(a,b):
    n=len(a)
    return [[sum(a[i][k]*b[k][j] for k in range(n))%2 for j in range(n)] for i in range(n)]

def mux(xs,i):
    # Complete fixed topology binary mux tree; select bits least-significant first.
    layer=xs[:]
    while len(layer)>1:
        bit=i&1
        layer=[(x & (1-bit)) ^ (y & bit) for x,y in zip(layer[::2],layer[1::2])]
        i>>=1
    return layer[0]

def mv(a,r):
    return [sum(x*y for x,y in zip(row,r))%2 for row in a]

def circuit(a,b,i,j):
    n=len(a)
    return sum(mux([a[u][k] for u in range(n)],i)*mux(b[k],j) for k in range(n))%2

def main():
    counts={'product_entries':0,'zero_gate_wire_decode':0,'freivalds_pairs':0,'freivalds_tapes':0}
    rng=Random(49)
    for n,pairs in [(2,product(range(16),repeat=2)),(4,((rng.getrandbits(16),rng.getrandbits(16)) for _ in range(128))),(8,((rng.getrandbits(64),rng.getrandbits(64)) for _ in range(32)))]:
        for az,bz in pairs:
            a,b=matrix(n,az),matrix(n,bz); c=mul(a,b)
            wires=[]
            for i,j in product(range(n),repeat=2):
                v=circuit(a,b,i,j)
                assert v==c[i][j]; counts['product_entries']+=1
                wires.append(v)
            for k,w in enumerate(wires):
                assert (0,1)[w]==c[k//n][k%n]; counts['zero_gate_wire_decode']+=1
            if n==2:
                for zz in range(16):
                    z=matrix(n,zz); good=0
                    for r in product((0,1),repeat=n):
                        good+=mv(a,mv(b,r))==mv(z,r); counts['freivalds_tapes']+=1
                    assert good==2**n if z==c else good<=2**(n-1)
                    counts['freivalds_pairs']+=1
    print(counts, 'total',sum(counts.values()))
if __name__=='__main__': main()
