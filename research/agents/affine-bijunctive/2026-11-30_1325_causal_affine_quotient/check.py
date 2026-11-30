import random,itertools,json

def add(B,v):
    while v:
        p=v.bit_length()-1
        if p in B:v^=B[p]
        else:B[p]=v;return True
    return False

def quotient(cols,blocks,core):
    W={}; keep=set(core); ranks=[]
    for universal,inds in reversed(blocks):
        B=W.copy(); h=0
        for i in inds:
            if i not in core and add(B,cols[i]):keep.add(i);h+=1
        if not universal:W=B
        ranks.append(h)
    return keep,list(reversed(ranks))

def truth(cols,rhs,blocks,core,allowed,keep=None):
    if keep is None:keep=set(range(len(cols)))
    def rec(j,s,mask):
        if j==len(blocks):return s==rhs and mask in allowed
        un,inds=blocks[j]; inds=[i for i in inds if i in keep]
        def vals():
            for bits in itertools.product((0,1),repeat=len(inds)):
                a,b=s,mask
                for i,x in zip(inds,bits):
                    if x:a^=cols[i];b^=(1<<i) if i in core else 0
                yield rec(j+1,a,b)
        return all(vals()) if un else any(vals())
    return rec(0,0,0)

def main():
    rng=random.Random(20261130); cases=0; reductions=0; saved=0; true=0; maxq=0
    for _ in range(2500):
        n=rng.randrange(1,12); m=rng.randrange(1,8); cuts=sorted(rng.sample(range(1,n),rng.randrange(min(n,6))))
        bounds=[0]+cuts+[n]; blocks=[((j+rng.randrange(1))%2==1,list(range(a,b))) for j,(a,b) in enumerate(zip(bounds,bounds[1:]))]
        if rng.randrange(2):blocks=[(not q,x) for q,x in blocks]
        cols=[rng.randrange(1<<m) for _ in range(n)]; rhs=rng.randrange(1<<m); core=set(rng.sample(range(n),rng.randrange(min(n,4)+1)))
        allowed={sum(x<<i for i,x in zip(sorted(core),bits)) for bits in itertools.product((0,1),repeat=len(core)) if rng.randrange(3)!=0}
        k,r=quotient(cols,blocks,core); a=truth(cols,rhs,blocks,core,allowed); b=truth(cols,rhs,blocks,core,allowed,k); assert a==b
        cases+=1;true+=a;reductions+=len(k)<n;saved+=n-len(k);maxq=max(maxq,sum(r))
    cols=[1,1]; core=set(); allowed={0}; bs=[(True,[0]),(False,[1])]
    assert truth(cols,0,bs,core,allowed) and not truth(cols,0,[(False,[1]),(True,[0])],core,allowed)
    growing=[]
    for m in (8,32,128,512,2048):
        cols=[1<<i for i in range(m)]*2; bs=[(True,list(range(m))),(False,list(range(m,2*m)))]; keep,r=quotient(cols,bs,set()); assert r==[0,m]
        growing.append(dict(rows=m,variables=2*m,quotient_ranks=r,ordinary_ranks=[m,m]))
    print(json.dumps(dict(random_cases=cases,true_cases=true,false_cases=cases-true,reduced_cases=reductions,variables_removed=saved,max_quotient_sum=maxq,growing=growing,discrepancies=0),indent=2))
if __name__=='__main__': main()
