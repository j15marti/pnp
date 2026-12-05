"""Finite checks for M49-CVR. Python 3, standard library only."""
from itertools import product
from math import comb, log2, ceil
from random import Random
rng=Random(49021)

def rank(mask,d):
    piv={}
    for i in range(d):
        v=(mask>>(i*d))&((1<<d)-1)
        while v:
            k=v.bit_length()-1
            if k in piv: v^=piv[k]
            else: piv[k]=v; break
    return len(piv)

def parity(x): return x.bit_count()&1

def tree(depth, masks, C):
    if depth==0 or rng.random()<.25:
        return (rng.choice([-1,0,1]),rng.randrange(1<<C))
    q=rng.choice(masks); w=max(1,rank(q,2))
    return (q,w,tree(depth-1,masks,C),tree(depth-1,masks,C))

def run(t,x,cap):
    spent=0
    while len(t)==4:
        q,w,l,r=t
        if spent+w>cap:return 0,0,spent,True
        spent+=w;t=r if parity(q&x) else l
    return t[0],t[1],spent,False

def main():
    d=2; N=d*d; M=1<<N; C=2; U=1<<C
    ranks=[rank(x,d) for x in range(M)]
    counts={'joint_cap':0,'fourier_support':0,'tail':0,'compact':0,'failure_escape':0}
    for trial in range(100):
        H=[x for x in range(M) if rng.random()<.8] or [0]
        # Arbitrary prefix, including non-injective maps and frozen policy labels.
        states={}
        for x,u in product(H,range(U)):
            z=rng.randrange(8) if trial%2 else (x^u)%8
            states.setdefault(z,[]).append((x,u))
        e=trial%2; B=sum(comb(C,i) for i in range(e+1))
        for z,pairs in states.items():
            # Each state and challenge chooses a randomized continuation (two equally likely tapes).
            ts=[[tree(3,list(range(M)),C) for _ in range(2)] for a in range(M)]
            for cap in range(5):
                ball=sum(r<=cap for r in ranks)
                score=0
                for x,u in pairs:
                    for a in range(M):
                        for t in ts[a]:
                            g,v,_,abort=run(t,x,cap)
                            if not abort and (v^u).bit_count()<=e: score+=g*(1-2*parity(a&x))
                # S is the sum over two random tapes, so factor 4.
                assert score**2 <= 4*len(pairs)*B*ball*M*M
                counts['joint_cap']+=1
                a=rng.randrange(M); u=rng.randrange(U); t=ts[a][0]
                vals=[]
                for x in range(M):
                    g,v,_,abort=run(t,x,cap)
                    vals.append(g if not abort and (v^u).bit_count()<=e else 0)
                for q in range(M):
                    if ranks[q]>cap:
                        assert sum(v*(1-2*parity(q&x)) for x,v in enumerate(vals))==0
                        counts['fourier_support']+=1
    # Tail arithmetic: ceil(t) terms, geometric deficit <=2; score in [0,1].
    for _ in range(10000):
        d=rng.randrange(1,50); N=d*d; H=rng.uniform(0,2*N); m=rng.random(); t=max(0,(N-H)/(2*d))
        lower=sum(max(0,m-2**((H-N+2*d*k)/2)) for k in range(ceil(t)))
        assert H+2*d*lower+4*d+1e-8>=N*m
        counts['tail']+=1
        D=rng.randrange(1,100); h=rng.uniform(0,D); eta=1-2**(-D/2)
        assert 2**((h-D)/2)<=1-eta+eta*h/D+1e-12
        counts['compact']+=1
    # Overwrite catalyst with source: correct parity, restored only when U=X.
    for n in range(1,7):
        success=sum(u==x for x,u in product(range(1<<n),repeat=2))
        assert success==1<<n
        counts['failure_escape']+=1
    print(counts,'total',sum(counts.values()),'failures 0')
if __name__=='__main__':main()
