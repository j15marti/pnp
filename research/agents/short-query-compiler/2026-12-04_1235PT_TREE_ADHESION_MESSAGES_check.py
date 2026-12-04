import random, math
from itertools import product
rng=random.Random(20261204)

def ordered_tree(children):
    n=len(children); par=[-1]*n; size=[1]*n
    for v,cs in enumerate(children):
        for u in cs: par[u]=v
    for v in reversed(range(n)):
        size[v]=1+sum(size[u] for u in children[v])
    return [sorted(cs,key=lambda u:(-size[u],u)) for cs in children],par

def evaluate(children, combine):
    ch,par=ordered_tree(children)
    stack=[]; peak=0; count=0; v=0; descending=True; child=-1; msg=None
    while True:
        if descending:
            if ch[v]: v=ch[v][0]; continue
            msg=combine(v,[]); count+=1
        else:
            cs=ch[v]
            if len(cs)==2 and child==cs[0]:
                stack.append((v,msg)); peak=max(peak,len(stack)); v=cs[1]; descending=True; continue
            if len(cs)==2:
                assert child==cs[1] and stack[-1][0]==v
                _,first=stack.pop(); msgs=[(cs[0],first),(child,msg)]
            else:
                assert child==cs[0]; msgs=[(child,msg)]
            msg=combine(v,msgs); count+=1
        if v==0: break
        child,v=v,par[v]; descending=False
    assert not stack and count==len(ch) and peak<=math.floor(math.log2(len(ch)))
    return msg,peak

def random_tree(n):
    ch=[[] for _ in range(n)]; available=[0]
    for v in range(1,n):
        p=rng.choice(available); ch[p].append(v)
        if len(ch[p])==2: available.remove(p)
        available.append(v)
    return ch

def sat(clauses, values):
    return all(any(values[abs(z)]==(z>0) for z in c) for c in clauses)

peak=0
for _ in range(1200):
    n=rng.randint(1,7); ch=random_tree(n); _,par=ordered_tree(ch)
    # edge v carries variable v+1; global variable 1 belongs to every bag.
    bags=[]; clauses=[]
    for v in range(n):
        bag=[1]+([v+1] if v else [])+[u+1 for u in ch[v]]
        if rng.random()<.4: bag.append(n+v+1)
        bags.append(bag)
        clauses.append([tuple(z if rng.random()<.5 else -z for z in rng.sample(bag,rng.randint(1,min(3,len(bag))))) for _ in range(rng.randint(0,4))])
    sep=[[] if v==0 else sorted(set(bags[v])&set(bags[par[v]])) for v in range(n)]
    def combine(v,msgs):
        out=set()
        for bits in product((0,1),repeat=len(bags[v])):
            a=dict(zip(bags[v],bits))
            if sat(clauses[v],a) and all(tuple(a[z] for z in sep[u]) in m for u,m in msgs):
                out.add(tuple(a[z] for z in sep[v]))
        return out
    answer,pk=evaluate(ch,combine); peak=max(peak,pk)
    variables=sorted(set(sum(bags,[])))
    direct=any(sat(sum(clauses,[]),dict(zip(variables,vals))) for vals in product((0,1),repeat=len(variables)))
    assert bool(answer)==direct
for n in [1,2,7,1023,65535]:
    ch=[[u for u in (2*v+1,2*v+2) if u<n] for v in range(n)]
    result,pk=evaluate(ch,lambda v,ms:1+sum(m for u,m in ms)); assert result==n
    print('balanced',n,pk)
n=50001; ch=[[] for _ in range(n)]
for v in range(0,n-1,2): ch[v]=[v+1,v+2]
result,pk=evaluate(ch,lambda v,ms:1+sum(m for u,m in ms)); assert result==n
print('comb',n,pk)
print('random SAT trees',1200,'peak saved messages',peak,'failures',0)
# Exhaustively verify one-sided negative-message certificate for three edge-linked nodes.
# Each region is an arbitrary relation on its boundary, middle has both edges.
checked=0; valid=0
for mask0,mask1,mask2 in product(range(4),range(16),range(4)):
    truth=any((mask0>>a&1) and (mask1>>(2*a+b)&1) and (mask2>>b&1) for a,b in product(range(2),repeat=2))
    # root node has edge a, middle has edges a,b, leaf edge b
    for m1,m2 in product(range(4),repeat=2):
        # root table fixed 0, every omitted entry must have no local witness with allowed children
        ok0=not any((mask0>>a&1) and (m1>>a&1) for a in range(2))
        ok1=not any(not (m1>>a&1) and (mask1>>(2*a+b)&1) and (m2>>b&1) for a,b in product(range(2),repeat=2))
        ok2=(mask2 & ~m2)==0
        if ok0 and ok1 and ok2:
            valid+=1; assert not truth
        checked+=1
    if not truth:
        m2=mask2; m1=sum(1<<a for a in range(2) if any((mask1>>(2*a+b)&1) and (m2>>b&1) for b in range(2)))
        assert not (mask0 & m1)
print('one-sided certificates',checked,'valid',valid,'false UNSAT',0)
