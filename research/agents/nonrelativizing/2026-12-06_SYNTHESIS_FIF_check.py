from functools import lru_cache

def run(n):
    M=1<<n; V=(1<<M)-1
    edges=[(x,x^(1<<i)) for x in range(M) for i in range(n) if not x>>i&1]
    E=len(edges); all_e=(1<<E)-1
    @lru_cache(None)
    def comps(mask):
        adj=[0]*M
        for i,(x,y) in enumerate(edges):
            if mask>>i&1: adj[x]|=1<<y; adj[y]|=1<<x
        left=V; out=[]
        while left:
            c=0; f=left&-left
            while f:
                c|=f; nxt=0
                for v in range(M):
                    if f>>v&1: nxt|=adj[v]
                f=nxt&~c
            out.append(c); left&=~c
        return tuple(out)
    color=sum(1<<x for x in range(M) if x&1)
    @lru_cache(None)
    def optimum(mask,c,q,vector):
        # Number of correctly guessed targets, with the uniform posterior.
        # Nonbridge answers are independent of U, so random branching cannot improve this optimum.
        base=1 if vector else max((c&color).bit_count(),(c&~color).bit_count())
        if not q or base==c.bit_count(): return base
        for i in range(E):
            if not mask>>i&1: continue
            x,y=edges[i]
            if not (c>>x&1 and c>>y&1): continue
            new=mask^(1<<i)
            parts=[z for z in comps(new) if z&c]
            base=max(base,sum(optimum(new,z,q-1,vector) for z in parts))
        return base
    minima=[E+1]*(M+1)
    for a in range(1<<M):
        r=a.bit_count(); cut=sum(((a>>x)^(a>>y))&1 for x,y in edges)
        minima[r]=min(minima[r],cut)
    for r in range(M+1):
        assert minima[r]==n*r-2*sum(j.bit_count() for j in range(r))
    rows=[]
    for q in range(M//2+1):
        r=max(j for j in range(M//2+1) if minima[j]<=q)
        scalar=optimum(all_e,V,q,False)
        assert scalar==M//2+r,(n,q,r,scalar)
        vec=optimum(all_e,V,q,True)
        assert vec<=r+1,(n,q,r,vec)
        rows.append((q,r,scalar,vec))
    print('n',n,'cut subsets',1<<M,'DP states',optimum.cache_info().currsize,'rows (q,r,scalar numerator,vector numerator)',rows)
if __name__=='__main__':
    for n in range(1,4):run(n)

def mul(a,b):
    z=0
    while b:
        if b&1:z^=a
        b>>=1;a<<=1
        if a&4:a^=7 # X^2+X+1
    return z

def delta(u,z):
    a=1
    for i,t in enumerate(z):a=mul(a,t if u>>i&1 else 1^t)
    return a

checks=0
for n in range(1,10):
    for u in range(1<<n):
        a=delta(u,[2]*n)
        for i in range(n):
            z=[2]*n;z[i]=3
            b=delta(u,z)
            assert b==mul(a,2 if u>>i&1 else 3)
            checks+=1
print('F4 ratio checks',checks)
