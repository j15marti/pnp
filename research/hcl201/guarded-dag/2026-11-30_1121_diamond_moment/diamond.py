import itertools as it, math, hashlib, json
from collections import Counter

def build(b,twist):
    edges=[]
    for i in range(b):
        a,c,d,f=range(4*i,4*i+4) # ports a,c; other two d,f
        edges.extend([(a,d),(a,f),(c,d),(c,f),(d,f),(c,4*((i+1)%b))])
    inc=[[] for _ in range(4*b)]
    for j,(u,v) in enumerate(edges):
        inc[u].append(j+1);inc[v].append(-(j+1) if twist and j==5 else j+1)
    clauses=[tuple(c) for row in inc for c in (row,[-x for x in row])]
    counts=Counter(x for c in clauses for x in c)
    assert all(len(set(map(abs,c)))==3 for c in clauses)
    assert all(counts[i]==counts[-i]==2 for i in range(1,6*b+1))
    data=('p cnf %d %d\n'%(6*b,8*b)+''.join(' '.join(map(str,c))+' 0\n' for c in clauses)).encode()
    return inc,clauses,hashlib.sha256(data).hexdigest(),8*len(data)

def mul(a,b):
    out=[0]*(len(a)+len(b)-1)
    for i,x in enumerate(a):
        for j,y in enumerate(b):out[i+j]+=x*y
    return out

def poly(b):
    a=[1];d=[1]
    for _ in range(b):a=mul(a,[19,30,12,2,1]);d=mul(d,[-1,2,0,-2,1])
    return [x+y for x,y in zip(a,d)],[x-y for x,y in zip(a,d)]

def moments(p):return [sum(x*math.comb(i,j) for i,x in enumerate(p) if i>=j) for j in range(len(p))]

def brute(b,twist):
    inc,clauses,sha,N=build(b,twist);n=6*b;v=4*b
    masks=[(sum(1<<(abs(l)-1) for l in row),sum(1<<(abs(l)-1) for l in row if l<0)) for row in inc]
    hist=[0]*(v+1); pin=[0]*(v+1); marked=[0]*(1<<v) if b<=2 else None
    for x in range(1<<n):
        flags=0
        for i,(mask,neg) in enumerate(masks):
            y=(x^neg)&mask
            if y==0 or y==mask:flags|=1<<i
        e=flags.bit_count();hist[e]+=1
        if x&1:pin[e]+=1
        if marked is not None:marked[flags]+=1
    if marked is not None:
        for i in range(v):
            for s in range(1<<v):
                if not s&(1<<i):marked[s]+=marked[s|(1<<i)]
    assert [2*x for x in pin]==hist
    word=sum((1<<(6*i))+(1<<(6*i+3)) for i in range(b))
    assert all(any(bool(word&(1<<(abs(l)-1)))==(l>0) for l in c) for c in clauses)
    return hist,marked,sha,N

def main():
    visits=marked_checks=moment_checks=0; records=[]
    for b in (1,2,3,4,8,16,32,64,128,256):
        yes,no=poly(b);n=6*b;v=4*b
        assert min(yes+no)>=0 and sum(yes)==sum(no)==2**n
        assert yes[-1]==2 and no[-1]==0 and no[-2]==4*b
        assert yes[0]>0 and no[0]>0
        if b<=32:
            my,mn=moments(yes),moments(no)
            assert all(my[j]==mn[j] for j in range(3*b))
            assert my[3*b]-mn[3*b]==2**(b+1);moment_checks+=3*b+1
        if b<=3:
            y,Y,shaY,N=brute(b,False);z,Z,shaN,NN=brute(b,True);visits+=2*2**n
            assert y==yes and z==no
            if Y is not None:
                for s in range(1<<v):
                    if s.bit_count()<3*b:assert Y[s]==Z[s];marked_checks+=1
        else:
            _,_,shaY,N=build(b,False);_,_,shaN,NN=build(b,True)
        records.append(dict(b=b,n=n,v=v,N_yes=N,N_no=NN,sha_yes=shaY,sha_no=shaN,first_moment=3*b,first_difference_bits=b+2,top_yes=yes[-1],top_no=no[-1],near_top_no=no[-2],sat_count_yes_bits=yes[0].bit_length(),sat_count_no_bits=no[0].bit_length(),explicit_marked_terms=math.comb(v,3*b)))
    print(json.dumps(dict(assignment_visits=visits,marked_checks=marked_checks,moment_checks=moment_checks,records=records),indent=2))
if __name__=='__main__':main()
