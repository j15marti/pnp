from itertools import product
from random import Random

# Records: (key, kind, index, bit), kind 0=bank, 1=query, 2=dummy.
def bitonic(records, key):
    a = list(records)
    assert len(a) and len(a) & (len(a)-1) == 0
    k = 2
    while k <= len(a):
        j = k//2
        while j:
            for i in range(len(a)):
                l = i ^ j
                if l > i:
                    up = (i & k) == 0
                    if (key(a[i]) > key(a[l]) if up else key(a[i]) < key(a[l])):
                        a[i],a[l] = a[l],a[i]
            j //= 2
        k *= 2
    return a

def batch(qs, minority, default, width):
    rec = [(x,0,0,1-default) for x in minority]
    rec += [(x,1,i,default) for i,x in enumerate(qs)]
    pad = 1 << (max(1,len(rec))-1).bit_length()
    rec += [(1<<width,2,0,default)]*(pad-len(rec))
    rec = bitonic(rec, lambda a: (a[0],a[1],a[2]))
    last_key, val = -1, default
    out = []
    for x,kind,i,bit in rec:
        if x != last_key: val=default
        if kind == 0: val=bit
        out.append((x,kind,i,val))
        last_key=x
    out = bitonic(out, lambda a: (a[1]!=1,a[2]))
    return tuple(a[3] for a in out[:len(qs)])

def bank(table, keys):
    sides = [{q for q in keys if table[q]==b} for b in (0,1)]
    b = min((0,1),key=lambda i:len(sides[i]))
    return sides[b], 1-b

def main():
    checks=0
    for width in (1,2):
        domain=range(1<<width)
        for table in product((0,1),repeat=len(domain)):
            for j in (1,2,3):
                for qs in product(domain,repeat=j):
                    minority, default=bank(table,qs)
                    assert batch(qs,minority,default,width)==tuple(table[q] for q in qs)
                    checks+=1
    rng=Random(328)
    adaptive=0
    for _ in range(300):
        width=rng.randrange(2,7); domain=1<<width
        table=[rng.randrange(2) for _ in range(domain)]
        states=[(x,) for x in range(domain)]
        for _ in range(4):
            j=rng.randrange(1,9)
            offsets=[rng.randrange(domain) for _ in range(j)]
            def queries(s):
                return tuple((s[0]+a+sum((i+1)*b for i,b in enumerate(s[1:])))%domain for a in offsets)
            bankset,default=bank(table,[q for s in states for q in queries(s)])
            next_states=[]
            for s in states:
                qs=queries(s)
                result=batch(qs,bankset,default,width)
                assert result==tuple(table[q] for q in qs)
                next_states.append((s[0],)+result)
                adaptive+=1
            states=next_states
    print(f'{checks} exhaustive batches; {adaptive} adaptive state-round checks; 0 discrepancies')
if __name__=='__main__': main()
