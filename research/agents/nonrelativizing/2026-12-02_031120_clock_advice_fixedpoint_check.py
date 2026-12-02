from itertools import product
from random import Random

def gamma(n):
    b=bin(n)[2:]; return '0'*(len(b)-1)+b

def ungamma(s):
    z=s.index('1'); return int(s[z:2*z+1],2),s[2*z+1:]

def prefix(e,d): return '1'*len(e)+'0'+e+gamma(len(d)+1)+d

def parse(x):
    n=x.index('0'); e=x[n+1:2*n+1]; l,tail=ungamma(x[2*n+1:]); l-=1
    return e,tail[:l],tail[l:]

def leq(x,y): return (x&y)==x

def least_fixed(f,l):
    x=0
    for _ in range(l+1):
        y=f(x)
        if x==y: return x
        assert leq(x,y)
        x=y
    raise AssertionError('no fixed point')

def chain_fixed(f,l):
    lo,hi=0,(1<<l)-1; calls=0
    while lo<=hi:
        mid=(lo+hi)//2; z=f(mid); calls+=1
        if z==mid: return mid,calls
        if z>mid: lo=mid+1
        else: hi=mid-1
    raise AssertionError('no chain fixed point')

def audit_chain(f,l):
    lo,hi=0,(1<<l)-1; flo=f(lo); calls=1
    if flo==lo: return ('fixed',lo),calls
    fhi=f(hi); calls+=1
    if fhi==hi: return ('fixed',hi),calls
    assert flo>lo and fhi<hi
    while hi-lo>1:
        mid=(lo+hi)//2; z=f(mid); calls+=1
        if z==mid: return ('fixed',mid),calls
        if z>mid: lo,flo=mid,z
        else: hi,fhi=mid,z
    assert hi==lo+1 and flo>fhi
    return ('inversion',lo,hi),calls

def audit_lattice(f,l):
    prev=None; x=0
    for i in range(l+1):
        y=f(x)
        if x==y: return ('fixed',x),i+1
        if not leq(x,y):
            assert prev is not None and leq(prev,x)
            return ('inversion',prev,x),i+1
        prev,x=x,y
    raise AssertionError('neither fixed point nor inversion')

def main():
    maps=mono=chain=without=0; audits=0
    for f in product(range(4),repeat=4):
        maps+=1
        fixed=[x for x in range(4) if f[x]==x]
        without+=not fixed
        for audit,is_leq in ((audit_chain,lambda x,y:x<=y),(audit_lattice,leq)):
            result,calls=audit(f.__getitem__,2); audits+=1; assert calls<=4
            if result[0]=='fixed': assert f[result[1]]==result[1]
            else:
                _,x,y=result; assert is_leq(x,y) and not is_leq(f[x],f[y])
                if audit==audit_chain: assert y==x+1
        if all(f[i]<=f[i+1] for i in range(3)):
            chain+=1; a,calls=chain_fixed(f.__getitem__,2); assert a in fixed and calls<=3
        if all(not leq(x,y) or leq(f[x],f[y]) for x in range(4) for y in range(4)):
            mono+=1; a=least_fixed(f.__getitem__,2); assert a in fixed and all(leq(a,b) for b in fixed)
    rng=Random(20261202); encodings=0
    for el in range(1,6):
        e='0'*el
        for dl in range(7):
            for d in product('01',repeat=dl):
                d=''.join(d); p=prefix(e,d)
                for tail in ('','0','1011'):
                    assert parse(p+tail)==(e,d,tail); encodings+=1
                assert len(p)==2*el+1+2*((dl+1).bit_length()-1)+1+dl
    trials=500
    for _ in range(trials):
        l=rng.randint(1,10)
        # Monotone maps: each coordinate ORs conjunctions of input bits.
        terms=[[rng.randrange(1<<l) for _ in range(rng.randint(0,5))] for i in range(l)]
        def f(x): return sum(1<<i for i,t in enumerate(terms) if any(leq(s,x) for s in t))
        a=least_fixed(f,l); assert f(a)==a
    for _ in range(trials):
        l=rng.randint(1,10); table=sorted(rng.randrange(1<<l) for _ in range(1<<l))
        a,calls=chain_fixed(table.__getitem__,l); assert table[a]==a and calls<=l+1
    assert all((1-d)!=d for d in (0,1))
    print(dict(two_bit_maps=maps,monotone_maps=mono,chain_monotone_maps=chain,maps_without_fixed_point=without,arbitrary_map_audits=audits,encoding_checks=encodings,random_monotone_maps=trials,random_chain_maps=trials,discrepancies=0))
if __name__=='__main__': main()
