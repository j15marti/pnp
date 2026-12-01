from fractions import Fraction as F
from itertools import product
from random import Random

def truth(prefix, table):
    if not prefix: return bool(table[0])
    mid = len(table)//2
    vals = truth(prefix[1:],table[:mid]),truth(prefix[1:],table[mid:])
    return any(vals) if prefix[0]=='E' else all(vals)

def selected_check(prefix,table,answer,h):
    if not answer:
        prefix=''.join('A' if c=='E' else 'E' for c in prefix)
        table=tuple(1-x for x in table)
    outprefix=''.join('A' if j%2==0 else 'E' for j in range(h+1))
    offset=int(prefix[0]=='E')
    full=[]
    for bits in product((0,1),repeat=h+1):
        idx=0
        for bit in bits[offset:offset+len(prefix)]: idx=2*idx+bit
        full.append(table[idx])
    return truth(outprefix,full)

def main():
    checks=0
    for h in range(1,4):
        for d in range(1,h+1):
            for start in ('E','A'):
                prefix=''.join(start if i%2==0 else ('A' if start=='E' else 'E') for i in range(d))
                for table in product((0,1),repeat=2**d):
                    for answer in (0,1):
                        assert selected_check(prefix,table,answer,h)==(truth(prefix,table)==bool(answer))
                        checks+=1
    rng=Random(1201); transcripts=0; comparisons=0
    for _ in range(1000):
        cards=[]
        for j in range(3):
            d=rng.randrange(1,4); start=rng.choice('EA')
            prefix=''.join(start if i%2==0 else ('A' if start=='E' else 'E') for i in range(d))
            cards.append((prefix,tuple(rng.randrange(2) for _ in range(2**d))))
        actual0=int(truth(*cards[0])); actual1=int(truth(*cards[1+actual0])); actual=(actual0,actual1)
        accepted=[]
        for a,b in product((0,1),repeat=2):
            ok=selected_check(*cards[0],a,3) and selected_check(*cards[1+a],b,3)
            assert ok==((a,b)==actual)
            transcripts+=1
            if ok: accepted.append((a,b))
        for target in product((0,1),repeat=2):
            assert any(t==target for t in accepted)==(target==actual)
            assert any(t!=target for t in accepted)==(target!=actual)
            comparisons+=2
    print('claim checks',checks,'adaptive transcripts',transcripts,'endpoint checks',comparisons)
    a=q=F(5,4);b=F(9,10);beta=F(3,10);v=max(a,q+beta)
    for name in ['weighted','selected']:
        A=F(1)
        for j in range(5,16):
            f=b+(v-b)/(j-1) if name=='weighted' else b+(a-b)/(j-2)
            e=A*f
            print(name,j,e,float(e))
            if e<1:
                assert name=='selected' and j==7 and e==F(28514023,28800000);break
            A*=e
            if A*b>=1:
                assert name=='weighted' and j==6; print('safe',A*b);break
        else: raise AssertionError('no certificate')
    assert not [(x,y,z) for x,y,z in product((0,1),repeat=3) if x!=y and y!=z and z!=x]
if __name__=='__main__': main()
