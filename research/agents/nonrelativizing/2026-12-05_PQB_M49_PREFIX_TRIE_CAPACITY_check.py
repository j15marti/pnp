from itertools import combinations, product
from collections import Counter
from math import log2
from random import Random

def mismatch(y,a,k):
    return k-(y^a).bit_length() if y==a else k-(y^a).bit_length()+1

def transcript(y,bank,k):
    return tuple(mismatch(y,a,k) for a in bank)

def check_bank(k,bank,even):
    cells={transcript(y,bank,k) for y in even}
    assert len(cells)<=1+k*len(bank)
    # The longest common-prefix reply determines the complete transcript.
    seen={}
    for y in even:
        t=transcript(y,bank,k)
        if t:
            i=max(range(len(t)),key=lambda i:t[i]); key=(i,t[i])
        else: key=()
        assert key not in seen or seen[key]==t
        seen[key]=t
    return len(cells)

def run():
    rng=Random(49); banks=0; fiberchecks=0; starchecks=0
    for k in range(2,9):
        even=[y for y in range(1<<k) if y.bit_count()%2==0]
        odd=[y for y in range(1<<k) if y.bit_count()%2]
        bs=( [tuple(a for i,a in enumerate(odd) if mask>>i&1) for mask in range(1<<len(odd))] if k<=4 else [tuple(rng.sample(odd,rng.randrange(len(odd)+1))) for _ in range(150)])
        for bank in bs: check_bank(k,bank,even);banks+=1
        # arbitrary nonlinear partitions; exact scalar recovery entails a common bank separating the fiber.
        for _ in range(100):
            C=rng.randrange(1,len(even)+1); fibers={}
            for y in even:fibers.setdefault(rng.randrange(C),[]).append(y)
            weighted=0
            for A in fibers.values():
                # independent target-dependent banks greedily selected to resolve each coordinate
                union=set(); total=0
                for i in range(k):
                    B=[]; unresolved={(x,y) for x,y in combinations(A,2) if ((x^y)>>i)&1}
                    while unresolved:
                        a=max(odd,key=lambda a:sum(mismatch(x,a,k)!=mismatch(y,a,k) for x,y in unresolved))
                        new={(x,y) for x,y in unresolved if mismatch(x,a,k)==mismatch(y,a,k)}
                        assert len(new)<len(unresolved); unresolved=new; B.append(a)
                    union.update(B);total+=len(B)
                assert len({transcript(y,sorted(union),k) for y in A})==len(A)
                assert 1+k*total>=len(A)
                weighted+=len(A)*total/k/len(even);fiberchecks+=1
            assert 1+k*k*weighted+1e-8>=len(even)/len(fibers)
    # Nonlinear Hamming-star block construction, one parallel query per block.
    for k in (4,8,16):
        if k>8: words=range(0,1<<k,7)
        else: words=range(1<<k)
        for y in words:
            if y.bit_count()%2:continue
            syn=0
            for i in range(k):
                if y>>i&1:syn^=i
            a=y^(1<<syn)
            assert a.bit_count()%2 and a^y==1<<syn
            assert mismatch(y,a,k)==k-syn
            starchecks+=1
    portchecks=0
    for k in range(4,10):
        odd=[y for y in range(1<<k) if y.bit_count()%2]
        for b in range(1,k-1):
            for _ in range(30):
                A=rng.sample(odd, rng.randrange(1,min(1<<b,len(odd))+1))
                m=(1<<(b+1))-1
                z=next(z for z in range(m+1) if all((a&m)!=z for a in A))
                ys=[y for y in range(1<<k) if y.bit_count()%2==0 and y&m==z]
                assert len(ys)==1<<(k-b-2)
                for a in A:
                    j=((a^z)&m).bit_length()-1
                    assert j>=0 and all((a^y)>>j&1 for y in ys)
                portchecks+=1
    print(f'PASS: {banks} query banks, {fiberchecks} nonlinear fibers, {starchecks} star points, {portchecks} succinct-port families')
if __name__=='__main__':run()
