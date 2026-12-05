"""Replay of CDI-1 macro checker logic (copied semantics) + APEX-2 majority check."""
from itertools import product
def check(n):
    m=1<<n; states=list(product(range(2),repeat=2)); count=0
    for mask in range(1<<m):
        D=[(mask>>x)&1 for x in range(m)]
        def step(i,s):
            bad,mode=s; x=i//2
            return (bad,D[x]) if i%2==0 else (bad|(mode&(1-D[x])),0)
        T=2*m; fw=[{(0,0)}]
        for i in range(T): fw.append({step(i,s) for s in fw[-1]})
        safe=[set() for _ in range(T+1)]; safe[T]={s for s in states if s[0]==0}
        for i in reversed(range(T)): safe[i]={s for s in states if step(i,s) in safe[i+1]}
        for x in range(m):
            assert ((0,1) in fw[2*x+1])==bool(D[x])==((0,1) in safe[2*x+1]); count+=1
    return (1<<m),count
r=[check(n) for n in range(4)]
print('CDI replay tables',sum(a for a,_ in r),'checkpoints',sum(b for _,b in r))
# APEX-2: M(hA,hB,hC)=hA or not hB or not hC ; majority-closure
M={t for t in product((0,1),repeat=3) if t[0] or not t[1] or not t[2]}
maj=lambda a,b,c: tuple(int(a[i]+b[i]+c[i]>=2) for i in range(3))
bad=[(a,b,c) for a in M for b in M for c in M if maj(a,b,c) not in M]
print('APEX-2 M size',len(M),'majority violations',len(bad),'example',bad[0] if bad else None)
