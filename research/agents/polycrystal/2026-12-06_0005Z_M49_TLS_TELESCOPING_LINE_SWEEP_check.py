from itertools import product, combinations
from random import Random
rng=Random(49)
# GF(4), x^2+x+1
Q=4
def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        b>>=1;a<<=1
        if a&4:a^=7
    return r
def inv(a):
    assert a
    return mul(a,a)
def tr(a):return a^mul(a,a)
def H_and(a,b):return tr(mul(2,mul(a,b)))
def H_xor(a,b):return tr(mul(2,a^b))
# Tree is 0/1 leaf or (H, left, right). Banks are three scalar GF4 registers.
def value(tree):
    if isinstance(tree,int):return tree
    H,l,r=tree;return H(value(l),value(r))
def sweep(tree, banks, target, scale, count):
    count[0]+=1
    if isinstance(tree,int):
        banks[target]^=mul(scale,tree);return
    H,left,right=tree
    u,v=[i for i in range(3) if i!=target]
    prev=1
    for j,t in enumerate((1,2,3)):
        if j==0:
            sweep(left,banks,u,1,count);sweep(right,banks,v,1,count)
        else:
            ratio=mul(t,inv(prev))
            banks[u]=mul(ratio,banks[u]);banks[v]=mul(ratio,banks[v])
            sweep(left,banks,u,1^ratio,count);sweep(right,banks,v,1^ratio,count)
        banks[target]^=mul(scale,H(banks[u],banks[v]));prev=t
    ratio=inv(prev)
    banks[u]=mul(ratio,banks[u]);banks[v]=mul(ratio,banks[v])
    sweep(left,banks,u,ratio,count);sweep(right,banks,v,ratio,count)
def random_tree(h):
    if not h:return rng.randrange(2)
    return (rng.choice((H_and,H_xor)),random_tree(h-1),random_tree(h-1))
line_checks=0
for H,a,b,x,y in product((H_and,H_xor),range(4),range(4),range(4),range(4)):
    v=0
    for t in range(4):v^=H(a^mul(t,x),b^mul(t,y))
    assert v==0;line_checks+=1
checks=0
for h in range(4):
    for _ in range(6):
        tree=random_tree(h)
        for state in product(range(4),repeat=3):
            for target in range(3):
                for scale in (1,2,3):
                    regs=list(state);count=[0];sweep(tree,regs,target,scale,count)
                    expected=list(state);expected[target]^=mul(scale,value(tree))
                    assert regs==expected
                    assert count[0]==sum(8**i for i in range(h+1))
                    checks+=1
print('line identities:',line_checks,'recursive restoration and call count:',checks)
# Independent capacity control: any t fixed adaptive queries on a uniform h-bit source
# with complete s-bit snapshot has at most 2^(s+t) transcripts, independent of query addresses.
capacity=0
for h in range(1,6):
    for s in range(h+1):
        for t in range(h+1):
            # A deliberately nonlinear cache and adaptive probe order, with a complete padded reply transcript.
            keys=set()
            for z in range(1<<h):
                cache=((z*z)^ (z>>1)) & ((1<<s)-1)
                replies=0
                for j in range(t):
                    address=(cache+replies+j)%h
                    replies=(replies<<1)|((z>>address)&1)
                keys.add((cache,replies))
            assert len(keys)<=min(1<<h,1<<(s+t));capacity+=1
print('adaptive encoding controls:',capacity)
