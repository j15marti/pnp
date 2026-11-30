"""Exact guarded factorial moments of a strict balanced DIMACS formula.
Usage: python3 moments.py formula.cnf 3 [1=0 2=1 ...]
No external packages. Counts original assignments. Formal integer arithmetic.
"""
import sys, itertools as it, collections as co, math, json
def moments(F,n,g,R):
    m=len(F); adj=[set() for _ in F]; inc=co.defaultdict(list)
    for j,C in enumerate(F):
        for l in C: inc[abs(l)].append(j)
    for ls in inc.values():
        for j in ls: adj[j].update(ls);adj[j].discard(j)
    levels=[set(),{(j,) for j in range(m)}] if R else [set()]
    for k in range(2,R+1):
        levels.append({tuple(sorted((*X,v))) for X in levels[-1]
                       for v in set().union(*(adj[j] for j in X))-set(X)})
    L=[0]*(R+1); stats=co.Counter()
    for level in levels[1:]:
      for X in sorted(level):
        stats["connected_supports"]+=1;s=len(X);W=[0]*(1<<s)
        for mask in range(1<<s):
            pins=dict(g);j=mask.bit_count();ok=True
            for a in range(s):
                if mask>>a&1:
                    for l in F[X[a]]:
                        v=abs(l);b=int(l<0);stats["literal_visits"]+=1
                        if v in pins and pins[v]!=b:ok=False;break
                        pins[v]=b
                    if not ok:break
            if ok:W[mask]=1<<(3*j-len(pins)+len(g))
        for mask in range(1<<s):
            stats["mobius_subsets"]+=1
            a=[0]*(R+1);sub=mask
            while True:
                a[sub.bit_count()]+=W[sub];stats["subset_terms"]+=1
                if not sub:break
                sub=(sub-1)&mask
            b=[0]*(R+1);sign=(-1)**(s-mask.bit_count())
            for k in range(1,R+1):
                b[k]=k*a[k]-sum(a[j]*b[k-j] for j in range(1,k))
                stats["coefficient_products"]+=k-1;L[k]+=sign*b[k]
    a=[1]+[0]*R
    for k in range(1,R+1):
        v=sum(L[j]*a[k-j] for j in range(1,k+1));assert v%k==0;a[k]=v//k
    M=[]
    for j,v in enumerate(a):
        num=v<<(n-len(g));den=1<<(3*j);assert num%den==0;M.append(num//den)
    return M,dict(stats)
def variance64(F):
    Q=co.Counter()
    for C in F:
        for S in it.combinations(C,2):Q[tuple(sorted(map(abs,S)))]+=math.prod(1 if l>0 else -1 for l in S)
        Q[tuple(sorted(map(abs,C)))]+=math.prod(1 if l>0 else -1 for l in C)
    v=sum(x*x for x in Q.values());assert v<=16*len(F);return v
def order_floor(m,v64,r=0):
    h=m-16*r
    R=max(-1,(h-math.isqrt(2*v64))//8)
    while R>=0 and (h-8*R<0 or (h-8*R)**2<2*v64 or (v64==0 and h==8*R)):R-=1
    return R+1
def partial(M,e,R):
    return sum((-1)**(j-e)*math.comb(j,e)*M[j] for j in range(e,R+1))
def read(path):
    F=[];row=[];n=m=None
    for line in open(path):
        line=line.strip()
        if not line or line.startswith("c"):continue
        if line.startswith("p"):
            _,_,n,m=line.split();n=int(n);m=int(m);continue
        for t in map(int,line.split()):
            if t:row.append(t)
            else:F.append(tuple(row));row=[]
    assert not row and len(F)==m and 3*m==4*n
    assert all(len(C)==3 and len(set(map(abs,C)))==3 and max(map(abs,C))<=n for C in F)
    d=co.Counter(l for C in F for l in C)
    assert all(d[i]==d[-i]==2 for i in range(1,n+1))
    return F,n
def main():
    F,n=read(sys.argv[1]);R=int(sys.argv[2]);assert R>=0
    g={}
    for pin in sys.argv[3:]:
        i,v=map(int,pin.split("="));assert 1<=i<=n and v in (0,1) and (i not in g or g[i]==v);g[i]=v
    M,s=moments(F,n,g,R);v=variance64(F)
    if not g and R>=2:assert v==2*((M[2]<<6)//(1<<n))+8*len(F)-len(F)**2
    print(json.dumps(dict(n=n,m=len(F),guard=g,R=R,moments=[str(x) for x in M],variance64=v,rare_certificate_order_floor=order_floor(len(F),v,len(g)),partial_sums={str(e):[str(partial(M,e,j)) for j in range(e,R+1)] for e in range(R+1)},stats=s),indent=2))
if __name__=="__main__":main()
