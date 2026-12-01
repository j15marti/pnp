from random import Random
from fractions import Fraction

def partition(s,w,L,r):
    assert max(s)<=L and max(w)<=L
    threshold=L**(r-1)
    windows=[]; start=0; acc=0
    for i,(z,v) in enumerate(zip(s,w)):
        acc+=v*z**(r-2)
        if acc>=threshold:
            windows.append((start,i+1));start=i+1;acc=0
    selected=[min(range(a,b),key=lambda i:s[i]) for a,b in windows]
    moment=sum(v*z**(r-1) for z,v in zip(s,w))
    assert sum(s[i] for i in selected)*threshold<=moment
    pts=sorted(set([0,len(s)]+selected))
    assert all(sum(w[i]*s[i]**(r-2) for i in range(a,b))<=4*threshold for a,b in zip(pts,pts[1:]))
    return len(selected)

rng=Random(1029);checks=0;banks=0
for _ in range(10000):
    L=rng.randrange(2,15);r=rng.randrange(2,7);n=rng.randrange(1,180)
    s=[rng.randrange(1,L+1) for i in range(n)];w=[rng.randrange(1,z+1) for z in s]
    banks+=partition(s,w,L,r); checks+=1
B=3;d=12;assert Fraction(3,2)*B*Fraction(3,4)**(d-1)<=Fraction(1,4)
count=0
for C in (1,5,17,69,100):
    for n in range(4*C,4*C+400):
        for m in range(2*C,n//2+1):
            assert 4*(n**d-B*(m+C)**d-(n-m+C)**d)>=m*n**(d-1)
            count+=1
print('weighted traces',checks,'selected checkpoints',banks,'exact recurrence inequalities',count)
