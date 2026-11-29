"""Standalone checker for the new JOINT-24 certificate and integer XOR min-join.
Generate native file via pinned compile.js and benchmarks.json. Run python replay.py JOINT-24.eb.json.
The checker uses only native bytes; no source map. Python 3.10+, numpy.
"""
import collections, hashlib, itertools as it, json, sys
import numpy as np
H=lambda b:hashlib.sha256(b).hexdigest()
E="e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209"
ORDER=[50,66,82,98,1042,1058,2514,2530,2546,114,130,146,162,178,194,258,274,290,306,322,338,354,370,386,402,450,466,482,498,514,530,626,642,658,674,690,706,722,738,754,770,786,802,818,834,850,866,882,898,914,930,946,978,994,1010,1026,1074,1154,1170,1186,1202,1218,1234,1250,1266,1282,1298,1314,1330,1346,1362,1378,1442,1458,1474,1490,1506,1522,1538,1554,1570,1586,1618,1634,1650,1746,1762,1778,1794,1810,1826,1842,1858,1874,1890,1906,1922,1938,1954,1970,1986,2002,2018,2034,2050,2066,2098,2114,2130,2178,2194,2210,2226,2242,2258,2322,2338,2354,2370,2386,2402,2418,2434,2450,2466,2562,2578,2594,2706,2722,2738,2754,2770,2786,2802,2818,2834,2850,2866,2882,2898,2914,2930,2946,2962,2978,2994,3010,3026,3042,3058,3074,3090,3106,3122,3138,962,1602,2082,2,2482,9,34,242,434,610,1138,1426,1730,2162,2306,2489,2498,2690,18,25,210,226,418,425,546,562,578,594,1090,1106,1122,1394,1410,1666,1682,1698,1714,2146,2153,2274,2290,2610,2626,2642,2658,2674,217,233,553,601,1097,1129,1113,1401,1417,1673,1721,2281,2297,2617,2681,2649,569,585,1689,1705,2633,2665,41,33,969,17,544,225,1,561,416,417,10]
def project(G):
    assert G["format"]=="STRICT-EB4-v1"
    n=len(G["types"])*4;adj=[[] for _ in range(n)];pairs=set();ports=set()
    for a,b,s in G["edges"]:
        k=tuple(sorted((a//4,b//4)));assert k[0]!=k[1] and k not in pairs and a not in ports and b not in ports and s in (0,1)
        pairs.add(k);ports.update([a,b]);adj[a].append((b,s));adj[b].append((a,s))
    assert ports==set(range(n))
    for i,t in enumerate(G["types"]):
        assert t in ("E","B")
        if t=="E":
            for j in range(1,4):a=4*i;b=a+j;adj[a].append((b,0));adj[b].append((a,0))
    ids=[-1]*n;sg=[0]*n
    for p in range(n):
        if ids[p]>=0:continue
        ids[p]=p;Q=[p]
        for a in Q:
            for b,s in adj[a]:
                if ids[b]<0:ids[b]=p;sg[b]=sg[a]^s;Q.append(b)
                else:assert ids[b]==p and sg[b]==sg[a]^s
    D={}
    for i,t in enumerate(G["types"]):
        if t!="B":continue
        s=tuple(sorted(set(ids[4*i:4*i+4])))
        r=tuple(x for x in it.product((0,1),repeat=len(s)) if sum(x[s.index(ids[p])]^sg[p] for p in range(4*i,4*i+4))==2)
        D.setdefault((s,r),[]).append(i)
    F=[(s,r,tuple(o)) for (s,r),o in D.items()]
    while True:
        count=collections.Counter(v for s,r,o in F for v in s);new=[];changed=False
        for s,r,o in F:
            keep=[j for j,v in enumerate(s) if count[v]>1];ns=tuple(s[j] for j in keep)
            if ns!=s:changed=True;r=tuple(sorted({tuple(a[j] for j in keep) for a in r}))
            new.append((ns,r,o))
        F=new
        if not changed:return F
def closure(F,g):
    d={v:{0,1} for s,r,o in F for v in s};d.update({v:{b} for v,b in g.items()})
    while True:
        old={v:frozenset(x) for v,x in d.items()};out=[]
        for s,r,o in F:
            rr=tuple(a for a in r if all(b in d[v] for v,b in zip(s,a)))
            assert rr
            for j,v in enumerate(s):d[v].intersection_update(a[j] for a in rr)
            out.append((s,rr,o))
        if old==d:return out,{v:next(iter(x)) for v,x in d.items() if len(x)==1}
def replay(F,guard):
    F,g=closure(F,guard);T=[]
    for s,r,o in F:
        ns=tuple(v for v in s if v not in g)
        rr={tuple(a[j] for j,v in enumerate(s) if v not in g) for a in r}
        if len(rr)!=2**len(ns):T.append((ns,rr))
    trace=[];checks=0
    for v in ORDER:
        take=[(s,r) for s,r in T if v in s];T=[(s,r) for s,r in T if v not in s]
        u=tuple(sorted(set().union(*(s for s,r in take))));ns=tuple(x for x in u if x!=v)
        assert len(u)<=14
        words=np.arange(1<<len(u),dtype=np.uint32);good=np.ones(len(words),dtype=bool)
        for s,r in take:
            key=np.zeros(len(words),dtype=np.uint32)
            for x in s:key=(key<<1)|((words>>(len(u)-1-u.index(x)))&1)
            allowed=np.zeros(1<<len(s),dtype=bool)
            for a in r:
                k=0
                for b in a:k=k*2+b
                allowed[k]=True
            good &= allowed[key];checks+=len(words)
        p={tuple((w>>(len(u)-1-u.index(x)))&1 for x in ns) for w in words[good].tolist()}
        tab=np.zeros((2,)*len(ns),dtype=bool)
        for a in p:tab[a]=True
        trace.append(dict(v=v,scope=list(u),input_count=len(take),survivors=len(p),hash=H(tab.tobytes())))
        if not p:
            assert v==ORDER[-1]
            return H((json.dumps(trace,separators=(",",":"))+"\n").encode()),checks
        if len(p)!=1<<len(ns):T.append((ns,p))
    raise AssertionError("no contradiction")
def fwht(a):
    a=list(a);h=1
    while h<len(a):
        for i in range(0,len(a),2*h):
            for j in range(i,i+h):u,v=a[j],a[j+h];a[j],a[j+h]=u+v,u-v
        h*=2
    return a
def xor_min(a,b):
    n=len(a);t=n.bit_length()-1;assert n==1<<t and len(b)==n
    stride=t+1
    A=fwht([0 if c is None else 1<<(stride*c) for c in a])
    B=fwht([0 if c is None else 1<<(stride*c) for c in b])
    C=fwht([x*y for x,y in zip(A,B)])
    out=[]
    for c in C:
        assert c>=0 and c%n==0;c//=n
        out.append(None if c==0 else ((c&-c).bit_length()-1)//stride)
    return out
if __name__=="__main__":
    raw=open(sys.argv[1],"rb").read();assert H(raw)==E and len(raw)*8==5363624
    F=project(json.loads(raw));assert H((json.dumps(F,separators=(",",":"))+"\n").encode())=="1b9cd0099eab02e20d03f5f760a82923bd3278fdd3c8107eda965a05108c27e9"
    for b,expected in enumerate(["8548d2cd689f6f502033f8f79abd1fb1d58fa2de751bd9e97d9c2f251b2943e4","3d8b73a9e5f55bebf28673119c107d961d1a6d88e4e2f59060d214c2d1de6b1a"]):
        digest,checks=replay(F,{0:b});assert digest==expected and checks==1402352;print("guard",b,"UNSAT",digest,checks)
    import random
    rng=random.Random(2931)
    for t in range(1,8):
        n=1<<t
        for k in range(20):
            a=[None if rng.random()<.3 else rng.randrange(5) for _ in range(n)]
            b=[None if rng.random()<.3 else rng.randrange(5) for _ in range(n)]
            assert xor_min(a,b)==[min((a[x]+b[x^y] for x in range(n) if a[x] is not None and b[x^y] is not None),default=None) for y in range(n)]
    for t in (4,6,8,10,12,14):
        a=[x.bit_count() for x in range(1<<t)];assert xor_min(a,a)==a
    print("140 random XOR joins and 6 growing paired controls passed")
