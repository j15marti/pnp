"""Finite checks of ABI-SOI-RCP: exact two-AND reversible rotating processor."""
from math import gcd, lcm
from itertools import product
from random import Random

M=8
PORT=7

def H(x):
    x ^= ((x&1)&((x>>2)&1))<<1
    return ((x<<1)&255)|(x>>7)

def power(x,t):
    for _ in range(t): x=H(x)
    return x

def permutation_order():
    assert len({H(x) for x in range(256)})==256
    seen=set(); lengths=[]
    for x in range(256):
        if x in seen: continue
        y=x; k=0
        while y not in seen:
            seen.add(y); k+=1; y=H(y)
        assert y==x
        lengths.append(k)
    return lcm(*lengths)

ORDER=permutation_order()

def swap(x,d,j):
    delta=((x>>j)&1)^d
    return x^(delta<<j),d^delta

def padded(n):
    while gcd(n,ORDER)!=1: n+=1
    return n

def block_swap(n,i,j):
    # t = i mod n, and t = PORT-j mod ORDER.
    u=PORT-j
    t=u+ORDER*(((i-u)*pow(ORDER,-1,n))%n)
    assert 0<=t<n*ORDER and t%n==i and t%ORDER==u
    return n*ORDER,t

def compile_program(n,gates):
    assert n>=3 and gcd(n,ORDER)==1
    p=set(); offset=0
    w=n*((6*pow(n,-1,ORDER))%ORDER)
    assert w%n==0 and w%ORDER==6%ORDER
    for i,j,k in gates:
        assert len({i,j,k})==3 and max(i,j,k)<n
        for data,anc in [(i,5),(k,6),(j,7)]:
            length,t=block_swap(n,data,anc);p.add(offset+t);offset+=length
        offset+=w
        for data,anc in [(i,3),(k,4),(j,5)]:
            length,t=block_swap(n,data,anc);p.add(offset+t);offset+=length
    return offset,p

def run(d,length,program,cycles=1):
    # Ring rotations implemented by moving read-head indices, not copying arrays.
    n=len(d); d=d[:]; anc=0
    for t in range(length*cycles):
        i=t%n
        if t%length in program: anc,d[i]=swap(anc,d[i],PORT)
        anc=H(anc)
    assert (length*cycles)%n==0
    return d,anc

def direct(d,gates,cycles):
    d=d[:]
    for _ in range(cycles):
        for i,j,k in gates:d[k]^=d[i]&d[j]
    return d

def test():
    assert ORDER==6960
    # Prove finite local conjugated-swap identity on all 8-bit states.
    conj=0
    for j in range(3,8):
        u=PORT-j
        for x,d in product(range(256),range(2)):
            # Rather than repeatedly replay 6960 steps, compare H^u of each side.
            y,e=swap(power(x,u),d,PORT)
            z,f=swap(x,d,j)
            assert (y,e)==(power(z,u),f)
            conj+=1
    for a,b,c in product(range(2),repeat=3):
        x=(a<<5)|(c<<6)|(b<<7)
        assert power(x,6)==((a<<3)|((c^(a&b))<<4)|(b<<5))
    rng=Random(20261206)
    checks=steps=0
    for n0 in [3,4,5,7,8,11]:
        n=padded(n0)
        for _ in range(2):
            gates=[tuple(rng.sample(range(n0),3)) for _ in range(rng.randint(1,2))]
            d=[rng.randrange(2) for _ in range(n)]
            length,program=compile_program(n,gates)
            cycles=rng.randint(1,2)
            out,anc=run(d,length,program,cycles)
            assert out==direct(d,gates,cycles) and anc==0
            checks+=1;steps+=length*cycles
    print(f'H order {ORDER}; conjugation checks {conj}; all 8 local Toffoli inputs correct')
    print(f'Compiled macro tests {checks}; actual microsteps {steps}; assertion failures 0')

if __name__=='__main__':test()
