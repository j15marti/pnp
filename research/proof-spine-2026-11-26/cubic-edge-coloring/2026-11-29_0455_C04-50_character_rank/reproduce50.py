"""Compact deterministic trace replay. Dependency check40.py at pin dff23bd4b387997ff2d35c77ee491dda0be753f6 (C04-40 directory).
Usage: python reproduce50.py JOINT-24.eb.json or RANDOM-3CNF-40.eb.json.
No previous certificate or source map required. Full independent checker is separate.
"""
import sys,json,hashlib,collections as co
from pathlib import Path
from check40 import reconstruct

ROOTS={
'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209':(5363624,[2097152,16,8,4096,64,4],2),
'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb':(5027816,[4194304],None)}

def fw(a):
    k=1
    while k<len(a):
        for i in range(0,len(a),2*k):
            for j in range(i,i+k):
                u,v=a[j],a[j+k];a[j]=u+v;a[j+k]=u-v
        k*=2
    return a

def span(ms):
    B={}
    for m in ms:
        while m:
            p=m.bit_length()-1
            if p in B:m^=B[p]
            else:B[p]=m;break
    return {p:(v,i) for i,(p,v) in enumerate(sorted(B.items()))}

def coords(m,B):
    z=0
    while m:
        p=m.bit_length()-1;v,i=B[p];m^=v;z^=1<<i
    return z

def project(F,H):
    g=min(H);V=[v for v in H if v!=g];scale=1<<len(V);P=co.Counter()
    for S,A,_ in F:
        U=[v for v in S if v!=g];A=set(A)
        a=[int(sum(((w>>U.index(v))&1)<<j for j,v in enumerate(S) if v!=g) not in A) for w in range(1<<len(U))]
        for k,b in enumerate(fw(a)):
            if b:P[sum(1<<V.index(v) for j,v in enumerate(U) if k>>j&1)]+=b*(scale>>len(U))
    return {m:b for m,b in P.items() if b},V,g,scale

def step(P,d):
    bit=1<<(d.bit_length()-1);A=co.Counter();L=[]
    for m,b in P.items():
        if (m&d).bit_count()%2:L.append((m&~bit,b))
        else:A[m&~bit]+=b
    if not L:return {m:b for m,b in A.items() if b},0
    m0=L[0][0];B=span(m^m0 for m,b in L);r=len(B);assert r<=12;basis=[v for v,i in B.values()];a=[0]*(1<<r)
    for m,b in L:a[coords(m^m0,B)]+=b
    for j,b in enumerate(fw([-abs(v) for v in fw(a)])):
        assert b%(1<<r)==0
        if b:
            m=0
            for k,v in enumerate(basis):
                if j>>k&1:m^=v
            A[m]+=b//(1<<r)
    return {m:b for m,b in A.items() if b},r

def main(path):
    raw=Path(path).read_bytes();sha=hashlib.sha256(raw).hexdigest();N,D,expected=ROOTS[sha];assert N==len(raw)*8
    F,H,_,_=reconstruct(json.loads(raw));P,V,g,scale=project(F,H);active=list(range(len(V)))
    cert=dict(model='STRICT-EB4-v1',sha256=sha,N_bits=N,guard='EMPTY',residual='ROOT',gauge=g,carrier_order=V,scale=scale,initial=sorted(P.items()),steps=[],remaining=len(V)-len(D),minimum_numerator=None if expected is None else expected*scale)
    for d in D:
        assert all(not(d>>i&1) or i in active for i in range(len(V)))
        P,r=step(P,d);active.remove(d.bit_length()-1);cert['steps'].append(dict(direction=d,rank=r,coefficients=sorted(P.items())))
    val=None
    if expected is not None:
        assert len(active)<=18;a=[0]*(1<<len(active))
        for m,b in P.items():a[sum(((m>>i)&1)<<j for j,i in enumerate(active))]=b
        val=min(fw(a));assert val==expected*scale
    b=(json.dumps(cert,separators=(',',':'))+'\n').encode();print(json.dumps(dict(sha256=sha,N_bits=N,remaining=len(active),terms=len(P),minimum_numerator=val,scale=scale,certificate_sha256=hashlib.sha256(b).hexdigest())))
if __name__=='__main__':main(sys.argv[1])
