"""Finite RTE-1/2 encoding and endpoint checks, not solver performance evidence."""
from itertools import product

def h(n):
    b=bin(n)[2:]; return '1'*len(b)+'0'+b

def read_h(s,k):
    start=k
    while k<len(s) and s[k]=='1': k+=1
    l=k-start
    if not l or k>=len(s) or k+1+l>len(s): raise ValueError
    b=s[k+1:k+1+l]
    if l>1 and b[0]!='1': raise ValueError
    return int(b,2),k+1+l

def lit(v,w): return '0'+format(v,f'0{w}b')

def encode(x):
    n=len(x); assert n
    w=(4*n).bit_length()
    return h(4*n)+h(n)+''.join(lit(v,w) for i,b in enumerate(x) for v in (4*i+1,4*i+2,4*i+3+int(b)))

def tag_bit(x,j):
    n=len(x); hd=h(4*n)+h(n); w=(4*n).bit_length()
    if j<len(hd): return hd[j]
    i,r=divmod(j-len(hd),3*(w+1)); k,z=divmod(r,w+1)
    if i>=n: raise IndexError
    v=4*i+(1 if k==0 else 2 if k==1 else 3+int(x[i]))
    return lit(v,w)[z]

def decode(s):
    try:
        nv,k=read_h(s,0); n,k=read_h(s,k)
        if n==0 or nv!=4*n: return None
        w=nv.bit_length(); step=w+1
        if len(s)!=k+3*n*step: return None
        out=[]
        for i in range(n):
            rec=[s[k+j*step:k+(j+1)*step] for j in range(3)]
            if any(r[0]!='0' for r in rec): return None
            a,b,c=(int(r[1:],2) for r in rec)
            if (a,b)!=(4*i+1,4*i+2) or c not in (4*i+3,4*i+4): return None
            out.append(str(c-(4*i+3))); k+=3*step
        return ''.join(out)
    except (ValueError,IndexError): return None

def toy_marker(x, f):
    # W runs f on decoded source, marks the result, then returns SAT.
    y=decode(encode(x)); b=int(f(y)); return (b,1)

counts=dict(tags=0,bits=0,mutations=0,endpoint=0,field=0)
for n in range(1,11):
    for tup in product('01',repeat=n):
        x=''.join(tup); s=encode(x); assert decode(s)==x
        counts['tags']+=1
        for j,b in enumerate(s):
            assert tag_bit(x,j)==b; counts['bits']+=1
            # Single-bit corruption either fails recognition or decodes to a valid tag.
            m=s[:j]+str(1-int(b))+s[j+1:]; y=decode(m)
            if y is not None: assert encode(y)==m
            counts['mutations']+=1
        for f in (lambda z:False,lambda z:True,lambda z:sum(map(int,z))%2,lambda z:'11' in z):
            b,root=toy_marker(x,f); assert root==1 and b==int(f(x))
            for j in (0,1):
                assert int(j==b)==((1-b)*(1-j)+b*j)
                counts['endpoint']+=1
            for p in (3,5,7,11):
                mid=pow(2,-1,p)
                assert ((1-b)*(1-mid)+b*mid)%p==mid
                for z in range(p):
                    v=((1-b)*(1-z)+b*z)%p
                    if z!=mid: assert (v-(1-z))*pow((2*z-1)%p,-1,p)%p==b
                    counts['field']+=1
print(counts,'all passed')
