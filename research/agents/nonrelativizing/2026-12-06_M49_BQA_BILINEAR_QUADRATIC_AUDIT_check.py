import itertools, random, math

def mul(x,y,m,p):
    z=0
    while y:
        if y&1:z^=x
        y>>=1;x<<=1
        if x>>m:x^=p
    return z

def parity(x):return x.bit_count()&1

def tree(rng,n,t):
    if not t:return rng.choice((-1,1))
    return (rng.randrange(1,1<<n),tree(rng,n,t-1),tree(rng,n,t-1))
def run(T,u):
    while isinstance(T,tuple):T=T[1+parity(T[0]&u)]
    return T

def check():
    rng=random.Random(49); walsh=gram=cache=0
    for m,p in [(2,7),(3,11),(4,19),(5,37)]:
        k=1<<m; N=k*k
        F=[[1-2*(mul(z,mul(u&(k-1),u>>m,m,p),m,p)&1) for u in range(N)] for z in range(k)]
        for z in range(1,k):
            for l in range(N):
                assert abs(sum(F[z][u]*(1-2*parity(l&u)) for u in range(N)))==k
                walsh+=1
        for t in range(3):
            for trial in range(12):
                g=rng.randrange(0,min(m,3)+1); A=1<<g
                tag=[rng.randrange(A) for _ in range(N)]
                tot=0
                for a in range(A):
                    H=[[F[z][u]*run(tree_z,u) for u in range(N)] for z,tree_z in enumerate(tree(rng,2*m,t) for _ in range(k))]
                    for z in range(k):
                        for w in range(z):
                            assert abs(sum(x*y for x,y in zip(H[z],H[w])))*k <= N*(1<<(2*t))
                            gram+=1
                    tot+=sum(H[z][u] for z in range(k) for u in range(N) if tag[u]==a)
                # advantage^2 <= 2^g(1/k + 2^(2t-m))
                assert tot*tot*k <= (N*k)**2*A*(1+(1<<(2*t)))
                cache+=1
    print(dict(walsh=walsh,gram=gram,cache=cache))
if __name__=='__main__':check()
