from itertools import product
from random import Random

def endpoint(F, a, x, mode):
    # finite stand-in for a certified fast-forward mode; enumerate only in test
    b=a
    while b<len(F) and F[b][x]==mode[x]:
        x=mode[x]; b+=1
    return b,x

def exact(F,x,modes,costs):
    H=len(F); states=[x]
    for f in F: states.append(f[states[-1]])
    d=[0]+[10**9]*H
    for a in range(H):
        d[a+1]=min(d[a+1],d[a]+1) # unit fallback
        for mode,c in zip(modes,costs):
            b,_=endpoint(F,a,states[a],mode)
            for j in range(a+1,b+1): d[j]=min(d[j],d[a]+c)
    return d[-1],states

def frontier(F,x,modes,costs,B,states):
    R=[(0,x)]
    checks=0
    for b in range(1,B+1):
        a,y=R[b-1]; best=(a,y)
        if a<len(F): best=(a+1,F[a][y])
        for mode,c in zip(modes,costs):
            if c<=b:
                a,y=R[b-c]; z=endpoint(F,a,y,mode)
                if z[0]>best[0]:best=z
        assert best[1]==states[best[0]]; checks+=1
        R.append(best)
    return R,checks

def full_frontiers(F,states,modes,costs,B):
    H=len(F); d=[0]+[10**9]*H
    for a in range(H):
        d[a+1]=min(d[a+1],d[a]+1)
        for mode,c in zip(modes,costs):
            end,_=endpoint(F,a,states[a],mode)
            for j in range(a+1,end+1): d[j]=min(d[j],d[a]+c)
    return [max(i for i,c in enumerate(d) if c<=b) for b in range(B+1)]

def greedy(F,x,modes):
    a=0;k=0
    while a<len(F):
        best=max([endpoint(F,a,x,m) for m in modes]+[(a+1,F[a][x])],key=lambda z:z[0])
        a,x=best;k+=1
    return k

def main():
    rng=Random(20261205); n=checks=0
    modes=list(product(range(2),repeat=2))
    def test(F,x,modes,costs):
        nonlocal n,checks
        opt,states=exact(F,x,modes,costs)
        R,c=frontier(F,x,modes,costs,len(F),states); checks+=c
        assert [a for a,_ in R]==full_frontiers(F,states,modes,costs,len(F));checks+=len(R)
        assert next(b for b,(a,_) in enumerate(R) if a==len(F))==opt;checks+=1
        assert greedy(F,x,modes)==exact(F,x,modes,[1]*len(modes))[0];checks+=1;n+=1
    for H in range(1,6):
        for F in product(modes,repeat=H):
            for x in range(2):test(F,x,modes,[1,2,3,4])
    for _ in range(2000):
        K=rng.randrange(2,7); H=rng.randrange(1,30); m=[tuple(rng.randrange(K) for _ in range(K)) for _ in range(rng.randrange(1,8))]
        F=[tuple(rng.randrange(K) for _ in range(K)) for _ in range(H)]
        test(F,rng.randrange(K),m,[rng.randrange(1,10) for _ in m])
    for H in range(4,257,4):
        # trajectory 0,0,1,1,0,... via clock resets
        F=[(((i+1)//2)%2,)*2 for i in range(H)]
        assert greedy(F,0,modes)==H//2+1;checks+=1
    pulse=0
    for m in range(1,4):
        for table in product(range(2),repeat=2**m):
            F=[]
            for bit in table:F.extend([(0,1),(bit,bit),(0,0),(0,1)])
            F.append((0,1))
            assert greedy(F,0,[(0,1)])==3*sum(table)+1;checks+=1;pulse+=1
            assert exact(F,0,[(0,1)],[1])[1][-1]==0;checks+=1
    print(f'{n} networks; {pulse} pulse tables; {checks} comparisons; zero failures')
if __name__=='__main__':main()
