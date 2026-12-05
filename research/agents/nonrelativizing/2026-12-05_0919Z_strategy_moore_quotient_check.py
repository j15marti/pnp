from itertools import product
import random

def traces(f,g,length):
    out=[]
    for s in range(len(f)):
        row=[]
        for _ in range(length):
            row.append(g[s]); s=f[s]
        out.append(tuple(row))
    return out

def check(f,g,stats):
    n=len(f); full=traces(f,g,n+1); r=len(set(full))
    assert len(set(full))==len(set(traces(f,g,n+2)))
    for k in range(1,n+1):
        sig=traces(f,g,k); bank=sorted(set(sig)); assert (len(bank)<=k)==(r<=k)
        stats['cap_checks']+=1
        if len(bank)>k: continue
        idx={a:i for i,a in enumerate(bank)}; q=[idx[a] for a in sig]
        rep=[q.index(i) for i in range(len(bank))]; delta=[q[f[s]] for s in rep]; h=[g[s] for s in rep]
        for s in range(n):
            assert delta[q[s]]==q[f[s]] and h[q[s]]==g[s]
            a,b=s,q[s]
            for _ in range(2*n+1):
                assert g[a]==h[b];a,b=f[a],delta[b];stats['quotient_steps']+=1
    stats['maps_outputs']+=1

def reset_check(f,g,start,stats):
    n=len(f); L=1
    while L<n+2:L*=2
    q=start
    for _ in range(L-2):q=f[q]
    expected=g[q]
    def step(s):
        phase,q,b=s
        if phase==0:q=start
        elif phase==L-1:b=g[q]
        else:q=f[q]
        return ((phase+1)%L,q,b)
    for s in product(range(L),range(n),range(2)):
        a=s
        for _ in range(2*L):a=step(a)
        for _ in range(L+1):
            assert a[2]==expected;stats['reset_checks']+=1;a=step(a)

def main():
    st=dict(maps_outputs=0,cap_checks=0,quotient_steps=0,sharpness_checks=0,reset_checks=0)
    for n in (2,4):
        for f in product(range(n),repeat=n):
            for g in product(range(2),repeat=n):check(f,g,st)
    rng=random.Random(20261205)
    for _ in range(300):
        n=rng.choice((5,8,16)); f=[rng.randrange(n) for _ in range(n)];g=[rng.randrange(2) for _ in range(n)]
        check(f,g,st);reset_check(f,g,rng.randrange(n),st)
    for k in range(1,65):
        f=[max(0,s-1) for s in range(k+1)];g=[int(s==0) for s in range(k+1)]
        assert len(set(traces(f,g,k-1)))==k
        assert len(set(traces(f,g,k)))==k+1;st['sharpness_checks']+=1
    print(st)
if __name__=='__main__':main()
