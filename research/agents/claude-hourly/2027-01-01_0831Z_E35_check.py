import itertools
# T(x,y,u,v)=[x=v][y=u]; check T is a permutation matrix across row cut (xy|uv) and column cut (xu|yv)
for w in (1,2,3):
    q=1<<w; R=range(q)
    T=lambda x,y,u,v: int(x==v and y==u)
    def perm(f):
        M=[[f(a,b) for b in itertools.product(R,R)] for a in itertools.product(R,R)]
        return all(sum(r)==1 for r in M) and all(sum(c)==1 for c in zip(*M))
    print(w, perm(lambda a,b:T(a[0],a[1],b[0],b[1])), perm(lambda a,b:T(a[0],b[0],a[1],b[1])))
# t-cube antipodal predicate, t=3,w=1: every axis cut is a permutation matrix
t=3
pts=list(itertools.product((0,1),repeat=t)); idx={p:i for i,p in enumerate(pts)}
pairs=[(p,tuple(1-c for c in p)) for p in pts if p<tuple(1-c for c in p)]
for j in range(t):
    A=[p for p in pts if p[j]==0]; B=[p for p in pts if p[j]==1]
    ok=True; cnt={}
    for vals in itertools.product((0,1),repeat=2**t):
        val=all(vals[idx[a]]==vals[idx[b]] for a,b in pairs)
        if val:
            ka=tuple(vals[idx[p]] for p in A); kb=tuple(vals[idx[p]] for p in B)
            cnt.setdefault(('a',ka),0); cnt[('a',ka)]+=1; cnt.setdefault(('b',kb),0); cnt[('b',kb)]+=1
    print('cube axis',j,'perm:',all(v==1 for v in cnt.values()) and len(cnt)==2*2**(2**(t-1)))
