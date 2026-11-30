import random,json,hashlib

def solve(M,y):
    h=len(M); a=[row|((y>>i&1)<<h) for i,row in enumerate(M)]
    for j in range(h):
        p=next(i for i in range(j,h) if a[i]>>j&1); a[j],a[p]=a[p],a[j]
        for i in range(h):
            if i!=j and a[i]>>j&1:a[i]^=a[j]
    return sum((a[i]>>h&1)<<i for i in range(h))

def append(rows,indices,pivots,j):
    h=len(indices)
    small=[sum((rows[i]>>c&1)<<q for q,c in enumerate(indices)) for i in pivots]
    rhs=sum((rows[i]>>j&1)<<q for q,i in enumerate(pivots))
    co=solve(small,rhs)
    for i,row in enumerate(rows):
        pred=0
        for q,c in enumerate(indices):
            pred^=(co>>q&1)&(row>>c&1)
        if pred!=(row>>j&1):
            indices.append(j);pivots.append(i);return True
    return False

def quotient(rows,blocks,core):
    inds=[];piv=[];keep=set(core); ds=[]
    for universal,block in reversed(blocks):
        I=inds.copy();P=piv.copy();d=0
        for j in block:
            if j not in core and append(rows,I,P,j):keep.add(j);d+=1
        if not universal:inds,piv=I,P
        ds.append(d)
    return keep,ds[::-1]

def main():
    from check import quotient as reference
    rng=random.Random(20261130); cases=0
    for _ in range(1000):
        n=rng.randrange(1,35);m=rng.randrange(1,35);rows=[rng.randrange(1<<n) for _ in range(m)]
        cols=[sum((row>>j&1)<<i for i,row in enumerate(rows)) for j in range(n)]
        blocks=[(bool(i%2),list(range(i,min(i+3,n)))) for i in range(0,n,3)];core=set(rng.sample(range(n),rng.randrange(min(n,5)+1)))
        assert quotient(rows,blocks,core)==reference(cols,blocks,core);cases+=1
    pairs=[]
    for h in [8,32,128,512,2048]:
        prefix='E '+' '.join(map(str,range(1,h+1)))+'\nA '+' '.join(map(str,range(h+1,2*h+1)))+'\nE '+' '.join(map(str,range(2*h+1,3*h+1)))+'\n'
        matrix=''.join(f'0 {i}\n' for i in range(1,h+1))+''.join(f'0 {h+i} {2*h+i}\n' for i in range(1,h+1))
        for c in (0,1):
            data=(prefix+matrix+f'{c} 1\n').encode('ascii')
            pairs.append(dict(h=h,label=c==0,N=8*len(data),sha256=hashlib.sha256(data).hexdigest(),quotient_ranks=[h,0,h]))
    print(json.dumps(dict(skeleton_comparisons=cases,discrepancies=0,pairs=pairs),indent=2))
if __name__=='__main__':main()
