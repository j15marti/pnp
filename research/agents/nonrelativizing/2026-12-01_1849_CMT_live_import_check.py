import random, copy
R=random.Random(20261201)
D=5
def execute(prog, lo, hi, acc, imports, strict=False, globalmem=None, segid=None):
    writes={}; reads=set(); actual={}
    for op,base,v in prog[lo:hi]:
        a=(base+acc)%D
        if op==0:
            if a in writes: val=writes[a]
            elif strict:
                val,j=globalmem.get(a,(0,-1))
                if j>=0: actual[a]=(val,j)
            else:
                reads.add(a); val=imports.get(a,(0,-1))[0]
            acc=(acc+val+v)%7
        else:
            val=(acc+v)%7; writes[a]=val; acc=(acc+v+1)%7
            if strict: globalmem[a]=(val,segid)
    return acc,writes,reads,actual

def make(prog,q,offset):
    cuts=[0]+[t for t in range(1,len(prog)) if t%q==offset]+[len(prog)]
    mem={}; acc=0; bank=[]
    for i,(lo,hi) in enumerate(zip(cuts,cuts[1:])):
        start=acc; acc,w,_,imp=execute(prog,lo,hi,acc,{},True,mem,i)
        bank.append([start,imp])
    return cuts,bank,acc

def verify(prog,cuts,bank,target):
    if len(bank)!=len(cuts)-1 or bank[0][0]!=0: return False
    sims=[]
    for i,(lo,hi) in enumerate(zip(cuts,cuts[1:])):
        acc,imp=bank[i]
        if not 0<=acc<7 or any(not(0<=a<D and 0<=v<7 and 0<=j<i) for a,(v,j) in imp.items()):return False
        end,w,reads,_=execute(prog,lo,hi,acc,imp)
        if end!=(bank[i+1][0] if i+1<len(bank) else target): return False
        sims.append((w,reads))
    for i,(_,imp) in enumerate(bank):
        for a,(v,j) in imp.items():
            if sims[j][0].get(a,-1)!=v:return False
            if any(a in sims[l][0] for l in range(j+1,i)):return False
        for a in sims[i][1]-imp.keys():
            if any(a in sims[l][0] for l in range(i)):return False
    return True

def live_total(prog):
    acc=0; mem={}; trace=[]
    for op,base,v in prog:
        a=(base+acc)%D; trace.append((op,a))
        if op==0:acc=(acc+mem.get(a,0)+v)%7
        else:mem[a]=(acc+v)%7;acc=(acc+v+1)%7
    live=0; prev=set()
    for t in range(len(prog)):
        if t and trace[t-1][0]==1:prev.add(trace[t-1][1])
        for a in prev:
            nxt=next((op for op,b in trace[t:] if a==b),None)
            live+=nxt==0
    return live,acc

honest=mutated=accepted_mutations=shift_checks=0
for trial in range(2000):
    prog=[(R.randrange(2),R.randrange(D),R.randrange(7)) for _ in range(R.randrange(1,31))]
    q=R.randrange(1,len(prog)+1); total,answer=live_total(prog); count=0
    for off in range(q):
        cuts,bank,end=make(prog,q,off); assert end==answer
        assert verify(prog,cuts,bank,answer); honest+=1
        assert not verify(prog,cuts,bank,(answer+1)%7)
        count+=sum(len(imp) for _,imp in bank)
        for _ in range(3):
            b=copy.deepcopy(bank); i=R.randrange(len(b)); a=R.randrange(D)
            if R.randrange(2)==0: b[i][0]=(b[i][0]+1)%7
            elif a in b[i][1]:
                if R.randrange(2):del b[i][1][a]
                else:
                    v,j=b[i][1][a];b[i][1][a]=((v+1)%7,j)
            elif i: b[i][1][a]=(R.randrange(7),R.randrange(i))
            mutated+=1
            ok=verify(prog,cuts,b,answer);accepted_mutations+=ok
            assert not verify(prog,cuts,b,(answer+1)%7)
    assert count<=total
    shift_checks+=1
print(dict(honest=honest,mutated=mutated,accepted_mutations=accepted_mutations,wrong_output_checks=honest+mutated,shift_checks=shift_checks))
