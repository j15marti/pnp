# Depth-d relative-guard frontier consensus with signed-partition NAE closure
# on the common-anchor NAE4 chart of random 3-CNF (z = coordinate 0).
import random, sys, json, subprocess
def gen(n, m, seed):
    R=random.Random(seed); F=[]
    for _ in range(m):
        vs=R.sample(range(1,n+1),3); F.append([(v,R.randint(0,1)) for v in vs])
    return F
class DSU:
    def __init__(s,n): s.p=list(range(n)); s.x=[0]*n
    def copy(s): d=DSU.__new__(DSU); d.p=s.p[:]; d.x=s.x[:]; return d
    def find(s,a):
        if s.p[a]==a: return a,0
        r,o=s.find(s.p[a]); s.p[a]=r; s.x[a]^=o; return r,s.x[a]
    def union(s,a,b,t):  # a xor b = t ; returns False on conflict, None if known, True if new
        ra,oa=s.find(a); rb,ob=s.find(b)
        if ra==rb: return None if oa^ob==t else False
        s.p[ra]=rb; s.x[ra]=oa^ob^t; return True
def close(D,F):
    # factor = NAE(l1,l2,l3,z): literal value = x_v xor sign ; z literal sign 0
    ch=True
    while ch:
        ch=False
        for C in F:
            lits=C+[(0,0)]; cls={}
            taut=False
            for v,s in lits:
                r,o=D.find(v); val=o^s
                if r in cls and cls[r]!=val: taut=True; break
                cls[r]=val
            if taut: continue
            if len(cls)==1: return False
            if len(cls)==2:
                (ra,a),(rb,b)=cls.items()
                # values a^x_ra, b^x_rb must differ: x_ra xor x_rb = a^b^1
                r=D.union(ra,rb,a^b^1)
                if r is False: return False
                if r: ch=True
    return True
def leaves(D,F,order,d):
    if not close(D,F): return []
    if d==0: return [D]
    for v in order:
        if D.find(v)[0]!=D.find(0)[0]: break
    else: return [D]
    out=[]
    for t in (0,1):
        E=D.copy(); E.union(v,0,t); out+=leaves(E,F,order,d-1)
    return out
def run(F,n,d,maxit=50):
    deg=[0]*(n+1)
    for C in F:
        for v,_ in C: deg[v]+=1
    order=sorted(range(1,n+1),key=lambda v:-deg[v])
    root=DSU(n+1); adm=0
    for it in range(maxit):
        if not close(root,F): return 'NO',adm
        L=leaves(root.copy(),F,order,d)
        if not L: return 'NO',adm
        # consensus: signature vectors relative to coordinate grouping
        sig={}
        for i in range(n+1):
            vec=[]
            ref=None
            for D in L:
                r,o=D.find(i); vec.append((r,o))
            sig.setdefault(tuple(r for r,_ in vec),[]).append((i,vec))
        new=0
        for key,grp in sig.items():
            i0,v0=grp[0]
            for i,v in grp[1:]:
                ds=set(a[1]^b[1] for a,b in zip(v,v0))
                if len(ds)==1:
                    r=root.union(i,i0,ds.pop())
                    if r is False: return 'NO',adm
                    if r: new+=1
        if new==0: return 'STUCK',adm
        adm+=new
    return 'CAP',adm
if __name__=='__main__':
    res=[]
    for n in [20,30,40,50,60,70,80]:
        m=round(4.6*n)
        for seed in range(3):
            F=gen(n,m,1000*n+seed)
            for d in range(0,13):
                st,adm=run(F,n,d)
                if st=='NO' or d==12: break
            res.append(dict(n=n,seed=seed,min_depth_refute=d if st=='NO' else None,status=st,admitted=adm))
            print(res[-1],flush=True)
    json.dump(res,open('frontier_family.json','w'),indent=1)
