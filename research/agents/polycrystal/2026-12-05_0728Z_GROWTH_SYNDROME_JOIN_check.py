"""SCD-2 independent exact finite join checker, seed 202612050729."""
import random,time,json,resource
from collections import Counter
def span(bs):
    s=[0]
    for b in bs:s += [x^b for x in s]
    return s
def basis(xs):
    d={}
    for x in xs:
        while x:
            i=x.bit_length()-1
            if i not in d:d[i]=x;break
            x^=d[i]
    return list(d.values())
def kernel(cols):
    d={}; out=[]
    for i,x in enumerate(cols):
        t=1<<i
        while x:
            j=x.bit_length()-1
            if j not in d:d[j]=(x,t);break
            y,u=d[j];x^=y;t^=u
        if not x:out.append(t)
    return out
def xor(xs):
    a=0
    for x in xs:a^=x
    return a
def apply(bits,cols):return xor(x for i,x in enumerate(cols) if bits>>i&1)
def fwht(a,c):
    h=1
    while h<len(a):
        for i in range(0,len(a),2*h):
            for j in range(i,i+h):
                x,y=a[j],a[j+h];a[j],a[j+h]=x+y,x-y;c['butterflies']+=1
        h*=2
def join(W,A,B,b=0,base=(0,0,0)):
    assert xor(base)==b
    K=W[0]&W[1]&W[2]; kb=basis(K); ks=span(kb); ki={x:i for i,x in enumerate(ks)}
    qbs=[]
    for s in W:
        whole=basis(s); ext=[]; cur=kb[:]
        for v in whole:
            if len(basis(cur+[v]))>len(cur):cur.append(v);ext.append(v)
        qbs.append(ext)
    kd={x.bit_length()-1:x for x in kb}
    def quotient(x):
        for j in sorted(kd,reverse=True):
            if x>>j&1:x^=kd[j]
        return x
    cols=sum(qbs,[]); ker=kernel([quotient(x) for x in cols]); l=len(ker); k=len(kb)
    dims=list(map(len,qbs)); assert 2*l<=sum(dims)
    c=Counter(); out=set(); masks=[(1<<v)-1 for v in dims]
    for v in span(ker):
        c['quotient_triples']+=1; u=[]
        for bs,mask in zip(qbs,masks):u.append(apply(v&mask,bs));v>>=len(bs)
        shift=ki[xor(u)]
        a=[int((base[0]^u[0]^x) in A) for x in ks]; bb=[int((base[1]^u[1]^x) in B) for x in ks]
        c['table_reads']+=2*len(ks)
        fwht(a,c);fwht(bb,c);a=[x*y for x,y in zip(a,bb)];c['products']+=len(a);fwht(a,c)
        for j,x in enumerate(a):
            assert x>=0 and x%len(ks)==0
            if x:out.add(base[2]^u[2]^ks[j^shift])
    return out,dict(k=k,l=l,dims=dims,counts=dict(c))
def direct(A,B,W3,b,base3):return {a^x^b for a in A for x in B if (a^x^b^base3) in W3}
def main():
    start=time.perf_counter();rng=random.Random(202612050729);tot=Counter()
    for _ in range(1000):
        r=rng.randint(1,7); V=[set(span(basis(rng.randrange(1<<r) for _ in range(rng.randint(0,r))))) for j in range(3)]
        W=[V[i]&{a^b for a in V[(i+1)%3] for b in V[(i+2)%3]} for i in range(3)]
        base=tuple(rng.choice(sorted(s)) for s in V); b=xor(base)
        A={base[0]^x for x in W[0] if rng.random()<.6};B={base[1]^x for x in W[1] if rng.random()<.6}
        got,info=join(W,A,B,b,base);want=direct(A,B,W[2],b,base[2]);assert got==want;tot.update(info['counts']);tot['direct_pairs']+=len(A)*len(B)
    rows=[]
    for k,a in [(0,1),(0,2),(0,3),(0,4),(0,5),(2,2),(4,2),(6,2),(8,0),(10,0),(12,0)]:
        K=[1<<i for i in range(k)]; P=[[1<<(k+a*j+i) for i in range(a)] for j in range(3)]
        W=[set(span(K+P[i]+P[(i+1)%3])) for i in range(3)]
        t=time.perf_counter();got,info=join(W,W[0],W[1]);assert got==W[2]; assert info['l']==3*a and info['k']==k
        rows.append(dict(k=k,a=a,w=k+2*a,naive_pairs=len(W[0])*len(W[1]),seconds=time.perf_counter()-t,**{x:y for x,y in info.items() if x!='k'}))
    print(json.dumps(dict(random_tests=1000,random_counts=dict(tot),rows=rows,seconds=time.perf_counter()-start,rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),indent=2))
if __name__=='__main__':main()
